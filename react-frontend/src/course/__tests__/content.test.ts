import { TRACK_LEVELS, TRACKS, getLevel, levelPath } from '../levels';
import { COURSE_TRACKS, type CourseLevelV2, type CourseTrack, type EngineLevelConfig } from '../types';
import { keyIdForChar, needsShift } from '../fingers';
import { keySequence, keysUsed, strokesForText, aksharas } from '../hindiStrokes';
import { typeSequence, type HindiLayout } from '../../typing/hindiKeymaps';
import { ENGLISH_WORDS, ENGLISH_BIGRAMS, ENGLISH_GOV, wordsFromLetters } from '../wordlists/english';
import { HINDI_WORDS } from '../wordlists/hindi';

const COUNTS: Record<CourseTrack, number> = { english: 30, 'hindi-remington': 20, 'hindi-inscript': 16 };
const LAYOUT: Record<CourseTrack, HindiLayout | undefined> = {
  english: undefined, 'hindi-remington': 'remington', 'hindi-inscript': 'inscript',
};
/** Free passage categories the exam pages already serve (course categories answer 401/403). */
const FREE_CATEGORIES = [
  'Typing Test', 'SSC CHSL', 'SSC CGL', 'RRB NTPC', 'MP CPCT', 'District Court', 'Hindi Typing Test',
];
/** progress.targetExam ids offered on the course overview. */
const TARGET_EXAMS = ['ssc-chsl', 'ssc-cgl-dest', 'rrb-ntpc', 'mp-cpct', 'court'];
const KINDS = ['newkey', 'drill', 'words', 'sentence', 'check'];
const HINTS = ['full', 'onError', 'off'];

const lessonLevels = (track: CourseTrack) => TRACK_LEVELS[track].filter((l) => l.mode === 'lesson');
const us = (keys: string[]) => keys.map((k) => (k === 'space' ? ' ' : k));

describe('level structure', () => {
  it.each(COURSE_TRACKS)('%s has contiguous ids and the expected count', (track) => {
    const levels = TRACK_LEVELS[track];
    expect(levels).toHaveLength(COUNTS[track]);
    levels.forEach((l, i) => {
      expect(l.id).toBe(i + 1);
      expect(l.track).toBe(track);
      expect(getLevel(track, l.id)).toBe(l);
    });
    expect(levelPath(track, 3)).toMatch(/\/3$/);
  });

  it.each(COURSE_TRACKS)('%s levels have the required fields and sane targets', (track) => {
    const units = new Set(TRACKS.find((t) => t.track === track)!.units.map((u) => u.unit));
    let lastUnit = 0;
    for (const l of TRACK_LEVELS[track]) {
      const where = `${track} L${l.id}`;
      expect([where, typeof l.title === 'string' && l.title.length > 0]).toEqual([where, true]);
      expect([where, l.subtitle.length > 0, l.unitTitle.length > 0]).toEqual([where, true, true]);
      expect([where, units.has(l.unit)]).toEqual([where, true]);
      expect([where, l.unit >= lastUnit]).toEqual([where, true]);
      lastUnit = l.unit;
      expect(['lesson', 'engine', 'final']).toContain(l.mode);
      expect([where, l.pass.minAccuracy >= 90 && l.pass.minAccuracy <= 100]).toEqual([where, true]);
      expect([where, l.pass.minWpm <= l.goal.wpm, l.pass.minAccuracy <= l.goal.accuracy]).toEqual([where, true, true]);
      expect([where, l.pass.minWpm > 0, l.goal.accuracy <= 100]).toEqual([where, true, true]);
      expect([where, l.tips.length >= 2 && l.tips.length <= 4]).toEqual([where, true]);
      l.tips.forEach((t) => expect(t.trim().length).toBeGreaterThan(20));
      expect(l.minutes).toBeGreaterThan(0);
      expect(l.layout).toBe(track === 'english' ? undefined : LAYOUT[track]);
      if (l.allowedKeys !== 'all') for (const k of l.newKeys) expect([where, k, l.allowedKeys.includes(k)]).toEqual([where, k, true]);
    }
  });

  it.each(COURSE_TRACKS)('%s units: every unit has a title and summary, and levels use them', (track) => {
    const meta = TRACKS.find((t) => t.track === track)!;
    const used = new Set(TRACK_LEVELS[track].map((l) => l.unit));
    expect(meta.units.map((u) => u.unit).sort((a, b) => a - b)).toEqual(Array.from(used).sort((a, b) => a - b));
    for (const u of meta.units) {
      expect(u.title.length).toBeGreaterThan(2);
      expect(u.summary.length).toBeGreaterThan(20);
      const levelTitles = TRACK_LEVELS[track].filter((l) => l.unit === u.unit).map((l) => l.unitTitle);
      expect(new Set(levelTitles)).toEqual(new Set([u.title]));
    }
  });

  it.each(COURSE_TRACKS)('%s allowedKeys only grow until they become all', (track) => {
    let prev: string[] = [];
    let seenAll = false;
    for (const l of TRACK_LEVELS[track]) {
      if (l.allowedKeys === 'all') { seenAll = true; continue; }
      expect([track, l.id, seenAll]).toEqual([track, l.id, false]);
      for (const k of prev) expect([track, l.id, k, l.allowedKeys.includes(k)]).toEqual([track, l.id, k, true]);
      prev = l.allowedKeys;
    }
  });
});

