import { act, renderHook } from '@testing-library/react';
import {
  COURSE_PROGRESS_KEY,
  mergeKeyStatsByHits,
  mergeProgressCopies,
  readCourseProgress,
  syncCourseProgress,
  levelHistoryKey,
} from '../../utils/courseProgressSync';
import { PROGRESS_CHANGED_EVENT, readProgressV2, recordLevelResult, setDailyGoal } from '../progressStore';
import { useCourseProgress } from '../useCourseProgress';
import { coachRequestBody, fetchCoachTip, fetchDrillText } from '../coachClient';

const okJson = (body: unknown) => ({ ok: true, status: 200, json: async () => body });

describe('course progress v2 merge', () => {
  it('merges tracks, days and settings by the server rules', () => {
    const local = {
      ...readCourseProgress(),
      completedLevels: [1, 2],
      tracks: {
        english: { completedLevels: [3], stars: { 1: 3, 2: 1 }, best: { 1: { wpm: 30, acc: 99 } }, keyStats: { f: { hits: 100, errors: 5, totalMs: 1 }, j: { hits: 5, errors: 0, totalMs: 1 } } },
      },
      practiceDays: ['2026-10-01'],
      practiceMsByDay: { '2026-10-01': 600000 },
      dailyGoalMinutes: 30,
      settingsAt: 50,
    };
    const server = {
      completedLevels: [4],
      tracks: {
        english: { completedLevels: [5], stars: { 2: 2 }, best: { 1: { wpm: 35, acc: 90 } }, keyStats: { f: { hits: 10, errors: 9, totalMs: 1 }, j: { hits: 50, errors: 10, totalMs: 1 } } },
        'hindi-remington': { completedLevels: [1, 20, 21], stars: {}, best: {}, keyStats: {} },
      },
      practiceDays: ['2026-10-02'],
      practiceMsByDay: { '2026-10-01': 100000, '2026-10-02': 5000 },
      dailyGoalMinutes: 10,
      targetExam: 'ssc-chsl',
      settingsAt: 40,
    };
    const merged = mergeProgressCopies(local, server) as any;
    expect(merged.completedLevels).toEqual([1, 2, 3, 4, 5]);
    expect(merged.tracks.english.completedLevels).toEqual([1, 2, 3, 4, 5]);
    expect(merged.tracks.english.stars).toEqual({ 1: 3, 2: 2 });
    expect(merged.tracks.english.best['1']).toEqual({ wpm: 35, acc: 99 });
    expect(merged.tracks.english.keyStats.f.hits).toBe(100);
    expect(merged.tracks.english.keyStats.j).toEqual({ hits: 50, errors: 10, totalMs: 1 });
    expect(merged.tracks['hindi-remington'].completedLevels).toEqual([1, 20]);
    expect(merged.tracks['hindi-inscript']).toBeUndefined();
    expect(merged.practiceDays).toEqual(['2026-10-01', '2026-10-02']);
    expect(merged.practiceMsByDay).toEqual({ '2026-10-01': 600000, '2026-10-02': 5000 });
    // Local settings are newer; the server fills the missing exam.
    expect(merged.dailyGoalMinutes).toBe(30);
    expect(merged.targetExam).toBe('ssc-chsl');
    expect(merged.settingsAt).toBe(50);
    expect(mergeProgressCopies({ ...local, settingsAt: 10 }, server).dailyGoalMinutes).toBe(10);
  });

  it('keeps a legacy-only copy free of v2 fields when the server has none', () => {
    const local = { ...readCourseProgress(), completedLevels: [1] };
    const merged = mergeProgressCopies(local, { completedLevels: [2] });
    expect(merged.completedLevels).toEqual([1, 2]);
    expect(merged.tracks).toBeUndefined();
    expect(merged.practiceDays).toBeUndefined();
  });

  it('picks per key the side with more hits', () => {
    expect(mergeKeyStatsByHits({ a: { hits: 3, errors: 1, totalMs: 9 } }, { a: { hits: 3, errors: 0, totalMs: 1 }, b: { hits: 0 } })).toEqual({ a: { hits: 3, errors: 1, totalMs: 9 } });
  });
});

