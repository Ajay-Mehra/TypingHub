/// <reference types="jest" />
import fs from 'fs';
import path from 'path';
import { EXAM_DAY_PRESETS, MOCK_PASSAGES, presetTiming } from '../examDayPresets';
import { flowReducer, initialFlowState, isFinalScreen, positionalWordStates, screenSequence, formatClock, randomSystemName } from '../../utils/examDayFlow';
import { isDevanagariText } from '../../typing/hindiKeymaps';

const PAGES = path.join(__dirname, '..', '..', 'pages');
const EVIDENCE = ['official', 'observed', 'reconstructed'];

describe('exam-day presets are valid data', () => {
  test('ids are unique and the five requested presets exist', () => {
    const ids = EXAM_DAY_PRESETS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(['ssc-chsl', 'ssc-cgl-dest', 'rrb-ntpc', 'mp-cpct', 'delhi-courts']);
  });

  test.each(EXAM_DAY_PRESETS.map((p) => [p.id, p]))('%s: every rule is sourced and in range', (_id, preset) => {
    for (const rule of [preset.timing, preset.editing, preset.feedback, preset.passageEnd, preset.closeOut]) {
      expect(EVIDENCE).toContain(rule.evidence);
      expect(rule.source.length).toBeGreaterThan(20);
    }
    for (const language of preset.languages) {
      const t = presetTiming(preset, language);
      expect(t.mockSeconds).toBeGreaterThan(0);
      expect(t.breakSeconds).toBeGreaterThan(0);
      expect(t.testSeconds).toBeGreaterThanOrEqual(300);
    }
    // 6-8 instruction lines in all (CPCT splits them over two pages).
    const lines = preset.instructions.reduce((n, page) => n + page.lines.length, 0);
    expect(lines).toBeGreaterThanOrEqual(6);
    for (const page of preset.instructions) expect(page.lines.length).toBeLessThanOrEqual(8);
    expect(preset.provenance.length).toBeGreaterThan(10);
    expect(preset.closeOut.value.length).toBeGreaterThan(0);
    // No live WPM in any preset: counters only for CPCT.
    expect(preset.feedback.value === 'cpct').toBe(preset.family === 'cpct');
    // SSC alone has the confirm step and the self-verification.
    expect(preset.confirmDetails).toBe(preset.family === 'ssc');
    expect(preset.closeOut.value.includes('self-verification')).toBe(preset.family === 'ssc');
  });

  test.each(EXAM_DAY_PRESETS.map((p) => [p.id, p]))('%s: Hindi only where the exam has it', (_id, preset) => {
    const hindi = preset.languages.includes('hindi');
    expect(preset.languages[0]).toBe('english');
    expect(preset.hindiLayouts.length > 0).toBe(hindi);
    expect(typeof preset.engine.hindiMinWpm === 'number').toBe(hindi);
  });

  test.each(EXAM_DAY_PRESETS.map((p) => [p.id, p]))('%s: scoring is copied from the exam practice page', (_id, preset) => {
    const file = fs.readdirSync(PAGES).find((name) => {
      if (!name.endsWith('Test.tsx')) return false;
      return fs.readFileSync(path.join(PAGES, name), 'utf8').includes(`canonical" href="https://typinghub.in${preset.practicePath}"`);
    });
    expect(file).toBeDefined();
    const source = fs.readFileSync(path.join(PAGES, file as string), 'utf8').replace(/\s+/g, ' ');
    const { engine } = preset;
    expect(source).toContain(`passageCategory: '${engine.passageCategory}'`);
    expect(source).toContain(`testName: '${engine.testName}'`);
    expect(source).toMatch(new RegExp(`minWpm: ${engine.qualificationCriteria.minWpm}\\b`));
    expect(source).toMatch(new RegExp(`minAccuracy: ${engine.qualificationCriteria.minAccuracy}\\b`));
    if (engine.hindiMinWpm !== undefined) expect(source).toContain(`hindiMinWpm: ${engine.hindiMinWpm}`);
    else expect(source).not.toContain('hindiMinWpm');
    const profile = engine.evaluation?.profile;
    if (profile) expect(source).toContain(`kind: '${profile.kind}'`);
    if (preset.editing.value === 'locked') expect(source).toContain('disableBackspace: true');
  });

  test('mock passages are short and in their own script', () => {
    expect(isDevanagariText(MOCK_PASSAGES.hindi)).toBe(true);
    expect(isDevanagariText(MOCK_PASSAGES.english)).toBe(false);
    for (const text of Object.values(MOCK_PASSAGES)) {
      const words = text.split(' ').length;
      expect(words).toBeGreaterThanOrEqual(26);
      expect(words).toBeLessThanOrEqual(60);
    }
  });
});