describe('lesson screens', () => {
  it.each(COURSE_TRACKS)('%s screens follow the schema', (track) => {
    for (const l of lessonLevels(track)) {
      const where = `${track} L${l.id}`;
      const screens = l.screens || [];
      expect([where, screens.length >= 3 && screens.length <= 6]).toEqual([where, true]);
      expect([where, screens[screens.length - 1].kind]).toEqual([where, 'check']);
      expect(l.engine).toBeUndefined();
      screens.forEach((s, i) => {
        const at = `${where} screen ${i}`;
        expect(KINDS).toContain(s.kind);
        if (s.hint) expect(HINTS).toContain(s.hint);
        if (s.block) expect([at, s.kind]).toEqual([at, 'newkey']);
        if (s.kind === 'check' && l.unit >= 3) expect([at, s.hint]).toEqual([at, 'off']);
        expect(s.title.length).toBeGreaterThan(2);
        const t = s.text;
        expect([at, t === t.normalize('NFC')]).toEqual([at, true]);
        expect([at, /\s{2}|^\s|\s$|[\t\n\r]/.test(t)]).toEqual([at, false]);
        const [min, max] = s.kind === 'check' ? [150, 300] : [60, 220];
        expect([at, t.length >= min && t.length <= max]).toEqual([at, true]);
        if (s.keys && l.allowedKeys !== 'all') for (const k of s.keys) expect([at, k, l.allowedKeys.includes(k)]).toEqual([at, k, true]);
      });
    }
  });

  it('English texts use only the keys unlocked so far', () => {
    for (const l of lessonLevels('english')) {
      const allowed = l.allowedKeys === 'all' ? null : new Set(l.allowedKeys);
      for (const s of l.screens || []) {
        for (const ch of s.text) {
          const at = `english L${l.id} "${ch}"`;
          expect([at, keyIdForChar(ch) !== null]).toEqual([at, true]);
          // Capitals and shifted symbols only once Shift is taught (Level 15).
          if (needsShift(ch)) expect([at, l.id >= 15]).toEqual([at, true]);
          if (allowed) expect([at, allowed.has(ch === ' ' ? 'space' : ch)]).toEqual([at, true]);
        }
      }
    }
  });

  it('English capitals follow the Shift order: right-hand capitals at 15, left-hand at 16', () => {
    const l15 = getLevel('english', 15)!;
    const l16 = getLevel('english', 16)!;
    for (const s of l15.screens || []) for (const ch of s.text) {
      if (/[A-Z]/.test(ch)) expect(['L15', ch, 'YUIOPHJKLNM'.includes(ch)]).toEqual(['L15', ch, true]);
    }
    expect(l16.newKeys).toEqual(expect.arrayContaining(['A', 'S', 'D', 'T']));
  });

  it.each(['hindi-remington', 'hindi-inscript'] as CourseTrack[])('%s texts are typeable with the unlocked keys', (track) => {
    const layout = LAYOUT[track]!;
    for (const l of lessonLevels(track)) {
      const allowed = l.allowedKeys === 'all' ? undefined : us(l.allowedKeys);
      (l.screens || []).forEach((s, i) => {
        const at = `${track} L${l.id} screen ${i}`;
        const opts = allowed ? { allowedKeys: allowed } : {};
        expect([at, typeSequence(layout, keySequence(s.text, layout, opts))]).toEqual([at, s.text]);
        if (allowed) {
          const extra = Array.from(keysUsed(s.text, layout, opts)).filter((k) => !allowed.includes(k));
          expect([at, extra]).toEqual([at, []]);
        }
        // Remington lessons can be practised on the Kruti Dev keys too.
        if (layout === 'remington') expect([at, typeSequence('krutidev', keySequence(s.text, 'krutidev'))]).toEqual([at, s.text]);
        expect([at, /[A-Za-z]/.test(s.text)]).toEqual([at, false]);
      });
    }
  });
});

