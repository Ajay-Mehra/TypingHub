/**
 * Exam evaluation profiles.
 *
 * Every practice report used to judge an attempt the same way: net WPM (one
 * word off per weighted mistake) plus a character-accuracy cut-off. Several
 * recruiters judge differently, and the generic rule can tell a candidate
 * "Qualified" when their exam would fail them:
 *
 * - allowance: RRB NTPC, CAPF HCM and CSIR JSA ignore mistakes up to a share
 *   of the words typed, then deduct ten words for each further mistake.
 * - nwpm: MP CPCT counts only correctly typed words (NWPM = correct words per
 *   minute); a wrong word simply does not count.
 * - mistakePct: court tests limit mistakes to a share of the words typed
 *   (Supreme Court JCA and Delhi High Court 3%, Himachal Pradesh 10%).
 *
 * A profile only changes the numbers and sentences in the existing report;
 * the alignment and the mistake weights are the same for every exam.
 */
import { SSC_TYPING } from './sscFormulas';

export type EvaluationProfile =
  | { kind: 'generic' }
  | { kind: 'wpmPenalty'; source: string }
  | { kind: 'fixedAllowance'; freeMistakes: number; wordsPerMistake: number; source: string }
  | { kind: 'allowance'; allowancePct: number; wordsPerMistake: number; source: string }
  | { kind: 'nwpm'; source: string }
  | { kind: 'actualWordPenalty'; source: string }
  | { kind: 'wordSpeed'; source: string }
  | { kind: 'referenceAccuracy'; minPct: number; source: string }
  | { kind: 'completion'; source: string; maxMistakePct?: number }
  | { kind: 'mistakePct'; maxPct: number; source: string };

export interface ExamEvaluation {
  profile?: EvaluationProfile;
  /**
   * The exam runs a fixed window: a verdict needs the full time or the whole
   * passage. Defaults to on for exam pages (fixed duration), off for drills.
   */
  fixedWindow?: boolean;
  /** Finishing a short passage does not substitute for the full timed window. */
  requireFullDuration?: boolean;
  /** The cut-offs are TypingHub practice targets, not the recruiter's own. */
  practiceTarget?: boolean;
  /** The exam lets a candidate who finishes retype from the top (RRB CBTST). */
  allowRetype?: boolean;
}

export interface EvaluationInput {
  timeSeconds: number;
  timeLimitSeconds?: number;
  totalTypedChars: number;
  totalTypedWords: number;
  correctWords: number;
  weightedMistakes: number;
  netWpm: number;
  characterAccuracy: number;
  minWpm: number;
  minAccuracy: number;
  /** Words in the passage, so finishing it early counts as a full attempt. */
  passageWords?: number;
  /** The alignment reached the passage's last word (preferred over a count). */
  passageFinished?: boolean;
  testName: string;
}

export interface EvaluationCriterion {
  label: string;
  achieved: string;
  required: string;
  met: boolean;
}

export interface EvaluationResult {
  isQualified: boolean;
  criteria: EvaluationCriterion[];
  detail: string;
  formulaNote: string;
  /** Profile-specific net speed, when different from generic diagnostic WPM. */
  assessedNetWpm?: number;
}

const round1 = (n: number) => Math.round(n * 10) / 10;
const round2 = (n: number) => Math.round(n * 100) / 100;

function formatDuration(seconds: number): string {
  const s = Math.round(seconds);
  if (s < 60) return `${s}s`;
  const rest = s % 60;
  // 9:30 must not read as "10 min" against a 10 min window.
  return rest === 0 ? `${s / 60} min` : `${Math.floor(s / 60)}:${String(rest).padStart(2, '0')} min`;
}

const GENERIC_NOTE =
  'Practice evaluation used here: Net WPM = Gross WPM − (Weighted Error Penalties ÷ Duration Minutes). Full mistakes count as 1.0, Half mistakes count as 0.5.';

