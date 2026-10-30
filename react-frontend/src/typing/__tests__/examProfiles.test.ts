/// <reference types="jest" />
import { evaluateAttempt, EvaluationInput } from '../examProfiles';

const base: EvaluationInput = {
  timeSeconds: 600,
  timeLimitSeconds: 600,
  totalTypedChars: 1600,
  totalTypedWords: 320,
  correctWords: 300,
  weightedMistakes: 19,
  netWpm: 30,
  characterAccuracy: 98,
  minWpm: 25,
  minAccuracy: 90,
  passageWords: 400,
  testName: 'Test Exam',
};

describe('exam evaluation profiles', () => {
  it('judges DEST practice by completion, time and training accuracy rather than rounded WPM', () => {
    const evaluation = { profile: { kind: 'completion' as const, source: 'DEST practice' }, fixedWindow: true, practiceTarget: true };
    const complete = { ...base, timeSeconds: 900, timeLimitSeconds: 900, passageFinished: true, totalTypedWords: 400, weightedMistakes: 0, netWpm: 26, characterAccuracy: 100, minWpm: 27, minAccuracy: 98 };
    const result = evaluateAttempt(complete, evaluation);
    expect(result.isQualified).toBe(true);
    expect(result.criteria.map(c => c.label)).toEqual(['Passage completion', 'Practice accuracy', 'Practice word errors', 'Time used']);
    expect(result.formulaNote).toContain("not SSC's");
    expect(result.detail).toContain('practice target');
    expect(evaluateAttempt({ ...complete, passageFinished: false, netWpm: 60 }, evaluation).isQualified).toBe(false);
    expect(evaluateAttempt({ ...complete, passageFinished: undefined, totalTypedWords: 999 }, evaluation).isQualified).toBe(false);
    expect(evaluateAttempt({ ...complete, characterAccuracy: 97.9 }, evaluation).isQualified).toBe(false);
    expect(evaluateAttempt({ ...complete, timeSeconds: 903 }, evaluation).isQualified).toBe(false);
    expect(evaluateAttempt({ ...complete, timeSeconds: 0 }, evaluation).isQualified).toBe(false);
    expect(evaluateAttempt({ ...complete, timeSeconds: 720 }, evaluation).isQualified).toBe(true);
    expect(evaluateAttempt({ ...complete, totalTypedWords: 2, weightedMistakes: 398 }, evaluation).isQualified).toBe(false);
    expect(evaluateAttempt({ ...complete, totalTypedWords: 395, weightedMistakes: 5 }, evaluation).isQualified).toBe(true);
    expect(evaluateAttempt({ ...complete, weightedMistakes: 9 }, evaluation).isQualified).toBe(false);
  });
  it('keeps the generic rule for pages without a profile', () => {
    const r = evaluateAttempt(base);
    expect(r.isQualified).toBe(true);
    expect(r.criteria.map((c) => c.label)).toEqual(['Net speed', 'Accuracy', 'Attempt length']);
    expect(evaluateAttempt({ ...base, characterAccuracy: 89 }).isQualified).toBe(false);
  });

  it("reproduces CSIR's worked example: 320 words, 19 mistakes -> 29 WPM", () => {
    const r = evaluateAttempt(base, { profile: { kind: 'allowance', allowancePct: 5, wordsPerMistake: 10, source: 'CSIR' } });
    expect(r.criteria[0].achieved).toBe('29 WPM');
    expect(r.isQualified).toBe(true);
  });

  it('fails an RRB attempt that is fast but far over the 5% allowance', () => {
    // 326 words in 10 minutes with 62 mistakes: 16 ignored, 46 x 10 words off.
    const r = evaluateAttempt(
      { ...base, totalTypedChars: 1630, totalTypedWords: 326, weightedMistakes: 62, netWpm: 41, characterAccuracy: 97, minWpm: 30 },
      { profile: { kind: 'allowance', allowancePct: 5, wordsPerMistake: 10, source: 'RRB' } }
    );
    expect(r.isQualified).toBe(false);
    expect(r.criteria[0].achieved).toBe('0 WPM');
  });

  it('scores CPCT as correct words per minute', () => {
    const r = evaluateAttempt({ ...base, timeSeconds: 900, timeLimitSeconds: 900, correctWords: 420, minWpm: 30 }, { profile: { kind: 'nwpm', source: 'CPCT' } });
    expect(r.criteria[0].achieved).toBe('28 NWPM');
    expect(r.isQualified).toBe(false);
  });

  it('limits mistakes to a share of the words typed for court tests', () => {
    const profile = { kind: 'mistakePct' as const, maxPct: 3, source: 'Court' };
    expect(evaluateAttempt({ ...base, weightedMistakes: 9, netWpm: 36, minWpm: 35 }, { profile }).isQualified).toBe(true);
    const over = evaluateAttempt({ ...base, weightedMistakes: 16, netWpm: 36, minWpm: 35 }, { profile });
    expect(over.isQualified).toBe(false);
    expect(over.criteria[1].achieved).toBe('5% of words');
  });

  it('needs the full window or the whole passage on a fixed-window exam', () => {
    const early = evaluateAttempt({ ...base, timeSeconds: 60 }, { fixedWindow: true });
    expect(early.isQualified).toBe(false);
    expect(early.detail).toMatch(/Submitted before the 10 min window ended/);
    const finished = evaluateAttempt({ ...base, timeSeconds: 420, totalTypedWords: 400 }, { fixedWindow: true });
    expect(finished.isQualified).toBe(true);
    // Drills keep the one-minute floor.
    expect(evaluateAttempt({ ...base, timeSeconds: 60 }).isQualified).toBe(true);
  });

  it('words a practice-target verdict as a practice target', () => {
    expect(evaluateAttempt(base, { practiceTarget: true }).detail).toBe("This page's Test Exam practice target is met.");
    expect(evaluateAttempt({ ...base, netWpm: 20 }, { practiceTarget: true }).detail).toBe("Net speed is below this page's Test Exam practice target.");
  });

  it('treats a passage finished with a skipped word as finished', () => {
    const r = evaluateAttempt({ ...base, timeSeconds: 420, totalTypedWords: 399, passageFinished: true }, { fixedWindow: true });
    expect(r.isQualified).toBe(true);
  });

  it('shows minutes and seconds so 9:30 never reads as the full 10 minutes', () => {
    const r = evaluateAttempt({ ...base, timeSeconds: 570, passageFinished: false }, { fixedWindow: true });
    expect(r.criteria[r.criteria.length - 1].achieved).toBe('9:30 min');
  });

  it('measures allowance speed over the full window on a fixed-window exam', () => {
    const profile = { kind: 'allowance' as const, allowancePct: 5, wordsPerMistake: 10, source: 'CSIR' };
    const r = evaluateAttempt({ ...base, timeSeconds: 300, passageFinished: true }, { profile, fixedWindow: true });
    expect(r.criteria[0].achieved).toBe('29 WPM');
  });
});
