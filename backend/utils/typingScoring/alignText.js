// GENERATED from react-frontend/src/typing by scripts/sync-typing-scoring.js.
// Do not edit; change the .ts source and run the script.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.alignTexts = void 0;
const sscFormulas_1 = require("./sscFormulas");
// Includes the Hindi danda (।) and double danda (॥), so a missed danda is a
// punctuation half mistake rather than a wrong word.
const PUNCTUATION_RE = /[.,!?;:'"()\-/।॥]/;
const LOOKAHEAD_WORDS = 12;
function isPunctuation(char) {
    return PUNCTUATION_RE.test(char);
}
function isCapitalizationError(expected, typed) {
    return (expected.toLowerCase() === typed.toLowerCase() &&
        expected !== typed &&
        expected.length === 1 &&
        typed.length === 1);
}
function emptyBreakdown() {
    return {
        missingChars: 0,
        extraChars: 0,
        wrongChars: 0,
        missingWords: 0,
        extraWords: 0,
        wrongWords: 0,
        missingSpaces: 0,
        extraSpaces: 0,
        punctuationErrors: 0,
        capitalizationErrors: 0,
        fullMistakes: 0,
        halfMistakes: 0,
        totalWeightedErrors: 0,
    };
}
function addToBreakdown(breakdown, type, weight) {
    switch (type) {
        case 'missing_char':
            breakdown.missingChars++;
            break;
        case 'extra_char':
            breakdown.extraChars++;
            break;
        case 'wrong_char':
            breakdown.wrongChars++;
            break;
        case 'missing_word':
            breakdown.missingWords++;
            break;
        case 'extra_word':
            breakdown.extraWords++;
            break;
        case 'wrong_word':
            breakdown.wrongWords++;
            break;
        case 'missing_space':
            breakdown.missingSpaces++;
            break;
        case 'extra_space':
            breakdown.extraSpaces++;
            break;
        case 'punctuation_error':
            breakdown.punctuationErrors++;
            break;
        case 'capitalization_error':
            breakdown.capitalizationErrors++;
            break;
        default:
            break;
    }
    if (weight === sscFormulas_1.SSC_TYPING.HALF_MISTAKE_WEIGHT) {
        breakdown.halfMistakes += 1;
    }
    else if (weight === sscFormulas_1.SSC_TYPING.FULL_MISTAKE_WEIGHT && type !== 'correct') {
        breakdown.fullMistakes += 1;
    }
    breakdown.totalWeightedErrors += weight;
}
function classifyCharMismatch(expected, typed) {
    if (isCapitalizationError(expected, typed)) {
        return { type: 'capitalization_error', weight: sscFormulas_1.SSC_TYPING.HALF_MISTAKE_WEIGHT };
    }
    if (isPunctuation(expected) || isPunctuation(typed)) {
        return { type: 'punctuation_error', weight: sscFormulas_1.SSC_TYPING.HALF_MISTAKE_WEIGHT };
    }
    return { type: 'wrong_char', weight: sscFormulas_1.SSC_TYPING.FULL_MISTAKE_WEIGHT };
}
function wordStartIndices(text, words) {
    let pos = 0;
    return words.map(word => {
        const start = pos;
        pos += word.length;
        while (pos < text.length && text[pos] === ' ')
            pos++;
        return start;
    });
}
/** Score how well typed prefix matches expected word (for re-sync) using LCS with length penalty */
function wordPrefixScore(typedWord, expectedWord) {
    if (!typedWord || !expectedWord)
        return 0;
    const t = typedWord.toLowerCase();
    const e = expectedWord.toLowerCase();
    if (t === e)
        return 100;
    const m = e.length;
    const n = t.length;
    // Standard LCS (Longest Common Subsequence)
    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            if (e[i - 1] === t[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            }
            else {
                dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }
    const lcs = dp[m][n];
    if (lcs === 0)
        return 0;
    const expectedMatchRatio = lcs / m;
    const typedMatchRatio = lcs / n;
    // Combine matching ratios
    const similarity = (expectedMatchRatio * 0.7 + typedMatchRatio * 0.3) * 100;
    // Penalize massive length differences to prevent matching completely different short/long words
    const lengthDiff = Math.abs(m - n);
    const penalty = lengthDiff > 0 ? (lengthDiff / Math.max(m, n)) * 25 : 0;
    return Math.max(0, similarity - penalty);
}
function alignWordChars(expectedWord, typedWord, passageStartIndex, typedStartIndex, wordIncomplete) {
    // Most completed words match exactly. Their alignment is already known;
    // avoid allocating/backtracking a matrix for every previous word per key.
    if (expectedWord === typedWord) {
        return Array.from({ length: typedWord.length }, (_, index) => ({
            type: 'correct', passageIndex: passageStartIndex + index,
            typedIndex: typedStartIndex + index, expected: expectedWord[index],
            typed: typedWord[index], weight: 0
        }));
    }
    const m = expectedWord.length;
    const n = typedWord.length;
    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    const bt = Array.from({ length: m + 1 }, () => Array(n + 1).fill('match'));
    for (let i = 1; i <= m; i++) {
        dp[i][0] = i;
        bt[i][0] = 'del';
    }
    for (let j = 1; j <= n; j++) {
        dp[0][j] = j;
        bt[0][j] = 'ins';
    }
    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            const ec = expectedWord[i - 1];
            const tc = typedWord[j - 1];
            if (ec === tc) {
                dp[i][j] = dp[i - 1][j - 1];
                bt[i][j] = 'match';
            }
            else {
                const sub = dp[i - 1][j - 1] + 1;
                const del = dp[i - 1][j] + 1;
                const ins = dp[i][j - 1] + 1;
                const min = Math.min(sub, del, ins);
                dp[i][j] = min;
                if (min === sub)
                    bt[i][j] = 'sub';
                else if (min === del)
                    bt[i][j] = 'del';
                else
                    bt[i][j] = 'ins';
            }
        }
    }
    const rawOps = [];
    let i = m;
    let j = n;
    // If the word is incomplete (being typed), find the best matching prefix of the expected word
    // to prevent later duplicate characters (e.g. matching second 'a' in 'valuable') from shifting alignment.
    if (wordIncomplete && n > 0) {
        let minVal = dp[m][n];
        let bestI = m;
        for (let row = 1; row <= m; row++) {
            if (dp[row][n] < minVal) {
                minVal = dp[row][n];
                bestI = row;
            }
        }
        i = bestI;
    }
    while (i > 0 || j > 0) {
        const pi = passageStartIndex + i - 1;
        const ti = typedStartIndex + j - 1;
        if (i > 0 && j > 0 && bt[i][j] === 'match') {
            rawOps.unshift({
                type: 'correct',
                passageIndex: pi,
                typedIndex: ti,
                expected: expectedWord[i - 1],
                typed: typedWord[j - 1],
                weight: 0,
            });
            i--;
            j--;
        }
        else if (i > 0 && j > 0 && bt[i][j] === 'sub') {
            const ec = expectedWord[i - 1];
            const tc = typedWord[j - 1];
            const { type, weight } = classifyCharMismatch(ec, tc);
            rawOps.unshift({ type, passageIndex: pi, typedIndex: ti, expected: ec, typed: tc, weight });
            i--;
            j--;
        }
        else if (i > 0 && (j === 0 || bt[i][j] === 'del')) {
            rawOps.unshift({
                type: 'missing_char',
                passageIndex: pi,
                typedIndex: null,
                expected: expectedWord[i - 1],
                typed: '',
                weight: wordIncomplete ? 0 : sscFormulas_1.SSC_TYPING.FULL_MISTAKE_WEIGHT,
            });
            i--;
        }
        else if (j > 0 && (i === 0 || bt[i][j] === 'ins')) {
            rawOps.unshift({
                type: 'extra_char',
                passageIndex: passageStartIndex + Math.min(m - 1, i),
                typedIndex: ti,
                expected: '',
                typed: typedWord[j - 1],
                weight: sscFormulas_1.SSC_TYPING.FULL_MISTAKE_WEIGHT,
            });
            j--;
        }
    }
    return rawOps;
}
function applyCharOps(charOps, passageHighlights, ops) {
    for (const op of charOps) {
        ops.push(op);
        if (op.passageIndex !== null && op.type === 'correct') {
            passageHighlights[op.passageIndex] = 'correct';
        }
        else if (op.passageIndex !== null && op.type !== 'correct') {
            // Mark error if character mismatch or omitted letter, unless already matched as correct
            if (passageHighlights[op.passageIndex] !== 'correct') {
                passageHighlights[op.passageIndex] = 'error';
            }
        }
    }
}
function markMissingWord(word, start, passageHighlights, ops) {
    ops.push({
        type: 'missing_word',
        passageIndex: start,
        typedIndex: null,
        expected: word,
        typed: '[Skipped]',
        weight: sscFormulas_1.SSC_TYPING.FULL_MISTAKE_WEIGHT,
    });
    for (let c = 0; c < word.length; c++) {
        const idx = start + c;
        passageHighlights[idx] = 'error';
        ops.push({
            type: 'missing_char',
            passageIndex: idx,
            typedIndex: null,
            expected: word[c],
            typed: '',
            weight: 0,
        });
    }
}
/**
 * Sequential alignment — only compares typed content against passage.
 * NEVER marks un-typed future passage words as errors (fixes full-passage-red bug).
 */