describe('syncCourseProgress with v2 fields', () => {
  const realFetch = global.fetch;
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('accessToken', 'test-token');
  });
  afterEach(() => {
    global.fetch = realFetch;
  });

  it('uploads v2-only progress, folds the server copy in and announces the change', async () => {
    recordLevelResult({
      track: 'hindi-inscript', levelId: 2, stars: 2, passed: true, netWpm: 12, accuracy: 97, firstTryAccuracy: 96,
      durationMs: 60000, keyStats: { k: { hits: 20, errors: 1, totalMs: 4000 } }, at: Date.now(),
    });
    setDailyGoal(20);
    const sent: any[] = [];
    global.fetch = jest.fn(async (url: any, init: any) => {
      sent.push({ url: String(url), init });
      const body = JSON.parse(init.body).progress;
      return okJson({
        success: true,
        progress: {
          ...body,
          completedLevels: [1],
          tracks: { ...body.tracks, english: { completedLevels: [1], stars: { 1: 3 }, best: {}, keyStats: {} } },
          practiceDays: [...body.practiceDays, '2026-01-02'],
          history: { 1: [{ timestamp: 5, wpm: 20, accuracy: 95, errors: 0, time: 60 }] },
        },
      });
    }) as any;
    const events = jest.fn();
    window.addEventListener(PROGRESS_CHANGED_EVENT, events);
    const changed = await syncCourseProgress();
    window.removeEventListener(PROGRESS_CHANGED_EVENT, events);

    expect(sent).toHaveLength(1);
    expect(sent[0].init.method).toBe('PUT');
    expect(sent[0].init.headers.Authorization).toBe('Bearer test-token');
    const uploaded = JSON.parse(sent[0].init.body).progress;
    expect(uploaded.tracks['hindi-inscript'].completedLevels).toEqual([2]);
    expect(uploaded.dailyGoalMinutes).toBe(20);
    expect(uploaded.settingsAt).toBeGreaterThan(0);
    expect(changed).toBe(true);
    expect(events).toHaveBeenCalled();
    const p = readProgressV2();
    expect(p.completedLevels).toEqual([1]);
    expect(p.tracks.english?.stars['1']).toBe(3);
    expect(p.tracks['hindi-inscript']?.keyStats.k.hits).toBe(20);
    expect(p.practiceDays).toContain('2026-01-02');
    expect(JSON.parse(localStorage.getItem(levelHistoryKey(1)) || '[]')).toHaveLength(1);
  });

  it('only reads when there is nothing local', async () => {
    const fetchMock = jest.fn(async () => okJson({ success: true, progress: { completedLevels: [], tracks: { english: { completedLevels: [], stars: {}, best: {}, keyStats: {} } }, practiceDays: [], practiceMsByDay: {}, dailyGoalMinutes: null, targetExam: null, settingsAt: 0 } }));
    global.fetch = fetchMock as any;
    await syncCourseProgress();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect((fetchMock.mock.calls[0] as any[])[1].method).toBeUndefined();
  });

  it('has the same event name as progressStore', () => {
    expect(PROGRESS_CHANGED_EVENT).toBe('th-course-progress');
  });
});