/** The attempt-length rule: one minute for drills, the whole window for exams. */
function attemptCriterion(input: EvaluationInput, fixedWindow: boolean, requireFullDuration = false): EvaluationCriterion {
  const limit = input.timeLimitSeconds ?? SSC_TYPING.MIN_TEST_SECONDS;
  if (!fixedWindow) {
    const min = Math.min(SSC_TYPING.MIN_TEST_SECONDS, limit);
    return {
      label: 'Attempt length',
      achieved: formatDuration(input.timeSeconds),
      required: formatDuration(min),
      met: input.timeSeconds >= min,
    };
  }
  // Two seconds of slack for the auto-submit landing a moment early.
  const fullTime = input.timeSeconds >= limit - 2;
  const finished = !requireFullDuration && (input.passageFinished ?? (!!input.passageWords && input.totalTypedWords >= input.passageWords));
  return {
    label: 'Attempt length',
    achieved: finished && !fullTime ? 'Whole passage' : formatDuration(input.timeSeconds),
    required: formatDuration(limit),
    met: fullTime || finished,
  };
}

export function evaluateAttempt(input: EvaluationInput, evaluation: ExamEvaluation = {}): EvaluationResult {
  const profile = evaluation.profile ?? { kind: 'generic' };
  const fixedWindow = !!evaluation.fixedWindow;
  const minutes = input.timeSeconds > 0 ? Math.max(input.timeSeconds / 60, 1 / 60) : 0;
  const attempt = attemptCriterion(input, fixedWindow, evaluation.requireFullDuration);
  let criteria: EvaluationCriterion[];
  let formulaNote: string;
  let assessedNetWpm: number | undefined;

  if (profile.kind === 'fixedAllowance') {
    const window = fixedWindow && input.timeLimitSeconds ? input.timeLimitSeconds / 60 : minutes;
    const charged = Math.max(0, input.weightedMistakes - profile.freeMistakes);
    assessedNetWpm = window > 0 ? Math.max(0, (input.totalTypedChars / SSC_TYPING.CHARS_PER_WORD - profile.wordsPerMistake * charged) / window) : 0;
    criteria = [
      { label: 'Net speed after deductions', achieved: `${round1(assessedNetWpm)} WPM`, required: `${round2(input.minWpm)} WPM`, met: assessedNetWpm >= input.minWpm },
      attempt,
    ];
    formulaNote = `${profile.source}: first ${profile.freeMistakes} weighted diagnostic mistakes ignored; each excess mistake deducts ${profile.wordsPerMistake} words. Net speed = (reference characters ÷ 5 − deducted words) ÷ ${round1(window)} minutes. This is an absolute mistake allowance, not a percentage. Paragraph and physical Hindi keystroke handling are practice approximations; check your current instructions.`;
  } else if (profile.kind === 'wpmPenalty') {
    const window = fixedWindow && input.timeLimitSeconds ? input.timeLimitSeconds / 60 : minutes;
    assessedNetWpm = window > 0 ? Math.max(0, input.totalTypedChars / SSC_TYPING.CHARS_PER_WORD / window - input.weightedMistakes) : 0;
    criteria = [
      { label: 'Net speed after deductions', achieved: `${round1(assessedNetWpm)} WPM`, required: `${input.minWpm} WPM`, met: assessedNetWpm >= input.minWpm },
      attempt,
    ];
    formulaNote = `${profile.source}: net speed = (reference characters ÷ 5 ÷ ${round1(window)} minutes) − weighted diagnostic mistakes. Each weighted mistake deducts one WPM; no percentage allowance. Full/half diagnostics are TypingHub practice estimates, not the official error count or awarded marks.`;
  } else if (profile.kind === 'completion') {
    // DEST specifies a passage, not a universal rounded WPM cut-off. A short,
    // perfect 2,000-key passage must not fail merely because WPM rounds down.
    // Accuracy here is explicitly a training target, not SSC's error formula.
    const referenceWords = input.passageWords && input.passageWords > 0 ? input.passageWords : input.totalTypedWords;
    const finished = input.passageFinished === true && referenceWords > 0 && input.totalTypedWords >= referenceWords * 0.9;
    const errorPct = referenceWords > 0 ? input.weightedMistakes / referenceWords * 100 : 100;
    const maxMistakePct = profile.maxMistakePct ?? 2;
    const limit = input.timeLimitSeconds ?? 900;
    criteria = [
      { label: 'Passage completion', achieved: finished ? 'Complete' : 'Incomplete', required: 'Whole passage', met: finished },
      { label: 'Practice accuracy', achieved: `${input.characterAccuracy}%`, required: `${input.minAccuracy}%`, met: input.characterAccuracy >= input.minAccuracy },
      { label: 'Practice word errors', achieved: `${round2(errorPct)}%`, required: `At most ${maxMistakePct}%`, met: errorPct <= maxMistakePct },
      { label: 'Time used', achieved: formatDuration(input.timeSeconds), required: `Within ${formatDuration(limit)}`, met: input.timeSeconds > 0 && input.timeSeconds <= limit + 2 },
    ];
    formulaNote = `${profile.source}: finish the reference passage within ${formatDuration(limit)}, with at least ${input.minAccuracy}% character accuracy and at most ${maxMistakePct}% weighted word errors (mistakes ÷ reference words × 100). These are TypingHub training targets, not SSC's category/post cutoffs or official marks. WPM is feedback, not a separate qualifying cut-off. Full/half mistakes remain practice analysis.`;
  } else if (profile.kind === 'allowance') {
    // Words are key depressions ÷ 5, as in the CBTST/skill-test notices, and
    // speed is over the test's own minutes (CSIR: "words ÷ 10 minutes"), so
    // finishing early does not inflate it.
    const words = input.totalTypedChars / SSC_TYPING.CHARS_PER_WORD;
    const allowed = Math.floor((profile.allowancePct / 100) * words);
    const counted = Math.max(0, input.weightedMistakes - allowed);
    const window = fixedWindow && input.timeLimitSeconds ? input.timeLimitSeconds / 60 : minutes;
    const speed = window > 0 ? Math.max(0, (words - profile.wordsPerMistake * counted) / window) : 0;
    assessedNetWpm = speed;
    criteria = [
      { label: 'Speed after deductions', achieved: `${round1(speed)} WPM`, required: `${input.minWpm} WPM`, met: speed >= input.minWpm },
      attempt,
    ];
    formulaNote = `${profile.source}: words typed = key depressions ÷ 5 (${round1(words)}); ${round1(input.weightedMistakes)} mistakes, ${allowed} ignored (${profile.allowancePct}% of words), ${round1(counted)} counted × ${profile.wordsPerMistake} words deducted; speed = remaining words ÷ ${fixedWindow && input.timeLimitSeconds ? `${input.timeLimitSeconds / 60} minutes` : 'minutes'}.`;
  } else if (profile.kind === 'nwpm') {
    const nwpm = minutes > 0 ? input.correctWords / minutes : 0;
    assessedNetWpm = nwpm;
    criteria = [
      { label: 'Net speed (NWPM)', achieved: `${round1(nwpm)} NWPM`, required: `${input.minWpm} NWPM`, met: nwpm >= input.minWpm },
      attempt,
    ];
    formulaNote = `${profile.source}: NWPM = correctly typed words ÷ minutes (${input.correctWords} correct words). A wrong word does not count; there is no separate deduction.`;
  } else if (profile.kind === 'actualWordPenalty') {
    const window = fixedWindow && input.timeLimitSeconds ? input.timeLimitSeconds / 60 : minutes;
    assessedNetWpm = window > 0 ? Math.max(0, (input.totalTypedWords - input.weightedMistakes) / window) : 0;
    criteria = [
      { label: 'Net speed after deductions', achieved: `${round1(assessedNetWpm)} WPM`, required: `${input.minWpm} WPM`, met: assessedNetWpm >= input.minWpm },
      attempt,
    ];
    formulaNote = `${profile.source}: net speed = (actual words typed − weighted diagnostic mistakes) ÷ ${round1(window)} minutes. TypingHub estimates mistakes from the passage and your typed text.`;
  } else if (profile.kind === 'wordSpeed') {
    const speed = minutes > 0 ? input.totalTypedWords / minutes : 0;
    criteria = [
      { label: 'Word typing speed', achieved: `${round1(speed)} WPM`, required: `${input.minWpm} WPM`, met: speed >= input.minWpm },
      { label: 'Practice character accuracy', achieved: `${input.characterAccuracy}%`, required: `${input.minAccuracy}%`, met: input.characterAccuracy >= input.minAccuracy },
      attempt,
    ];
    formulaNote = `${profile.source}: diagnostic word speed = actual words typed ÷ time used. Five-character WPM remains separate feedback. The character-accuracy threshold is a TypingHub training benchmark; this report does not award official marks.`;
  } else if (profile.kind === 'referenceAccuracy') {
    const referenceWords = input.passageWords && input.passageWords > 0 ? input.passageWords : 0;
    const correct = Math.max(0, Math.min(referenceWords, input.correctWords));
    const accuracy = referenceWords > 0 ? correct / referenceWords * 100 : 0;
    const speed = minutes > 0 ? input.totalTypedWords / minutes : 0;
    criteria = [
      { label: 'Word typing speed', achieved: `${round1(speed)} WPM`, required: `${input.minWpm} WPM`, met: speed >= input.minWpm },
      { label: 'Reference word accuracy', achieved: `${round2(accuracy)}%`, required: `${profile.minPct}% of given words`, met: referenceWords > 0 && accuracy >= profile.minPct },
      attempt,
    ];
    formulaNote = `${profile.source}: reference word accuracy = diagnostic correct words ÷ all words in the given passage × 100 (${correct} ÷ ${referenceWords}); word speed = words typed ÷ time used. Untyped reference words remain in the denominator. Character accuracy and five-character WPM are separate feedback. Full/half error diagnostics are practice approximations, not the recruiter's certified result.`;
  } else if (profile.kind === 'mistakePct') {
    const pct = input.totalTypedWords > 0 ? (input.weightedMistakes / input.totalTypedWords) * 100 : 100;
    criteria = [
      { label: 'Net speed', achieved: `${input.netWpm} WPM`, required: `${input.minWpm} WPM`, met: input.netWpm >= input.minWpm },
      { label: 'Mistakes', achieved: `${round2(pct)}% of words`, required: `${profile.maxPct}%`, met: pct <= profile.maxPct },
      attempt,
    ];
    formulaNote = `${profile.source}: mistakes are counted per word (full 1.0, half 0.5) and may not exceed ${profile.maxPct}% of the words typed (${round1(input.weightedMistakes)} of ${input.totalTypedWords}). Net WPM = Gross WPM − (weighted mistakes ÷ minutes).`;
  } else {
    criteria = [
      { label: 'Net speed', achieved: `${input.netWpm} WPM`, required: `${input.minWpm} WPM`, met: input.netWpm >= input.minWpm },
      { label: 'Accuracy', achieved: `${input.characterAccuracy}%`, required: `${input.minAccuracy}%`, met: input.characterAccuracy >= input.minAccuracy },
      attempt,
    ];
    formulaNote = GENERIC_NOTE;
  }

  const isQualified = criteria.every((c) => c.met);
  const failed = criteria.filter((c) => !c.met);
  const target = evaluation.practiceTarget ? 'practice target' : 'qualifying criteria';
  let detail: string;
  if (isQualified) {
    detail = evaluation.practiceTarget
      ? `This page's ${input.testName} practice target is met.`
      : `All ${input.testName} qualifying criteria met.`;
  } else if (failed.length === 1 && failed[0].label === 'Attempt length' && fixedWindow) {
    detail = `Submitted before the ${formatDuration(input.timeLimitSeconds ?? 0)} window ended: ${input.testName} ${evaluation.requireFullDuration ? 'requires the full timed window' : 'scores the full time or the whole passage'}.`;
  } else if (failed.length === 1) {
    detail = evaluation.practiceTarget
      ? `${failed[0].label} is below this page's ${input.testName} practice target.`
      : `${failed[0].label} is below the ${input.testName} cut-off.`;
  } else {
    detail = `${failed.length} of the ${input.testName} ${target} were not met.`;
  }
  return { isQualified, criteria, detail, formulaNote, ...(assessedNetWpm === undefined ? {} : { assessedNetWpm }) };
}
