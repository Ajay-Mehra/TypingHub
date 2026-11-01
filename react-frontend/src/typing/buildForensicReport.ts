import { AlignmentResult, ForensicErrorEntry, ForensicReport } from './alignmentTypes';
import { evaluateAttempt, ExamEvaluation } from './examProfiles';
import {
  computeCharacterAccuracy,
  computeGrossWpm,
  computeNetWpm,
  computeWordAccuracy,
  elapsedToMinutes,
  getMinRequiredSeconds,
} from './sscFormulas';

const ERROR_LABELS: Record<string, string> = {
  missing_char: 'Missing Character',
  extra_char: 'Extra Character',
  wrong_char: 'Wrong Character',
  missing_word: 'Missing Word',
  extra_word: 'Extra Word',
  wrong_word: 'Wrong Word',
  missing_space: 'Missing Space',
  extra_space: 'Extra Space',
  punctuation_error: 'Punctuation Error',
  capitalization_error: 'Capitalization Error',
  transposition: 'Words Transposed',
};

function buildErrorLog(ops: AlignmentResult['ops']): ForensicErrorEntry[] {
  const log: ForensicErrorEntry[] = [];
  const seen = new Set<string>();

  for (const op of ops) {
    if (op.type === 'correct' || op.weight === 0) continue;

    const key = `${op.type}-${op.passageIndex}-${op.typedIndex}-${op.expected}-${op.typed}`;
    if (seen.has(key)) continue;
    seen.add(key);

    if (op.type === 'missing_char' && op.expected === '') continue;

    log.push({
      position: op.passageIndex ?? op.typedIndex ?? 0,
      expected: op.expected || '[None]',
      typed: op.typed || '[Skipped]',
      errorType: ERROR_LABELS[op.type] || op.type,
    });
  }

  return log;
}

export interface ReportOptions {
  /** The exam's evaluation profile and window rule (see examProfiles.ts). */
  evaluation?: ExamEvaluation;
  /** Words in the passage, so finishing it early counts as a full attempt. */
  passageWords?: number;
  testName?: string;
  /** Live stats do not need the error log; it is only built for the report. */
  withErrorLog?: boolean;
}

export function buildForensicReport(
  alignment: AlignmentResult,
  timeSeconds: number,
  backspaces: number,
  minWpm: number,
  minAccuracy: number,
  testTimeLimitSeconds?: number,
  options: ReportOptions = {}
): ForensicReport {
  const timeMinutes = elapsedToMinutes(timeSeconds);
  const { breakdown, correctChars, totalTypedChars, correctWords, incorrectWords, totalTypedWords } =
    alignment;

  const grossWpm = computeGrossWpm(totalTypedChars, timeMinutes);
  const netWpm = computeNetWpm(grossWpm, breakdown.totalWeightedErrors, timeMinutes, totalTypedChars);
  const characterAccuracy = computeCharacterAccuracy(correctChars, totalTypedChars);
  const wordAccuracy = computeWordAccuracy(correctWords, totalTypedWords);
  const totalMistakes = Math.round(breakdown.totalWeightedErrors * 10) / 10;
  const evaluation = evaluateAttempt(
    {
      timeSeconds,
      timeLimitSeconds: testTimeLimitSeconds,
      totalTypedChars,
      totalTypedWords,
      correctWords,
      weightedMistakes: breakdown.totalWeightedErrors,
      netWpm,
      characterAccuracy,
      minWpm,
      minAccuracy,
      passageWords: options.passageWords,
      passageFinished: alignment.reachedEnd,
      testName: options.testName || 'Typing Skill Examination',
    },
    options.evaluation
  );

  return {
    summary: {
      grossWpm,
      netWpm: evaluation.assessedNetWpm === undefined ? netWpm : Math.round(evaluation.assessedNetWpm * 10) / 10,
      characterAccuracy,
      wordAccuracy,
      totalMistakes,
      fullMistakes: breakdown.fullMistakes,
      halfMistakes: breakdown.halfMistakes,
      backspaces,
      durationSeconds: timeSeconds,
      isQualified: evaluation.isQualified,
      minDurationSeconds: getMinRequiredSeconds(testTimeLimitSeconds),
      totalTypedChars,
      correctChars,
      totalTypedWords,
      correctWords,
      incorrectWords,
    },
    errorBreakdown: { ...breakdown },
    errorLog: options.withErrorLog === false ? [] : buildErrorLog(alignment.ops),
    evaluation,
  };
}

export function alignmentToTypingStats(
  alignment: AlignmentResult,
  timeSeconds: number,
  backspaces: number,
  idleTime: number,
  minWpm: number,
  minAccuracy: number,
  testTimeLimitSeconds?: number,
  options: ReportOptions = {}
) {
  const report = buildForensicReport(
    alignment,
    timeSeconds,
    backspaces,
    minWpm,
    minAccuracy,
    testTimeLimitSeconds,
    { withErrorLog: false, ...options }
  );
  const { summary, errorBreakdown } = report;

  return {
    grossSpeed: summary.grossWpm,
    netSpeed: summary.netWpm,
    accuracy: summary.characterAccuracy,
    wordAccuracy: summary.wordAccuracy,
    mistakes: summary.totalMistakes,
    fullMistakes: summary.fullMistakes,
    halfMistakes: summary.halfMistakes,
    timeTaken: summary.durationSeconds,
    minDurationSeconds: summary.minDurationSeconds,
    backspaces,
    totalWords: summary.totalTypedWords,
    correctWords: summary.correctWords,
    incorrectWords: summary.incorrectWords,
    correctChars: summary.correctChars,
    totalChars: summary.totalTypedChars,
    mistakeRate:
      summary.totalTypedChars > 0
        ? Math.round((errorBreakdown.totalWeightedErrors / summary.totalTypedChars) * 100)
        : 0,
    isQualified: summary.isQualified,
    idleTime,
    breakdown: errorBreakdown,
  };
}