describe('exam-day screen state machine', () => {
  const byId = (id: string) => EXAM_DAY_PRESETS.find((p) => p.id === id)!;

  test('screen order follows each preset', () => {
    expect(screenSequence(byId('ssc-chsl'))).toEqual(['login', 'confirm', 'instructions', 'mock', 'break', 'test', 'submitted', 'self-verification']);
    expect(screenSequence(byId('rrb-ntpc'))).toEqual(['login', 'instructions', 'mock', 'break', 'test', 'submitted']);
    expect(screenSequence(byId('mp-cpct'))).toEqual(['login', 'instructions', 'mock', 'break', 'test', 'exam-summary']);
  });

  test('next walks the order, including CPCT\'s two instruction pages', () => {
    const cpct = byId('mp-cpct');
    const reduce = flowReducer(cpct);
    let state = reduce(initialFlowState, { type: 'next' });
    expect(state).toEqual({ screen: 'instructions', instructionPage: 0 });
    state = reduce(state, { type: 'next' });
    expect(state).toEqual({ screen: 'instructions', instructionPage: 1 });
    expect(reduce(state, { type: 'previous-page' })).toEqual({ screen: 'instructions', instructionPage: 0 });
    state = reduce(state, { type: 'next' });
    expect(state.screen).toBe('mock');
    for (const expected of ['break', 'test', 'exam-summary']) {
      state = reduce(state, { type: 'next' });
      expect(state.screen).toBe(expected);
    }
    expect(reduce(state, { type: 'next' })).toBe(state);
    expect(isFinalScreen(cpct, 'exam-summary')).toBe(true);
    expect(reduce(state, { type: 'reset' })).toEqual(initialFlowState);
  });

  test('Start now jumps from the mock or break to the test, and nowhere else', () => {
    const reduce = flowReducer(byId('ssc-chsl'));
    expect(reduce({ screen: 'mock', instructionPage: 0 }, { type: 'start-now' }).screen).toBe('test');
    expect(reduce({ screen: 'break', instructionPage: 0 }, { type: 'start-now' }).screen).toBe('test');
    const login = { screen: 'login' as const, instructionPage: 0 };
    expect(reduce(login, { type: 'start-now' })).toBe(login);
    expect(reduce({ screen: 'test', instructionPage: 0 }, { type: 'start-now' }).screen).toBe('test');
  });

  test('CPCT word colours compare words in position and cascade after a skip', () => {
    const passage = 'the quick brown fox';
    expect(positionalWordStates(passage, 'the quick')).toEqual({ states: ['correct', 'pending', 'pending', 'pending'], current: 1, wrong: 0 });
    expect(positionalWordStates(passage, 'the brown fox ').states).toEqual(['correct', 'wrong', 'wrong', 'pending']);
    expect(positionalWordStates(passage, 'the  quick ').states).toEqual(['correct', 'wrong', 'wrong', 'pending']);
  });

  test('clock and seat labels', () => {
    expect(formatClock(600)).toBe('10:00');
    expect(formatClock(59)).toBe('00:59');
    expect(formatClock(-3)).toBe('00:00');
    expect(randomSystemName(() => 0)).toBe('C001');
    expect(randomSystemName(() => 0.999)).toBe('C099');
  });
});