describe('engine and final levels', () => {
  const checkEngine = (where: string, e: EngineLevelConfig) => {
    expect([where, e.timeLimit > 0]).toEqual([where, true]);
    expect([where, FREE_CATEGORIES.includes(e.passageCategory)]).toEqual([where, true]);
    if (e.qualificationCriteria) {
      expect(e.qualificationCriteria.minWpm).toBeGreaterThan(0);
      expect(e.qualificationCriteria.minAccuracy).toBeLessThanOrEqual(100);
    }
    if (e.evaluation?.profile) expect(['generic', 'allowance', 'nwpm', 'mistakePct']).toContain(e.evaluation.profile.kind);
    if (e.examProfile) expect(e.examProfile).toMatch(/^[a-z0-9-]+$/);
  };

  it.each(COURSE_TRACKS)('%s engine levels carry a usable engine config', (track) => {
    for (const l of TRACK_LEVELS[track].filter((x) => x.mode === 'engine')) {
      const where = `${track} L${l.id}`;
      expect(l.screens).toBeUndefined();
      expect(l.engine).toBeDefined();
      checkEngine(where, l.engine!);
      expect(l.engine!.ruleNote && l.engine!.ruleNote.length > 40).toBe(true);
      for (const [id, c] of Object.entries(l.engine!.byExam || {})) {
        checkEngine(`${where} ${id}`, c);
        expect(TARGET_EXAMS).toContain(id);
        expect(c.label.length).toBeGreaterThan(2);
        expect(c.examProfile).toBe(id);
      }
      if (l.engine!.examProfile) expect(TARGET_EXAMS).toContain(l.engine!.examProfile);
    }
  });

  it('English exam unit matches the plan (24 Backspace-off, timers, 30 final)', () => {
    const e = (id: number) => getLevel('english', id)!;
    for (let id = 1; id <= 23; id++) expect(e(id).mode).toBe('lesson');
    for (let id = 24; id <= 29; id++) expect(e(id).mode).toBe('engine');
    expect(e(24).engine!.disableBackspace).toBe(true);
    expect([24, 25, 26, 27, 28].map((id) => e(id).engine!.timeLimit)).toEqual([300, 900, 600, 600, 900]);
    expect([600, 900]).toContain(e(29).engine!.timeLimit);
    expect(Object.keys(e(29).engine!.byExam!).sort()).toEqual([...TARGET_EXAMS].sort());
    const final = e(30);
    expect(final.mode).toBe('final');
    expect(final.screens).toBeUndefined();
    expect(final.engine).toBeUndefined();
    expect(TRACK_LEVELS.english.filter((l) => l.mode === 'final')).toHaveLength(1);
  });

  it.each(['hindi-remington', 'hindi-inscript'] as CourseTrack[])('%s ends with a 10-minute Hindi mock and no certificate', (track) => {
    const levels = TRACK_LEVELS[track];
    const last = levels[levels.length - 1];
    expect(last.mode).toBe('engine');
    expect(last.engine!.passageCategory).toBe('Hindi Typing Test');
    expect(last.engine!.timeLimit).toBe(600);
    expect(last.engine!.defaultLanguage).toBe('hindi');
    expect(levels.some((l) => l.mode === 'final')).toBe(false);
  });

  it('English lesson levels before the exam unit have a rising WPM floor', () => {
    const floors = TRACK_LEVELS.english.slice(0, 23).map((l: CourseLevelV2) => l.pass.minWpm);
    floors.forEach((f, i) => { if (i) expect(f).toBeGreaterThanOrEqual(floors[i - 1]); });
    expect(floors[0]).toBe(6);
    expect(floors[22]).toBe(25);
  });
});