function alignTexts(passage, typed, lastWordIncomplete = false) {
    const passageWords = passage.trim().split(/\s+/).filter(Boolean);
    const typedWords = typed.trim().split(/\s+/).filter(Boolean);
    const passageStarts = wordStartIndices(passage, passageWords);
    const typedStarts = wordStartIndices(typed, typedWords);
    const ops = [];
    const passageHighlights = Array(passage.length).fill('none');
    if (!passage.length) {
        return {
            ops,
            passageHighlights,
            correctChars: 0,
            // Collapsed length, matching the main return path — raw length would
            // count padding whitespace as keystrokes.
            totalTypedChars: typedWords.reduce((sum, w) => sum + w.length, 0) +
                (typedWords.length > 0 ? typedWords.length - 1 : 0),
            correctWords: 0,
            incorrectWords: 0,
            totalTypedWords: typedWords.length,
            breakdown: emptyBreakdown(),
        };
    }
    if (!typed.length) {
        return {
            ops,
            passageHighlights,
            correctChars: 0,
            totalTypedChars: 0,
            correctWords: 0,
            incorrectWords: 0,
            totalTypedWords: 0,
            breakdown: emptyBreakdown(),
        };
    }
    let passageIdx = 0;
    let correctWords = 0;
    let incorrectWords = 0;
    for (let tIdx = 0; tIdx < typedWords.length; tIdx++) {
        const typedWord = typedWords[tIdx];
        const isLastTyped = tIdx === typedWords.length - 1;
        const wordIncomplete = lastWordIncomplete && isLastTyped;
        const tStart = typedStarts[tIdx];
        if (passageIdx >= passageWords.length) {
            ops.push({
                type: 'extra_word',
                passageIndex: null,
                typedIndex: tStart,
                expected: '[None]',
                typed: typedWord,
                weight: sscFormulas_1.SSC_TYPING.FULL_MISTAKE_WEIGHT,
            });
            incorrectWords++;
            for (let c = 0; c < typedWord.length; c++) {
                ops.push({
                    type: 'extra_char',
                    passageIndex: null,
                    typedIndex: tStart + c,
                    expected: '',
                    typed: typedWord[c],
                    weight: sscFormulas_1.SSC_TYPING.FULL_MISTAKE_WEIGHT,
                });
            }
            continue;
        }
        // Re-sync: find best matching passage word within lookahead window
        let bestPIdx = passageIdx;
        let bestScore = wordPrefixScore(typedWord, passageWords[passageIdx]);
        // ONLY jump ahead to a future passage word if:
        // 1) The current passage word is a POOR match (bestScore < 40)
        // 2) AND a future word has a significantly higher match (score >= 75 AND score > bestScore + 30)
        if (bestScore < 40) {
            const searchEnd = Math.min(passageIdx + LOOKAHEAD_WORDS, passageWords.length);
            for (let p = passageIdx + 1; p < searchEnd; p++) {
                const score = wordPrefixScore(typedWord, passageWords[p]);
                if (score >= 75 && score > bestScore + 30) {
                    bestScore = score;
                    bestPIdx = p;
                }
            }
        }
        // Missing words skipped during re-sync (only between current position and match)
        if (!wordIncomplete && bestPIdx > passageIdx) {
            for (let p = passageIdx; p < bestPIdx; p++) {
                const start = passageStarts[p];
                markMissingWord(passageWords[p], start, passageHighlights, ops);
                incorrectWords++;
            }
        }
        const expectedWord = passageWords[bestPIdx];
        const pStart = passageStarts[bestPIdx];
        const charOps = alignWordChars(expectedWord, typedWord, pStart, tStart, wordIncomplete);
        applyCharOps(charOps, passageHighlights, ops);
        if (!wordIncomplete) {
            if (typedWord === expectedWord)
                correctWords++;
            else
                incorrectWords++;
            if (typedWord !== expectedWord && charOps.some((o) => o.weight > 0)) {
                ops.push({
                    type: 'wrong_word',
                    passageIndex: pStart,
                    typedIndex: tStart,
                    expected: expectedWord,
                    typed: typedWord,
                    weight: 0,
                });
            }
            passageIdx = bestPIdx + 1;
        }
    }
    // Build SSC-weighted breakdown from ops
    const breakdown = emptyBreakdown();
    const countedMissingWords = new Set();
    const countedExtraWords = new Set();
    for (const op of ops) {
        if (op.type === 'missing_word' && op.passageIndex !== null) {
            if (!countedMissingWords.has(op.passageIndex)) {
                countedMissingWords.add(op.passageIndex);
                addToBreakdown(breakdown, 'missing_word', sscFormulas_1.SSC_TYPING.FULL_MISTAKE_WEIGHT);
            }
        }
        else if (op.type === 'extra_word' && op.typedIndex !== null) {
            if (!countedExtraWords.has(op.typedIndex)) {
                countedExtraWords.add(op.typedIndex);
                addToBreakdown(breakdown, 'extra_word', sscFormulas_1.SSC_TYPING.FULL_MISTAKE_WEIGHT);
            }
        }
        else if (op.weight > 0 && op.type !== 'wrong_word' && op.type !== 'missing_char') {
            addToBreakdown(breakdown, op.type, op.weight);
        }
        else if (op.type === 'missing_char' && op.weight > 0) {
            addToBreakdown(breakdown, 'missing_char', op.weight);
        }
    }
    const correctWordChars = ops.filter((o) => o.type === 'correct').length;
    const totalErrors = Math.ceil(breakdown.totalWeightedErrors);
    // Measure against the text that was actually ALIGNED, not the raw string.
    //
    // Alignment splits on /\s+/, so runs of whitespace are collapsed away and no
    // op is ever emitted for them. Using `typed.length` for the character count
    // therefore credited every padding space as a keystroke *and* — via
    // `typed.length - totalErrors` — as a CORRECT keystroke, while contributing
    // zero errors. Holding the spacebar consequently drove gross/net WPM upward
    // without bound and pinned accuracy at 100%, which passed every score gate
    // including the certificate qualification check.
    //
    // Counting the collapsed form (words plus one separator between each pair)
    // makes surplus whitespace worth exactly nothing.
    const separators = typedWords.length > 0 ? typedWords.length - 1 : 0;
    const typedWordChars = typedWords.reduce((sum, w) => sum + w.length, 0);
    const effectiveTypedChars = typedWordChars + separators;
    // Correct characters can never exceed what was actually typed.
    const correctChars = Math.min(effectiveTypedChars, Math.max(correctWordChars, Math.max(0, effectiveTypedChars - totalErrors)));
    return {
        ops,
        passageHighlights,
        correctChars,
        totalTypedChars: effectiveTypedChars,
        correctWords,
        incorrectWords,
        totalTypedWords: typedWords.length,
        breakdown,
    };
}
exports.alignTexts = alignTexts;
