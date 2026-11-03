import { renderHook, act } from '@testing-library/react';
import { useTypingTest } from '../useTypingTest';
import { GENERAL_PRACTICE_BANK, GENERAL_PRACTICE_CATEGORY, dailyPassages, practiceDay } from '../../utils/generalPracticeSchedule';

const bank = ['english', 'hindi'].flatMap(language => ['easy', 'medium', 'hard'].flatMap(difficulty =>
  Array.from({ length: 17 }, (_, i) => ({ title: `${i + 1}. ${language} ${difficulty}`, language, difficulty,
    content: language === 'hindi' ? `यह हमारा अपना हिंदी अभ्यास ${difficulty} ${i} है।` : `This is our own English practice ${difficulty} ${i}.`,
    contentHash: `${language === 'hindi' ? 'b' : 'a'}${difficulty === 'easy' ? '1' : difficulty === 'medium' ? '2' : '3'}${i.toString(16).padStart(62, '0')}`,
    practiceBank: GENERAL_PRACTICE_BANK, practiceSource: 'original-practice' }))));
const config = { testName: 'Free Typing Test', timeLimit: 600, passageCategory: GENERAL_PRACTICE_CATEGORY, dailyPractice: true,
  hindiMinWpm: 25, qualificationCriteria: { minWpm: 25, minAccuracy: 85 } };
const originalFetch = global.fetch;
const reply = (rows: unknown) => ({ ok: true, json: async () => rows });
function bootstrap(rows = bank) {
  const data = document.createElement('script'); data.id = 'th-initial-passages'; data.type = 'application/json';
  data.textContent = JSON.stringify({ route: '/typing-test', categories: [{ category: GENERAL_PRACTICE_CATEGORY,
    passages: ['english', 'hindi'].flatMap(language => dailyPassages(rows.filter(p => p.language === language), practiceDay())) }] });
  document.body.appendChild(data);
}
const flush = async () => { await act(async () => { await Promise.resolve(); await Promise.resolve(); }); };
beforeEach(() => {
  jest.useFakeTimers(); jest.setSystemTime(new Date('2026-11-03T18:29:58Z'));
  window.history.replaceState(null, '', '/typing-test'); document.body.innerHTML = '';
  global.fetch = jest.fn().mockResolvedValue(reply(bank));
});
afterEach(() => { global.fetch = originalFetch; jest.useRealTimers(); document.body.innerHTML = ''; });

test('restores six bootstrap texts immediately, expands to 51 per language and keeps collection selection', async () => {
  bootstrap();
  const { result } = renderHook(() => useTypingTest(config));
  const first = result.current.currentPassage;
  expect(result.current.passages).toHaveLength(3);
  await flush(); expect(result.current.currentPassage).toBe(first);
  expect(result.current.dailyPractice?.total).toBe(51);
  act(() => result.current.dailyPractice?.onScopeChange('all'));
  expect(result.current.passages).toHaveLength(51); expect(result.current.currentPassage).toBe(first);
  act(() => result.current.handleLanguageChange({ target: { value: 'hindi' } } as React.ChangeEvent<HTMLSelectElement>));
  expect(result.current.passages).toHaveLength(51); expect(result.current.currentPassage).toMatch(/हिंदी/);
  act(() => result.current.dailyPractice?.onScopeChange('today'));
  expect(result.current.passages.map(p => p.difficulty)).toEqual(['easy', 'medium', 'hard']);
  expect((global.fetch as jest.Mock).mock.calls).toHaveLength(1);
});

test('rolls at India midnight while idle, freezes running and paused attempts, refreshes after restart', async () => {
  const { result } = renderHook(() => useTypingTest(config)); await flush();
  const first = result.current.currentPassage;
  act(() => { jest.advanceTimersByTime(2100); });
  expect(result.current.dailyPractice?.day).toBe('2026-11-04'); expect(result.current.currentPassage).not.toBe(first);
  const attempt = result.current.currentPassage;
  act(() => result.current.startTest());
  act(() => { jest.setSystemTime(new Date('2026-11-04T18:30:01Z')); window.dispatchEvent(new Event('focus')); });
  expect(result.current.dailyPractice?.day).toBe('2026-11-04'); expect(result.current.currentPassage).toBe(attempt);
  act(() => result.current.pauseTest());
  act(() => window.dispatchEvent(new Event('focus')));
  expect(result.current.currentPassage).toBe(attempt);
  act(() => result.current.restartTest());
  expect(result.current.dailyPractice?.day).toBe('2026-11-05'); expect(result.current.currentPassage).not.toBe(attempt);
});

