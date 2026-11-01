// GENERATED from react-frontend/src/typing by scripts/sync-typing-scoring.js.
// Do not edit; change the .ts source and run the script.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.alignmentToTypingStats = exports.buildForensicReport = void 0;
const examProfiles_1 = require("./examProfiles");
const sscFormulas_1 = require("./sscFormulas");
const ERROR_LABELS = {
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
function buildErrorLog(ops) {
    var _a, _b;
    const log = [];
    const seen = new Set();
    for (const op of ops) {
        if (op.type === 'correct' || op.weight === 0)
            continue;
        const key = `${op.type}-${op.passageIndex}-${op.typedIndex}-${op.expected}-${op.typed}`;
        if (seen.has(key))
            continue;
        seen.add(key);
        if (op.type === 'missing_char' && op.expected === '')
            continue;
        log.push({
            position: (_b = (_a = op.passageIndex) !== null && _a !== void 0 ? _a : op.typedIndex) !== null && _b !== void 0 ? _b : 0,
            expected: op.expected || '[None]',
            typed: op.typed || '[Skipped]',
            errorType: ERROR_LABELS[op.type] || op.type,
        });
    }
    return log;
}
function buildForensicReport(alignment, timeSeconds, backspaces, minWpm, minAccuracy, testTimeLimitSeconds, options = {}) {
    const timeMinutes = (0, sscFormulas_1.elapsedToMinutes)(timeSeconds);
    const { breakdown, correctChars, totalTypedChars, correctWords, incorrectWords, totalTypedWords } = alignment;
    const grossWpm = (0, sscFormulas_1.computeGrossWpm)(totalTypedChars, timeMinutes);
    const netWpm = (0, sscFormulas_1.computeNetWpm)(grossWpm, breakdown.totalWeightedErrors, timeMinutes, totalTypedChars);
    const characterAccuracy = (0, sscFormulas_1.computeCharacterAccuracy)(correctChars, totalTypedChars);
    const wordAccuracy = (0, sscFormulas_1.computeWordAccuracy)(correctWords, totalTypedWords);
    const totalMistakes = Math.round(breakdown.totalWeightedErrors * 10) / 10;
    const evaluation = (0, examProfiles_1.evaluateAttempt)({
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
    }, options.evaluation);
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
            minDurationSeconds: (0, sscFormulas_1.getMinRequiredSeconds)(testTimeLimitSeconds),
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
exports.buildForensicReport = buildForensicReport;
function alignmentToTypingStats(alignment, timeSeconds, backspaces, idleTime, minWpm, minAccuracy, testTimeLimitSeconds, options = {}) {
    const report = buildForensicReport(alignment, timeSeconds, backspaces, minWpm, minAccuracy, testTimeLimitSeconds, { withErrorLog: false, ...options });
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
        mistakeRate: summary.totalTypedChars > 0
            ? Math.round((errorBreakdown.totalWeightedErrors / summary.totalTypedChars) * 100)
            : 0,
        isQualified: summary.isQualified,
        idleTime,
        breakdown: errorBreakdown,
    };
}
exports.alignmentToTypingStats = alignmentToTypingStats;
