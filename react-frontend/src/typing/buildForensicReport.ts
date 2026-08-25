import { AlignmentResult, ForensicErrorEntry, ForensicReport } from './alignmentTypes';
import {
  checkQualification,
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

export function buildForensicReport(
  alignment: AlignmentResult,
  timeSeconds: number,
  backspaces: number,
  minWpm: number,
  minAccuracy: number,
  testTimeLimitSeconds?: number
): ForensicReport {
  const timeMinutes = elapsedToMinutes(timeSeconds);
  const { breakdown, correctChars, totalTypedChars, correctWords, incorrectWords, totalTypedWords } =
    alignment;

  const grossWpm = computeGrossWpm(totalTypedChars, timeMinutes);
  const netWpm = computeNetWpm(grossWpm, breakdown.totalWeightedErrors, timeMinutes, totalTypedChars);
  const characterAccuracy = computeCharacterAccuracy(correctChars, totalTypedChars);
  const wordAccuracy = computeWordAccuracy(correctWords, totalTypedWords);
  const totalMistakes = Math.round(breakdown.totalWeightedErrors * 10) / 10;

  return {
    summary: {
      grossWpm,
      netWpm,
      characterAccuracy,
      wordAccuracy,
      totalMistakes,
      fullMistakes: breakdown.fullMistakes,
      halfMistakes: breakdown.halfMistakes,
      backspaces,
      durationSeconds: timeSeconds,
      isQualified: checkQualification(
        netWpm,
        characterAccuracy,
        timeSeconds,
        minWpm,
        minAccuracy,
        testTimeLimitSeconds
      ),
      minDurationSeconds: getMinRequiredSeconds(testTimeLimitSeconds),
      totalTypedChars,
      correctChars,
      totalTypedWords,
      correctWords,
      incorrectWords,
    },
    errorBreakdown: { ...breakdown },
    errorLog: buildErrorLog(alignment.ops),
  };
}

export function alignmentToTypingStats(
  alignment: AlignmentResult,
  timeSeconds: number,
  backspaces: number,
  idleTime: number,
  minWpm: number,
  minAccuracy: number,
  testTimeLimitSeconds?: number
) {
  const report = buildForensicReport(
    alignment,
    timeSeconds,
    backspaces,
    minWpm,
    minAccuracy,
    testTimeLimitSeconds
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