describe('useCourseProgress', () => {
  beforeEach(() => localStorage.clear());

  it('returns readProgressV2 and re-renders on a recorded result', () => {
    const { result } = renderHook(() => useCourseProgress());
    expect(result.current.tracks.english?.completedLevels).toEqual([]);
    act(() => {
      recordLevelResult({
        track: 'english', levelId: 1, stars: 3, passed: true, netWpm: 20, accuracy: 100, firstTryAccuracy: 99,
        durationMs: 30000, keyStats: {}, at: Date.now(),
      });
    });
    expect(result.current.completedLevels).toEqual([1]);
    expect(result.current.tracks.english?.stars['1']).toBe(3);
  });

  it('re-reads after a storage event from another tab', () => {
    const { result } = renderHook(() => useCourseProgress());
    act(() => {
      localStorage.setItem(COURSE_PROGRESS_KEY, JSON.stringify({ completedLevels: [1, 2, 3] }));
      window.dispatchEvent(new StorageEvent('storage', { key: COURSE_PROGRESS_KEY }));
    });
    expect(result.current.completedLevels).toEqual([1, 2, 3]);
  });
});

describe('coach client', () => {
  const realFetch = global.fetch;
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('accessToken', 'test-token');
  });
  afterEach(() => {
    global.fetch = realFetch;
  });

  it('sends only the fields the server accepts', () => {
    const body = coachRequestBody({
      track: 'english', levelId: 6, netWpm: 23.456, firstTryAccuracy: 101, weakKeys: ['r', 'R', 'space', 'shift', 'r', 'u', 'i', 'o', 'p'],
      errorKinds: { wrong: 2.4, merge: 3, extra: -1, space: 1 },
    });
    expect(body).toEqual({ track: 'english', levelId: 6, netWpm: 23.5, firstTryAccuracy: 100, weakKeys: ['r', 'space', 'u', 'i', 'o'], errorKinds: { wrong: 2, space: 1 } });
    expect(coachRequestBody({ track: 'hindi-inscript', levelId: 17, netWpm: 1, firstTryAccuracy: 1 })).toBeNull();
  });

  it('returns the tip, or null on failure or when signed out', async () => {
    const fetchMock = jest.fn(async () => okJson({ success: true, text: ' Keep F and J. ', source: 'ai' }));
    global.fetch = fetchMock as any;
    await expect(fetchCoachTip({ track: 'english', levelId: 3, netWpm: 20, firstTryAccuracy: 95 })).resolves.toEqual({ text: 'Keep F and J.', source: 'ai' });
    const [url, init] = fetchMock.mock.calls[0] as any[];
    expect(String(url)).toMatch(/\/courses\/complete-typing-course\/coach$/);
    expect(init.headers.Authorization).toBe('Bearer test-token');
    expect(init.signal).toBeDefined();

    global.fetch = jest.fn(async () => ({ ok: false, status: 403, json: async () => ({}) })) as any;
    await expect(fetchCoachTip({ track: 'english', levelId: 3, netWpm: 20, firstTryAccuracy: 95 })).resolves.toBeNull();
    global.fetch = jest.fn(async () => { throw new Error('offline'); }) as any;
    await expect(fetchCoachTip({ track: 'english', levelId: 3, netWpm: 20, firstTryAccuracy: 95 })).resolves.toBeNull();
  });

  it('returns drill text only when it fits the allowed set', async () => {
    const fetchMock = jest.fn(async () => okJson({ success: true, text: 'fad jak lass', source: 'ai' }));
    global.fetch = fetchMock as any;
    await expect(fetchDrillText({ track: 'english', keys: ['f', 'j', 'f'], allowed: 'asdf jkl;' })).resolves.toBe('fad jak lass');
    expect(JSON.parse((fetchMock.mock.calls[0] as any[])[1].body)).toEqual({ track: 'english', keys: ['f', 'j'], allowed: 'asdfjkl;' });
    global.fetch = jest.fn(async () => okJson({ success: true, text: 'quit' })) as any;
    await expect(fetchDrillText({ track: 'english', keys: ['f'], allowed: 'asdfjkl;' })).resolves.toBeNull();
    global.fetch = jest.fn(async () => okJson({ success: true, text: null })) as any;
    await expect(fetchDrillText({ track: 'english', keys: ['f'], allowed: 'asdfjkl;' })).resolves.toBeNull();
    await expect(fetchDrillText({ track: 'english', keys: [], allowed: 'asdf' })).resolves.toBeNull();
  });
});
