// GENERATED from react-frontend/src/typing by scripts/sync-typing-scoring.js.
// Do not edit; change the .ts source and run the script.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.alignTextsAllowingRetype = exports.alignTexts = exports.alignWords = void 0;
const sscFormulas_1 = require("./sscFormulas");
// Includes the Hindi danda (।) and double danda (॥), so a missed danda is a
// punctuation half mistake rather than a wrong word.
const PUNCTUATION_RE = /[.,!?;:'"()\-/।॥]/;
const PUNCTUATION_GLOBAL_RE = /[.,!?;:'"()\-/।॥]/g;
// After the last anchor: how far the typed position may drift from the
// passage position before alignment stops looking (anchors cover the rest).
const ALIGN_BAND = 48;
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
    // A wrong mark is a punctuation (half) mistake; a letter typed as a
    // punctuation key (l -> ;) is a spelling mistake like any other.
    if (isPunctuation(expected)) {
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
            // An extra mark at the start or end of a word is a punctuation slip;
            // one inside the word is a spelling mistake.
            const punct = isPunctuation(tc) && (j === 1 || j === n);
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
    const inserted = [];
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
            if (op.expected === '')
                inserted.push(op.passageIndex);
        }
    }
    // An inserted character has no letter of its own, so it marks the
    // neighbouring letter even though that letter was typed right; otherwise
    // the word would look perfect while costing a mistake.
    for (const idx of inserted)
        passageHighlights[idx] = 'error';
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
    // The kept op names the word's mistake in the report, so a wrong letter is
    // preferred over a missing or extra one of the same weight.
    const rank = (op) => op.weight * 10 + (op.type === 'wrong_char' ? 1 : 0);
    let keep = -1;
    charOps.forEach((op, k) => {
        if (op.weight > 0 && (keep < 0 || rank(op) > rank(charOps[keep])))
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
const COST_SWAP = 0.5;
// Drift allowed inside a stretch between two anchors, beyond its own net skip.
const SEGMENT_SLACK = 8;
const stripPunctuation = (w) => {
    const low = w.toLowerCase();
    return PUNCTUATION_RE.test(low) ? low.replace(PUNCTUATION_GLOBAL_RE, '') : low;
};
// Word ids fit in 21 bits, so a pair of ids is one safe integer.
const PAIR_SHIFT = 2097152;
// The live test aligns the same passage on every key: its codes are kept.
// The id map also learns typed words; it is dropped if it grows too large
// (the backend scores many attempts against one passage).
const MAX_CACHED_IDS = 50000;
let passageCache = null;
function passageCodes(P, key) {
    if (passageCache && passageCache.key === key && passageCache.ids.size < MAX_CACHED_IDS)
        return passageCache;
    const ids = new Map();
    const idOf = (w) => {
        let v = ids.get(w);
        if (v === undefined) {
            v = ids.size;
            ids.set(w, v);
        }
        return v;
    };
    const n = P.length;
    const pId = new Int32Array(n);
    const pLow = new Int32Array(n);
    const pKeyLen = new Int32Array(n);
    const pKey = new Array(n);
    for (let j = 0; j < n; j++) {
        pId[j] = idOf(P[j]);
        pLow[j] = idOf(P[j].toLowerCase());
        pKey[j] = stripPunctuation(P[j]);
        pKeyLen[j] = pKey[j].length;
    }
    const pairs = new Map();
    for (let j = 0; j + 1 < n; j++) {
        const k = pId[j] * PAIR_SHIFT + pId[j + 1];
        pairs.set(k, pairs.has(k) ? -1 : j);
    }
    passageCache = { key, ids, pId, pLow, pKey, pKeyLen, pairs };
    return passageCache;
}
function wordCodes(P, T, lastWordIncomplete, passageKey) {
    const pc = passageCodes(P, passageKey);
    // Compare words as small integers inside the loops, not as strings.
    const ids = pc.ids;
    const idOf = (w) => {
        let v = ids.get(w);
        if (v === undefined) {
            v = ids.size;
            ids.set(w, v);
        }
        return v;
    };
    const m = T.length;
    const tId = new Int32Array(m);
    const tLow = new Int32Array(m);
    const tKeyLen = new Int32Array(m);
    const tKey = new Array(m);
    for (let i = 0; i < m; i++) {
        tId[i] = idOf(T[i]);
        tLow[i] = idOf(T[i].toLowerCase());
        tKey[i] = stripPunctuation(T[i]);
        tKeyLen[i] = tKey[i].length;
    }
    return {
        P, T, pId: pc.pId, tId, pLow: pc.pLow, tLow, pKey: pc.pKey, tKey,
        pKeyLen: pc.pKeyLen, tKeyLen, idCount: ids.size, lastWordIncomplete, pairs: pc.pairs,
    };
}
/**
 * Anchors: typed word pairs that match a word pair occurring exactly once in
 * the passage and once in the typed text. The longest chain of anchors that
 * moves forward in both texts pins the alignment, so a skipped paragraph or a
 * retyped block of any size resyncs as soon as two words after it are typed
 * correctly. The word still being typed is never an anchor.
 */
function findAnchors(c) {
    const n = c.P.length;
    const m = c.T.length - (c.lastWordIncomplete ? 1 : 0);
    if (n < 2 || m < 2)
        return [];
    const pairKey = (a, b) => a * PAIR_SHIFT + b;
    const pSeen = c.pairs;
    const tSeen = new Map();
    for (let i = 0; i + 1 < m; i++) {
        const key = pairKey(c.tId[i], c.tId[i + 1]);
        tSeen.set(key, tSeen.has(key) ? -1 : i);
    }
    const byI = new Map();
    const conflict = new Set();
    const add = (i, j) => {
        const prev = byI.get(i);
        if (prev === undefined)
            byI.set(i, j);
        else if (prev !== j)
            conflict.add(i);
    };
    tSeen.forEach((i, key) => {
        if (i < 0)
            return;
        const j = pSeen.get(key);
        if (j === undefined || j < 0)
            return;
        add(i, j);
        add(i + 1, j + 1);
    });
    const pairs = [];
    byI.forEach((j, i) => { if (!conflict.has(i))
        pairs.push([i, j]); });
    if (!pairs.length)
        return [];
    pairs.sort((a, b) => a[0] - b[0]);
    // Longest chain increasing in both texts (patience sorting).
    const tailIdx = [];
    const prev = new Int32Array(pairs.length).fill(-1);
    for (let k = 0; k < pairs.length; k++) {
        const j = pairs[k][1];
        let lo = 0;
        let hi = tailIdx.length;
        while (lo < hi) {
            const mid = (lo + hi) >> 1;
            if (pairs[tailIdx[mid]][1] < j)
                lo = mid + 1;
            else
                hi = mid;
        }
        if (lo > 0)
            prev[k] = tailIdx[lo - 1];
        tailIdx[lo] = k;
    }
    const chain = [];
    for (let k = tailIdx[tailIdx.length - 1]; k >= 0; k = prev[k])
        chain.push(pairs[k]);
    chain.reverse();
    // A slip in the last word or two can form a pair that happens to occur
    // once, much later in the passage; trusting it would charge every passage
    // word in between as missing. A trailing run that jumps away from the
    // previous anchor's diagonal must therefore cover three matched words.
    let end = chain.length;
    while (end > 0) {
        let start = end - 1;
        while (start > 0 && chain[start][0] - chain[start - 1][0] === 1 && chain[start][1] - chain[start - 1][1] === 1)
            start--;
        const prevD = start > 0 ? chain[start - 1][1] - chain[start - 1][0] : 0;
        const d = chain[start][1] - chain[start][0];
        if (end - start >= 3 || Math.abs(d - prevD) <= SEGMENT_SLACK)
            break;
        end = start;
    }
    return chain.slice(0, end);
}
function segmentTable(c, t0, t1, p0, p1, dLo, dHi, open, limit) {
    const { P, T, pId, tId, pLow, tLow, pKey, tKey, pKeyLen, tKeyLen } = c;
    const ms = t1 - t0;
    const ns = p1 - p0;
    // One padding cell on each side of the band: it is never written, so a
    // neighbour just outside the band reads as Infinity.
    const W = dHi - dLo + 3;
    const dp = new Float64Array((ms + 1) * W).fill(Infinity);
    const back = new Int8Array((ms + 1) * W).fill(-1);
    const lastTyped = T.length - 1;
    // Live column range of the previous two rows: cells costing more than
    // `limit` cannot be on the best path (costs only grow along a path).
    let lo1 = 0;
    let hi1 = 0;
    let lo2 = 0;
    let hi2 = 0;
    for (let i = 0; i <= ms; i++) {
        // Cell (i, j) lives at row + j.
        const row = i * W - i - dLo + 1;
        const up = row - W + 1;
        const up2 = up - W + 1;
        const ti = t0 + i - 1; // typed word of this row
        const tw = i > 0 ? T[ti] : '';
        const tid = i > 0 ? tId[ti] : -1;
        const tLowI = i > 0 ? tLow[ti] : -1;
        const typingLast = c.lastWordIncomplete && i > 0 && ti === lastTyped;
        let jStart = 0;
        let reach = 0;
        if (i === 1) {
            jStart = lo1;
            reach = hi1 + 2;
        }
        else if (i > 1) {
            jStart = Math.min(lo1, lo2 + 1);
            reach = Math.max(hi1 + 2, hi2 + 2);
        }
        jStart = Math.max(jStart, i + dLo, 0);
        const jEnd = Math.min(ns, i + dHi);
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
                    const pj = p0 + j - 1;
                    let sub = COST_SUB;
                    if (tid === pId[pj] || (typingLast && P[pj].startsWith(tw)))
                        sub = 0;
                    else if (tLowI === pLow[pj])
                        sub = COST_CASE_ONLY;
                    const sv = dp[up + j - 1] + sub;
                    if (sv <= best) {
                        best = sv;
                        move = 0;
                    }
                    // One passage word typed as two ("note book", "well known").
                    if (i > 1 && !typingLast && tKeyLen[ti - 1] > 0 && tKeyLen[ti] > 0 &&
                        tKeyLen[ti - 1] + tKeyLen[ti] === pKeyLen[pj] && pKey[pj] === tKey[ti - 1] + tKey[ti]) {
                        const v = dp[up2 + j - 1] + COST_SPACE;
                        if (v < best) {
                            best = v;
                            move = 3;
                        }
                    }
                    if (j > 1) {
                        // Two passage words typed as one ("notebook").
                        if (!typingLast && pKeyLen[pj - 1] > 0 && pKeyLen[pj] > 0 &&
                            pKeyLen[pj - 1] + pKeyLen[pj] === tKeyLen[ti] && tKey[ti] === pKey[pj - 1] + pKey[pj]) {
                            const v = dp[up + j - 2] + COST_SPACE;
                            if (v < best) {
                                best = v;
                                move = 4;
                            }
                        }
                        // Two words typed in swapped order (a transposition).
                        if (i > 1 && !typingLast && tId[ti - 1] === pId[pj] && tid === pId[pj - 1] && pId[pj] !== pId[pj - 1]) {
                            const v = dp[up2 + j - 2] + COST_SWAP;
                            if (v < best) {
                                best = v;
                                move = 5;
                            }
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
            return { back, W, dLo, dHi, endJ: -1, cost: Infinity };
        lo2 = lo1;
        hi2 = hi1;
        lo1 = lo;
        hi1 = hi;
    }
    const last = ms * W - ms - dLo + 1;
    if (!open)
        return { back, W, dLo, dHi, endJ: ns, cost: dp[last + ns] };
    // Free end on the passage side: stop at the cheapest passage position.
    let endJ = -1;
    let cost = Infinity;
    for (let j = Math.max(0, ms + dLo); j <= Math.min(ns, ms + dHi); j++) {
        if (dp[last + j] < cost) {
            cost = dp[last + j];
            endJ = j;
        }
    }
    return { back, W, dLo, dHi, endJ, cost };
}
function backtrackSegment(c, t0, p0, ms, ns, tb, endJ) {
    const { P, T } = c;
    const steps = [];
    let i = ms;
    let j = endJ;
    while (i > 0 || j > 0) {
        const d = j - i;
        const mv = j <= ns && d >= tb.dLo && d <= tb.dHi ? tb.back[i * tb.W - i - tb.dLo + 1 + j] : -1;
        const tw = t0 + i - 1;
        const pw = p0 + j - 1;
        if (mv === 0) {
            steps.push({ kind: T[tw] === P[pw] ? 'match' : 'sub', p: pw, t: tw });
            i--;
            j--;
        }
        else if (mv === 1) {
            steps.push({ kind: 'del', p: pw });
            j--;
        }
        else if (mv === 2) {
            steps.push({ kind: 'ins', t: tw });
            i--;
        }
        else if (mv === 3) {
            steps.push({ kind: 'split', p: pw, t: tw - 1 });
            i -= 2;
            j--;
        }
        else if (mv === 4) {
            steps.push({ kind: 'merge', p: pw - 1, t: tw });
            i--;
            j -= 2;
        }
        else if (mv === 5) {
            steps.push({ kind: 'swap', p: pw - 1, t: tw - 1 });
            i -= 2;
            j -= 2;
        }
        else if (i > 0) {
            steps.push({ kind: 'ins', t: tw });
            i--;
        }
        else {
            steps.push({ kind: 'del', p: pw });
            j--;
        }
    }
    return steps.reverse();
}
/**
 * Banded edit distance over words: typed T[t0, t1) against passage P[p0, p1),
 * keeping the diagonal offset (passage index minus typed index) within
 * [dLo, dHi]. With `open`, passage words after the last typed word are free:
 * they have not been typed yet. An open stretch first runs a narrow pass
 * whose cost lets the wide pass skip hopeless cells.
 */
function segmentSteps(c, t0, t1, p0, p1, dLo, dHi, open) {
    const ms = t1 - t0;
    const ns = p1 - p0;
    if (ms === 0 && (ns === 0 || open))
        return [];
    let tb;
    if (open) {
        const probe = segmentTable(c, t0, t1, p0, p1, Math.max(dLo, Math.min(-SEGMENT_SLACK, ns - ms - 1)), Math.min(dHi, SEGMENT_SLACK), true, Infinity);
        const wide = segmentTable(c, t0, t1, p0, p1, dLo, dHi, true, probe.cost + 1e-9);
        tb = wide.endJ >= 0 ? wide : probe;
    }
    else {
        tb = segmentTable(c, t0, t1, p0, p1, dLo, dHi, false, Infinity);
    }
    const endJ = tb.endJ >= 0 ? tb.endJ : Math.min(ns, Math.max(0, ms + tb.dLo));
    return backtrackSegment(c, t0, p0, ms, ns, tb, endJ);
}
/**
 * Word-level alignment of the typed words against the passage. Anchors (see
 * findAnchors) split the text into short stretches, each aligned by a banded
 * edit distance: an extra, skipped or wrong word costs about one mistake, a
 * word split in two, two words run together or two words swapped cost half.
 * Because the band is relative to each stretch, a skip or a repeat of any
 * length costs exactly its words and never shifts the rest of the test.
 */
function alignWords(P, T, lastWordIncomplete, passageKey) {
    const c = wordCodes(P, T, lastWordIncomplete, passageKey);
    const n = P.length;
    const m = T.length;
    const steps = [];
    let t0 = 0;
    let p0 = 0;
    for (const [ta, pa] of findAnchors(c)) {
        const delta = (pa - p0) - (ta - t0);
        steps.push(...segmentSteps(c, t0, ta, p0, pa, Math.min(0, delta) - SEGMENT_SLACK, Math.max(0, delta) + SEGMENT_SLACK, false));
        steps.push({ kind: 'match', p: pa, t: ta });
        t0 = ta + 1;
        p0 = pa + 1;
    }
    // After the last anchor the passage end is open. The band also reaches the
    // passage end, so words typed past it are extra words, not a lost alignment.
    const tailDelta = (n - p0) - (m - t0);
    steps.push(...segmentSteps(c, t0, m, p0, n, Math.min(-ALIGN_BAND, tailDelta - 1), ALIGN_BAND, true));
    return steps;
}
exports.alignWords = alignWords;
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
    const steps = alignWords(passageWords, typedWords, lastWordIncomplete, passage);
    const lastP = passageWords.length - 1;
    const reachedEnd = steps.some((st) => 'p' in st && (st.p === lastP || ((st.kind === 'merge' || st.kind === 'swap') && st.p + 1 === lastP)));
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
            // One passage word typed as two: one extra space (half), plus any case
            // or punctuation slip in the word. A hyphen or slash typed as a space
            // is one slip, not two.
            const word = passageWords[st.p];
            const t1 = typedWords[st.t];
            const s1 = typedStarts[st.t];
            const s2 = typedStarts[st.t + 1];
            const joinAt = s1 + t1.length;
            const raw = alignWordChars(word, t1 + typedWords[st.t + 1], passageStarts[st.p], s1, false)
                .map((op) => (op.typedIndex !== null && op.typedIndex >= joinAt ? { ...op, typedIndex: op.typedIndex - joinAt + s2 } : op));
            const joinerMissed = raw.some((op) => op.type === 'punctuation_error' && op.typed === '' && op.weight > 0);
            const spaceWeight = joinerMissed ? 0 : sscFormulas_1.SSC_TYPING.HALF_MISTAKE_WEIGHT;
            charErrorWeight += sumWeight(raw) + spaceWeight;
            const charOps = capWordWeight(raw);
            applyCharOps(charOps, passageHighlights, ops);
            const lastOfFirst = raw.filter((op) => op.passageIndex !== null && op.typedIndex !== null && op.typedIndex < joinAt).pop();
            const markAt = lastOfFirst && lastOfFirst.passageIndex !== null ? lastOfFirst.passageIndex : passageStarts[st.p];
            ops.push({ type: 'extra_space', passageIndex: markAt, typedIndex: joinAt, expected: '', typed: ' ', weight: spaceWeight });
            passageHighlights[markAt] = 'error';
            incorrectWords++;
            return;
        }
        if (st.kind === 'merge') {
            // Two passage words typed as one: one missing space (half), plus any
            // case or punctuation slip in them.
            const w1 = passageWords[st.p];
            const w2 = passageWords[st.p + 1];
            const p1 = passageStarts[st.p];
            const p2 = passageStarts[st.p + 1];
            const typedWord = typedWords[st.t];
            const tStart = typedStarts[st.t];
            const joinAt = p1 + w1.length;
            const raw = alignWordChars(w1 + w2, typedWord, p1, tStart, false)
                .map((op) => (op.passageIndex !== null && op.passageIndex >= joinAt ? { ...op, passageIndex: op.passageIndex - joinAt + p2 } : op));
            charErrorWeight += sumWeight(raw) + sscFormulas_1.SSC_TYPING.HALF_MISTAKE_WEIGHT;
            const charOps = capWordWeight(raw);
            applyCharOps(charOps, passageHighlights, ops);
            const markAt = joinAt - 1;
            ops.push({ type: 'missing_space', passageIndex: markAt, typedIndex: tStart + w1.length, expected: ' ', typed: '', weight: sscFormulas_1.SSC_TYPING.HALF_MISTAKE_WEIGHT });
            passageHighlights[markAt] = 'error';
            incorrectWords++;
            return;
        }
        if (st.kind === 'swap') {
            // Two words typed in swapped order: one transposition (half).
            const w1 = passageWords[st.p];
            const w2 = passageWords[st.p + 1];
            for (const [word, start] of [[w1, passageStarts[st.p]], [w2, passageStarts[st.p + 1]]]) {
                for (let k = 0; k < word.length; k++)
                    passageHighlights[start + k] = 'error';
            }
            ops.push({
                type: 'transposition', passageIndex: passageStarts[st.p], typedIndex: typedStarts[st.t],
                expected: `${w1} ${w2}`, typed: `${typedWords[st.t]} ${typedWords[st.t + 1]}`, weight: sscFormulas_1.SSC_TYPING.HALF_MISTAKE_WEIGHT,
            });
            charErrorWeight += sscFormulas_1.SSC_TYPING.HALF_MISTAKE_WEIGHT;
            incorrectWords += 2;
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
        else if (op.type === 'wrong_word') {
            // Counted for the report; the word's weight sits on one of its letters.
            breakdown.wrongWords++;
        }
        else if (op.weight > 0 && op.type !== 'missing_char') {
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
        reachedEnd,
    };
}
exports.alignTexts = alignTexts;
/**
 * For exams that let a candidate who finishes retype from the top (RRB
 * CBTST): the typed text up to the passage's last word is aligned as usual,
 * and what follows is aligned against the passage again, as a fresh pass.
 * The highlights show the current pass.
 */
function alignTextsAllowingRetype(passage, typed, lastWordIncomplete = false) {
    // Repeated tails can align common endings to the second pass. Prefer a
    // verified end-to-start boundary, preserving all first-pass error penalties.
    const referenceWords = passage.trim().split(/\s+/);
    const typedTokens = Array.from(typed.matchAll(/\S+/g));
    let cut = -1;
    if (referenceWords.length >= 6) {
        for (let i = Math.ceil(referenceWords.length * 0.9); i + 2 < typedTokens.length; i++) {
            const matchesStart = [0, 1, 2].every(k => typedTokens[i + k][0] === referenceWords[k]);
            const matchesEnd = [1, 2, 3].every(k => { var _a; return ((_a = typedTokens[i - k]) === null || _a === void 0 ? void 0 : _a[0]) === referenceWords[referenceWords.length - k]; });
            if (!matchesStart || !matchesEnd)
                continue;
            const candidate = typedTokens[i].index;
            if (alignTexts(passage, typed.slice(0, candidate), false).reachedEnd) {
                cut = candidate;
                break;
            }
        }
    }
    if (cut < 0) {
        const whole = alignTexts(passage, typed, lastWordIncomplete);
        if (!whole.reachedEnd)
            return whole;
        const lastStart = passage.trimEnd().lastIndexOf(' ') + 1;
        let lastTyped = -1;
        for (const op of whole.ops) {
            if (op.passageIndex !== null && op.passageIndex >= lastStart && op.typedIndex !== null && op.typedIndex > lastTyped) {
                lastTyped = op.typedIndex;
            }
        }
        if (lastTyped < 0)
            return whole;
        cut = typed.indexOf(' ', lastTyped);
        if (cut < 0)
            return whole;
    }
    let restStart = cut;
    while (restStart < typed.length && /\s/.test(typed[restStart]))
        restStart++;
    if (restStart >= typed.length)
        return alignTexts(passage, typed, lastWordIncomplete);
    const first = alignTexts(passage, typed.slice(0, cut), false);
    const second = alignTexts(passage, typed.slice(restStart), lastWordIncomplete);
    const breakdown = { ...first.breakdown };
    Object.keys(breakdown).forEach((k) => {
        breakdown[k] += second.breakdown[k];
    });
    return {
        ops: [
            ...first.ops,
            ...second.ops.map((op) => (op.typedIndex === null ? op : { ...op, typedIndex: op.typedIndex + restStart })),
        ],
        passageHighlights: second.passageHighlights,
        // One separator joins the two passes.
        correctChars: first.correctChars + second.correctChars + 1,
        totalTypedChars: first.totalTypedChars + second.totalTypedChars + 1,
        correctWords: first.correctWords + second.correctWords,
        incorrectWords: first.incorrectWords + second.incorrectWords,
        totalTypedWords: first.totalTypedWords + second.totalTypedWords,
        breakdown,
        reachedEnd: true,
    };
}
exports.alignTextsAllowingRetype = alignTextsAllowingRetype;