describe('hindiStrokes', () => {
  it.each([
    ['किसान', 'remington', 'fdlku'],
    ['भारत', 'remington', 'Hkkjr'],
    ['स्थिति', 'remington', 'fLFkfr'],
    ['कार्य', 'remington', 'dk;Z'],
    ['कर्मों', 'remington', 'deksZa'],
    ['प्रिय', 'remington', 'fiz;'],
    ['गाँव', 'remington', 'xkWao'],
    ['राष्ट्र।', 'remington', 'jk"Vz!'],
    ['राष्ट्र।', 'krutidev', 'jk"VzA'],
    ['किसान', 'inscript', 'kfmev'],
    ['कार्य', 'inscript', 'kejd/'],
  ] as Array<[string, HindiLayout, string]>)('%s on %s = %s', (text, layout, keys) => {
    expect(keySequence(text, layout)).toBe(keys);
    expect(typeSequence(layout, keys)).toBe(text);
  });

  it('gives one chunk per akshara with the keys in typing order', () => {
    expect(aksharas('कार्य किसान')).toEqual(['का', 'र्य', ' ', 'कि', 'सा', 'न']);
    expect(strokesForText('कि', 'remington')).toEqual([{ char: 'कि', keys: ['f', 'd'] }]);
    expect(strokesForText('ख', 'remington')).toEqual([{ char: 'ख', keys: ['[', 'k'] }]);
    expect(strokesForText('ओ', 'remington')).toEqual([{ char: 'ओ', keys: ['v', 'k', 's'] }]);
    expect(strokesForText('कि', 'system')).toEqual([{ char: 'कि', keys: [] }]);
  });

  it('prefers one-key conjuncts unless the level has not unlocked them', () => {
    expect(keySequence('पत्र', 'remington')).toBe('i(');
    expect(keySequence('पत्र', 'remington', { allowedKeys: ['i', 'r', 'z'] })).toBe('irz');
    expect(keySequence('पत्र', 'krutidev')).toBe('i=');
    expect(keySequence('क्षेत्र', 'inscript')).toBe('&s^');
    expect(keySequence('क्षेत्र', 'inscript', { allowedKeys: ['k', 'd', '<', 's', 'l', 'j'] })).toBe('kd<sldj');
    expect(keysUsed('रूप', 'remington')).toEqual(new Set([':', 'i']));
    expect(keysUsed('रूप', 'remington', { allowedKeys: ['j', 'w', 'i'] })).toEqual(new Set(['j', 'w', 'i']));
  });
});

describe('word lists', () => {
  it('English list: about 2,000+ lowercase words, de-duplicated, with exam vocabulary', () => {
    expect(ENGLISH_WORDS.length).toBeGreaterThanOrEqual(2000);
    expect(new Set(ENGLISH_WORDS).size).toBe(ENGLISH_WORDS.length);
    ENGLISH_WORDS.forEach((w) => expect(w).toMatch(/^[a-z]+$/));
    expect(ENGLISH_GOV.length).toBeGreaterThanOrEqual(200);
    expect(ENGLISH_WORDS).toEqual(expect.arrayContaining(['administration', 'committee', 'the', 'and']));
    expect(ENGLISH_BIGRAMS).toHaveLength(40);
    expect(new Set(ENGLISH_BIGRAMS).size).toBe(40);
    ENGLISH_BIGRAMS.forEach((b) => expect(b).toMatch(/^[a-z]{2}$/));
    expect(wordsFromLetters('asdfjkl;gh'.split(''))).toEqual(expect.arrayContaining(['glad', 'flash', 'half']));
  });

  it('Hindi list: about 800 NFC words, typeable on every layout', () => {
    expect(HINDI_WORDS.length).toBeGreaterThanOrEqual(800);
    expect(new Set(HINDI_WORDS).size).toBe(HINDI_WORDS.length);
    for (const w of HINDI_WORDS) {
      expect(w).toBe(w.normalize('NFC'));
      expect(/^[ऀ-ॿ]+$/.test(w)).toBe(true);
      for (const layout of ['remington', 'krutidev', 'inscript'] as HindiLayout[]) {
        expect([w, layout, typeSequence(layout, keySequence(w, layout))]).toEqual([w, layout, w]);
      }
    }
  });
});
