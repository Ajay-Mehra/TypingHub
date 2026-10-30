import { passageFreshness, passageOptionLabel } from '../passagePresentation';
import { DELHI_HIGH_COURT_TARGETS, DELHI_HIGH_COURT_EVALUATION } from '../delhiHighCourtPractice';
import { evaluateAttempt } from '../../typing/examProfiles';

const now = Date.parse('2026-10-30T12:00:00Z');
test('freshness is content-specific, bounded and rejects future dates', () => {
  expect(passageFreshness({ contentCreatedAt: '2026-10-29T12:00:00Z' }, now)).toBe('NEW');
  expect(passageFreshness({ contentCreatedAt: '2026-10-29T12:00:00Z', contentUpdatedAt: '2026-10-30T10:00:00Z' }, now)).toBe('UPDATED');
  expect(passageFreshness({ contentCreatedAt: '2026-10-16T12:00:00Z' }, now)).toBeNull();
  expect(passageFreshness({ contentCreatedAt: '2026-10-31T12:00:00Z' }, now)).toBeNull();
  expect(passageFreshness({}, now)).toBeNull();
  expect(passageOptionLabel({ title: '98. Case record', difficulty: 'hard', contentCreatedAt: '2026-10-29T12:00:00Z' }, 2, now)).toBe('3. [Hard] Case record · NEW');
});

test('Delhi HC SPA/PA and JJA use their own speed target and a full attempt', () => {
  const base = { timeSeconds: 600, timeLimitSeconds: 600, totalTypedChars: 1900,
    totalTypedWords: 350, correctWords: 350, weightedMistakes: 0, netWpm: 38,
    characterAccuracy: 100, passageWords: 600, passageFinished: false, testName: 'Delhi HC practice' };
  const evaluate = (index: number, seconds = 600) => evaluateAttempt({ ...base,
    minWpm: DELHI_HIGH_COURT_TARGETS[index].minWpm,
    minAccuracy: DELHI_HIGH_COURT_TARGETS[index].minAccuracy, timeSeconds: seconds }, DELHI_HIGH_COURT_EVALUATION);
  expect(evaluate(0).isQualified).toBe(false);
  expect(evaluate(1).isQualified).toBe(true);
  expect(evaluate(1, 30).isQualified).toBe(false);
});