test('opening All before a slow API returns keeps the chosen passage when the full bank arrives', async () => {
  bootstrap(); let release: (value: unknown) => void = () => {};
  (global.fetch as jest.Mock).mockImplementation(() => new Promise(resolve => {release = resolve;}));
  const { result } = renderHook(() => useTypingTest(config));
  act(() => result.current.dailyPractice?.onScopeChange('all'));
  act(() => result.current.handlePassageChange(1));
  const selected = result.current.currentPassage;
  await act(async () => {release(reply(bank)); await Promise.resolve(); await Promise.resolve();});
  expect(result.current.passages).toHaveLength(51);
  expect(result.current.currentPassage).toBe(selected);
});

test('submission across midnight keeps its exact passage until the next attempt', async () => {
  const { result } = renderHook(() => useTypingTest(config)); await flush();
  act(() => result.current.startTest()); const attempt = result.current.currentPassage;
  act(() => { jest.setSystemTime(new Date('2026-11-03T18:30:01Z')); result.current.submitTest(); });
  act(() => { jest.advanceTimersByTime(100); window.dispatchEvent(new Event('focus')); });
  expect(result.current.isSubmitted).toBe(true); expect(result.current.currentPassage).toBe(attempt);
  expect(result.current.dailyPractice?.day).toBe('2026-11-03');
  act(() => result.current.restartTest());
  expect(result.current.dailyPractice?.day).toBe('2026-11-04');
});

test('API failures keep only the own bootstrap, never borrow shared Hindi or built-in passages', async () => {
  bootstrap(); (global.fetch as jest.Mock).mockRejectedValue(Error('offline'));
  const { result } = renderHook(() => useTypingTest(config)); const initial = result.current.currentPassage;
  await flush(); expect(result.current.currentPassage).toBe(initial); expect(result.current.passageAccess).toBe('ok');
  (global.fetch as jest.Mock).mockResolvedValue(reply([{ title: 'Shared', content: 'Shared fallback', legacyGeneralPractice: true }]));
  await act(async () => { await result.current.reloadPassages(); });
  expect(result.current.currentPassage).toBe(initial);
  expect(result.current.passages.every(p => p.practiceBank === GENERAL_PRACTICE_BANK)).toBe(true);
});

test('without own cache, failed or malformed API offers retry with an empty workspace', async () => {
  (global.fetch as jest.Mock).mockResolvedValue(reply([null]));
  const { result } = renderHook(() => useTypingTest(config)); await flush();
  expect(result.current.passageAccess).toBe('unavailable'); expect(result.current.currentPassage).toBe('');
  act(() => result.current.handleLanguageChange({ target: { value: 'hindi' } } as React.ChangeEvent<HTMLSelectElement>));
  expect(result.current.passages).toHaveLength(0); expect(global.fetch).toHaveBeenCalledTimes(1);
});

test('unpublished bank preserves marked legacy behaviour; unrelated tests remain unchanged', async () => {
  (global.fetch as jest.Mock).mockResolvedValue(reply([{ title: 'Old general', content: 'Legacy general text.', legacyGeneralPractice: true }]));
  const { result, unmount } = renderHook(() => useTypingTest(config)); await flush();
  expect(result.current.dailyPractice).toBeUndefined(); expect(result.current.currentPassage).toBe('Legacy general text.'); unmount();
  (global.fetch as jest.Mock).mockResolvedValue(reply([{ title: 'Exam', content: 'This exam keeps its own text.' }]));
  const exam = renderHook(() => useTypingTest({ ...config, dailyPractice: false, passageCategory: 'A separate exam' })); await flush();
  expect(exam.result.current.currentPassage).toBe('This exam keeps its own text.'); expect(exam.result.current.dailyPractice).toBeUndefined();
});
