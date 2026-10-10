// GENERATED from react-frontend/src/typing by scripts/sync-typing-scoring.js.
// Do not edit; change the .ts source and run the script.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.alignTexts = void 0;
const sscFormulas_1 = require("./sscFormulas");
// Includes the Hindi danda (।) and double danda (॥), so a missed danda is a
// punctuation half mistake rather than a wrong word.
const PUNCTUATION_RE = /[.,!?;:'"()\-/।॥]/;
// Word alignment band: how far the typed position may drift from the passage
// position (skipped lines, extra words) before alignment stops looking.
const ALIGN_BAND = 48;
// A first, narrow pass whose cost lets the wide pass skip hopeless cells.
const ALIGN_PROBE_BAND = 8;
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
            const ec = expectedWord[i - 1];
            const punct = isPunctuation(ec);
            // A missing full stop or danda is a punctuation (half) mistake.
            rawOps.unshift({
                type: punct ? 'punctuation_error' : 'missing_char',
                passageIndex: pi,
                typedIndex: null,
                expected: ec,
                typed: '',
                weight: wordIncomplete ? 0 : punct ? sscFormulas_1.SSC_TYPING.HALF_MISTAKE_WEIGHT : sscFormulas_1.SSC_TYPING.FULL_MISTAKE_WEIGHT,
            });
            i--;
        }
        else if (j > 0 && (i === 0 || bt[i][j] === 'ins')) {
            const tc = typedWord[j - 1];
            const punct = isPunctuation(tc);
            rawOps.unshift({
                type: punct ? 'punctuation_error' : 'extra_char',
                passageIndex: passageStartIndex + Math.min(m - 1, i),
                typedIndex: ti,
                expected: '',
                typed: tc,
                weight: punct ? sscFormulas_1.SSC_TYPING.HALF_MISTAKE_WEIGHT : sscFormulas_1.SSC_TYPING.FULL_MISTAKE_WEIGHT,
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
 * SSC counts a wrong word once: a full mistake if any letter is wrong, a half
 * mistake if only its capitals or punctuation are. Every character op stays
 * for highlighting and the error log, but only one carries the weight.
 */
function capWordWeight(charOps) {
    let keep = -1;
    charOps.forEach((op, k) => {
        if (op.weight > 0 && (keep < 0 || op.weight > charOps[keep].weight))
            keep = k;
    });
    if (keep < 0)
        return charOps;
    return charOps.map((op, k) => (k === keep || op.weight === 0 ? op : { ...op, weight: 0 }));
}
// Slightly different costs break ties sensibly: a skipped word is preferred
// over a substitution, and a substitution over an extra word at the edge.
const COST_CASE_ONLY = 0.5;
const COST_SUB = 1.05;
const COST_DEL = 1;
const COST_INS = 1.1;
const COST_SPACE = 0.5;
/**
 * Banded edit distance over words. Cells costing more than `limit` cannot be
 * on the best path (costs only grow along a path), so each row is computed
 * only where its cells stay under the limit.
 */
function bandTable(c, band, limit) {
    const { P, T, pId, tId, pLow, tLow, pLen, tLen } = c;
    const n = P.length;
    const m = T.length;
    // One padding cell on each side of the band: it is never written, so a
    // neighbour just outside the band reads as Infinity.
    const W = 2 * band + 3;
    const dp = new Float64Array((m + 1) * W).fill(Infinity);
    const back = new Int8Array((m + 1) * W).fill(-1);
    // Live column range of the previous two rows.
    let lo1 = 0;
    let hi1 = 0;
    let lo2 = 0;
    let hi2 = 0;
    for (let i = 0; i <= m; i++) {
        // Cell (i, j) lives at row + j.
        const row = i * (W - 1) + band + 1;
        const up = row - W + 1;
        const up2 = up - W + 1;
        const tw = i > 0 ? T[i - 1] : '';
        const tid = i > 0 ? tId[i - 1] : -1;
        const tl = i > 0 ? tLen[i - 1] : 0;
        const typingLast = c.lastWordIncomplete && i === m;
        let jStart = 0;
        let reach = 0;
        if (i === 1) {
            jStart = lo1;
            reach = hi1 + 2;
        }
        else if (i > 1) {
            jStart = Math.min(lo1, lo2 + 1);
            reach = Math.max(hi1 + 2, hi2 + 1);
        }
        jStart = Math.max(jStart, i - band);
        const jEnd = Math.min(n, i + band);
        let lo = -1;
        let hi = -1;
        for (let j = jStart; j <= jEnd; j++) {
            let best = Infinity;
            let move = -1;
            if (i === 0 && j === 0)
                best = 0;
            if (j > 0) {
                const d = dp[row + j - 1] + COST_DEL;
                if (d < best) {
                    best = d;
                    move = 1;
                }
            }
            if (i > 0) {
                const d = dp[up + j] + COST_INS;
                if (d < best) {
                    best = d;
                    move = 2;
                }
                if (j > 0) {
                    let sub = COST_SUB;
                    if (tid === pId[j - 1] || (typingLast && P[j - 1].startsWith(tw)))
                        sub = 0;
                    else if (tLow[i - 1] === pLow[j - 1])
                        sub = COST_CASE_ONLY;
                    const s = dp[up + j - 1] + sub;
                    if (s <= best) {
                        best = s;
                        move = 0;
                    }
                    const pl = pLen[j - 1];
                    // One passage word typed as two.
                    if (i > 1 && tLen[i - 2] + tl === pl && P[j - 1].startsWith(T[i - 2]) && P[j - 1].endsWith(tw)) {
                        const v = dp[up2 + j - 1] + COST_SPACE;
                        if (v < best) {
                            best = v;
                            move = 3;
                        }
                    }
                    // Two passage words typed as one.
                    if (j > 1 && pLen[j - 2] + pl === tl && tw.startsWith(P[j - 2]) && tw.endsWith(P[j - 1])) {
                        const v = dp[up + j - 2] + COST_SPACE;
                        if (v < best) {
                            best = v;
                            move = 4;
                        }
                    }
                }
            }
            if (best > limit) {
                // Past the cells the previous rows can reach, only this row's own
                // chain continues, and it is already over the limit.
                if (j >= reach)
                    break;
                continue;
            }
            dp[row + j] = best;
            back[row + j] = move;
            if (lo < 0)
                lo = j;
            hi = j;
        }
        if (lo < 0)
            return { band, width: W, back, endJ: -1, cost: Infinity };
        lo2 = lo1;
        hi2 = hi1;
        lo1 = lo;
        hi1 = hi;
    }
    // Free end on the passage side: stop at the cheapest passage position.
    let endJ = -1;
    let cost = Infinity;
    const last = m * (W - 1) + band + 1;
    for (let j = Math.max(0, m - band); j <= Math.min(n, m + band); j++) {
        if (dp[last + j] < cost) {
            cost = dp[last + j];
            endJ = j;
        }
    }
    return { band, width: W, back, endJ, cost };
}
/**
 * Word-level alignment of the typed words against the passage (a banded edit
 * distance). An extra word, a skipped word or one wrong word costs about one
 * mistake each, and a word split in two or two words run together costs
 * half, so one slip no longer shifts every later word out of line. Passage
 * words after the last typed word are free: they have not been typed yet.
 */
function alignWords(P, T, lastWordIncomplete) {
    const n = P.length;
    const m = T.length;
    // Compare words as small integers inside the loop, not as strings.
    const ids = new Map();
    const idOf = (w) => {
        let v = ids.get(w);
        if (v === undefined) {
            v = ids.size;
            ids.set(w, v);
        }
        return v;
    };
    const codes = {
        P,
        T,
        pId: Int32Array.from(P, idOf),
        tId: Int32Array.from(T, idOf),
        pLow: Int32Array.from(P, (w) => idOf(w.toLowerCase())),
        tLow: Int32Array.from(T, (w) => idOf(w.toLowerCase())),
        pLen: Int32Array.from(P, (w) => w.length),
        tLen: Int32Array.from(T, (w) => w.length),
        lastWordIncomplete,
    };
    // A narrow pass finds a good alignment cheaply. Its cost bounds the best
    // one, so the wide pass skips every cell that already costs more.
    const probe = bandTable(codes, ALIGN_PROBE_BAND, Infinity);
    const wide = bandTable(codes, ALIGN_BAND, probe.cost + 1e-9);
    const t = wide.endJ >= 0 ? wide : probe;
    const steps = [];
    let i = m;
    let j = t.endJ >= 0 ? t.endJ : Math.min(n, m);
    while (i > 0 || j > 0) {
        const mv = j <= n && Math.abs(j - i) <= t.band ? t.back[i * (t.width - 1) + t.band + 1 + j] : -1;
        if (mv === 0) {
            steps.push({ kind: T[i - 1] === P[j - 1] ? 'match' : 'sub', p: j - 1, t: i - 1 });
            i--;
            j--;
        }
        else if (mv === 1) {
            steps.push({ kind: 'del', p: j - 1 });
            j--;
        }
        else if (mv === 2) {
            steps.push({ kind: 'ins', t: i - 1 });
            i--;
        }
        else if (mv === 3) {
            steps.push({ kind: 'split', p: j - 1, t: i - 2 });
            i -= 2;
            j--;
        }
        else if (mv === 4) {
            steps.push({ kind: 'merge', p: j - 2, t: i - 1 });
            i--;
            j -= 2;
        }
        else if (i > 0) {
            steps.push({ kind: 'ins', t: i - 1 });
            i--;
        }
        else {
            steps.push({ kind: 'del', p: j - 1 });
            j--;
        }
    }
    return steps.reverse();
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
    let correctWords = 0;
    let incorrectWords = 0;
    // Mistakes are counted per word (SSC), but character accuracy still counts
    // every wrong keystroke, so a page of wrong words cannot keep accuracy high.
    let charErrorWeight = 0;
    const sumWeight = (list) => list.reduce((t, o) => t + o.weight, 0);
    const steps = alignWords(passageWords, typedWords, lastWordIncomplete);
    const lastT = typedWords.length - 1;
    // A missing word right before the word still being typed is not final yet:
    // the candidate may be about to type it.
    const pendingDel = new Set();
    if (lastWordIncomplete) {
        for (let k = steps.length - 1; k >= 0; k--) {
            const st = steps[k];
            if (st.kind === 'del')
                pendingDel.add(k);
            else if ('t' in st && st.t === lastT)
                continue;
            else
                break;
        }
    }
    steps.forEach((st, k) => {
        if (st.kind === 'del') {
            if (pendingDel.has(k))
                return;
            markMissingWord(passageWords[st.p], passageStarts[st.p], passageHighlights, ops);
            charErrorWeight += sscFormulas_1.SSC_TYPING.FULL_MISTAKE_WEIGHT;
            incorrectWords++;
            return;
        }
        if (st.kind === 'ins') {
            const typedWord = typedWords[st.t];
            const tStart = typedStarts[st.t];
            const incomplete = lastWordIncomplete && st.t === lastT;
            ops.push({
                type: 'extra_word', passageIndex: null, typedIndex: tStart, expected: '[None]',
                typed: typedWord, weight: incomplete ? 0 : sscFormulas_1.SSC_TYPING.FULL_MISTAKE_WEIGHT,
            });
            // The word is the mistake, not each of its letters.
            for (let c = 0; c < typedWord.length; c++) {
                ops.push({ type: 'extra_char', passageIndex: null, typedIndex: tStart + c, expected: '', typed: typedWord[c], weight: 0 });
            }
            if (!incomplete) {
                charErrorWeight += typedWord.length;
                incorrectWords++;
            }
            return;
        }
        if (st.kind === 'split') {
            // One passage word typed as two: letters right, one extra space (half).
            const word = passageWords[st.p];
            const first = typedWords[st.t];
            const pStart = passageStarts[st.p];
            const charOps = [
                ...alignWordChars(word.slice(0, first.length), first, pStart, typedStarts[st.t], false),
                ...alignWordChars(word.slice(first.length), typedWords[st.t + 1], pStart + first.length, typedStarts[st.t + 1], false),
            ];
            applyCharOps(charOps, passageHighlights, ops);
            charErrorWeight += sumWeight(charOps) + sscFormulas_1.SSC_TYPING.HALF_MISTAKE_WEIGHT;
            ops.push({ type: 'extra_space', passageIndex: pStart + first.length, typedIndex: typedStarts[st.t] + first.length, expected: '', typed: ' ', weight: sscFormulas_1.SSC_TYPING.HALF_MISTAKE_WEIGHT });
            passageHighlights[pStart + first.length] = 'error';
            incorrectWords++;
            return;
        }
        if (st.kind === 'merge') {
            // Two passage words typed as one: letters right, one missing space (half).
            const w1 = passageWords[st.p];
            const w2 = passageWords[st.p + 1];
            const typedWord = typedWords[st.t];
            const tStart = typedStarts[st.t];
            const charOps = [
                ...alignWordChars(w1, typedWord.slice(0, w1.length), passageStarts[st.p], tStart, false),
                ...alignWordChars(w2, typedWord.slice(w1.length), passageStarts[st.p + 1], tStart + w1.length, false),
            ];
            applyCharOps(charOps, passageHighlights, ops);
            charErrorWeight += sumWeight(charOps) + sscFormulas_1.SSC_TYPING.HALF_MISTAKE_WEIGHT;
            ops.push({ type: 'missing_space', passageIndex: passageStarts[st.p + 1] - 1, typedIndex: tStart + w1.length, expected: ' ', typed: '', weight: sscFormulas_1.SSC_TYPING.HALF_MISTAKE_WEIGHT });
            incorrectWords++;
            return;
        }
        // match / sub
        const typedWord = typedWords[st.t];
        const expectedWord = passageWords[st.p];
        const pStart = passageStarts[st.p];
        const tStart = typedStarts[st.t];
        const wordIncomplete = lastWordIncomplete && st.t === lastT;
        const rawOps = alignWordChars(expectedWord, typedWord, pStart, tStart, wordIncomplete);
        charErrorWeight += sumWeight(rawOps);
        const charOps = capWordWeight(rawOps);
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
        }
    });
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
    const totalErrors = Math.ceil(charErrorWeight);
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
