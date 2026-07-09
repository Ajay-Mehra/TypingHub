import {
  AlignmentOp,
  AlignmentResult,
  ErrorBreakdown,
  PassageHighlight,
  SscErrorType,
} from './alignmentTypes';
import { SSC_TYPING } from './sscFormulas';

const PUNCTUATION_RE = /[.,!?;:'"()\-/]/;
const LOOKAHEAD_WORDS = 6;

function isPunctuation(char: string): boolean {
  return PUNCTUATION_RE.test(char);
}

function isCapitalizationError(expected: string, typed: string): boolean {
  return (
    expected.toLowerCase() === typed.toLowerCase() &&
    expected !== typed &&
    expected.length === 1 &&
    typed.length === 1
  );
}

function emptyBreakdown(): ErrorBreakdown {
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

function addToBreakdown(breakdown: ErrorBreakdown, type: SscErrorType, weight: number): void {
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
  if (weight === SSC_TYPING.HALF_MISTAKE_WEIGHT) {
    breakdown.halfMistakes += 1;
  } else if (weight === SSC_TYPING.FULL_MISTAKE_WEIGHT && type !== 'correct') {
    breakdown.fullMistakes += 1;
  }
  breakdown.totalWeightedErrors += weight;
}

function classifyCharMismatch(expected: string, typed: string): { type: SscErrorType; weight: number } {
  if (isCapitalizationError(expected, typed)) {
    return { type: 'capitalization_error', weight: SSC_TYPING.HALF_MISTAKE_WEIGHT };
  }
  if (isPunctuation(expected) || isPunctuation(typed)) {
    return { type: 'punctuation_error', weight: SSC_TYPING.HALF_MISTAKE_WEIGHT };
  }
  return { type: 'wrong_char', weight: SSC_TYPING.FULL_MISTAKE_WEIGHT };
}

function passageWordStartIndex(passage: string, wordIndex: number, words: string[]): number {
  let pos = 0;
  for (let w = 0; w < wordIndex; w++) {
    pos += words[w].length;
    while (pos < passage.length && passage[pos] === ' ') pos++;
  }
  return pos;
}

function typedWordStartIndex(typed: string, wordIndex: number, words: string[]): number {
  let pos = 0;
  for (let w = 0; w < wordIndex; w++) {
    pos += words[w].length;
    while (pos < typed.length && typed[pos] === ' ') pos++;
  }
  return pos;
}

/** Score how well typed prefix matches expected word (for re-sync) */
function wordPrefixScore(typedWord: string, expectedWord: string): number {
  if (!typedWord || !expectedWord) return 0;
  if (typedWord === expectedWord) return 100;
  let matches = 0;
  const len = Math.min(typedWord.length, expectedWord.length);
  for (let i = 0; i < len; i++) {
    if (typedWord[i] === expectedWord[i]) matches++;
  }
  const prefixBonus = typedWord.length <= expectedWord.length ? 10 : 0;
  return (matches / expectedWord.length) * 80 + prefixBonus;
}

function alignWordChars(
  expectedWord: string,
  typedWord: string,
  passageStartIndex: number,
  typedStartIndex: number,
  wordIncomplete: boolean
): AlignmentOp[] {
  const m = expectedWord.length;
  const n = typedWord.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  const bt: ('match' | 'sub' | 'del' | 'ins')[][] = Array.from({ length: m + 1 }, () =>
    Array(n + 1).fill('match' as const)
  );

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
      } else {
        const sub = dp[i - 1][j - 1] + 1;
        const del = dp[i - 1][j] + 1;
        const ins = dp[i][j - 1] + 1;
        const min = Math.min(sub, del, ins);
        dp[i][j] = min;
        if (min === sub) bt[i][j] = 'sub';
        else if (min === del) bt[i][j] = 'del';
        else bt[i][j] = 'ins';
      }
    }
  }

  const rawOps: AlignmentOp[] = [];
  let i = m;
  let j = n;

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
    } else if (i > 0 && j > 0 && bt[i][j] === 'sub') {
      const ec = expectedWord[i - 1];
      const tc = typedWord[j - 1];
      const { type, weight } = classifyCharMismatch(ec, tc);
      rawOps.unshift({ type, passageIndex: pi, typedIndex: ti, expected: ec, typed: tc, weight });
      i--;
      j--;
    } else if (i > 0 && (j === 0 || bt[i][j] === 'del')) {
      if (!wordIncomplete) {
        rawOps.unshift({
          type: 'missing_char',
          passageIndex: pi,
          typedIndex: null,
          expected: expectedWord[i - 1],
          typed: '',
          weight: SSC_TYPING.FULL_MISTAKE_WEIGHT,
        });
      }
      i--;
    } else if (j > 0 && (i === 0 || bt[i][j] === 'ins')) {
      rawOps.unshift({
        type: 'extra_char',
        passageIndex: null,
        typedIndex: ti,
        expected: '',
        typed: typedWord[j - 1],
        weight: SSC_TYPING.FULL_MISTAKE_WEIGHT,
      });
      j--;
    }
  }

  return rawOps;
}

function applyCharOps(
  charOps: AlignmentOp[],
  passageHighlights: PassageHighlight[],
  ops: AlignmentOp[]
): void {
  for (const op of charOps) {
    ops.push(op);
    if (op.passageIndex !== null && op.type === 'correct') {
      if (passageHighlights[op.passageIndex] === 'none') {
        passageHighlights[op.passageIndex] = 'correct';
      }
    } else if (op.passageIndex !== null && op.type !== 'correct' && op.weight > 0) {
      passageHighlights[op.passageIndex] = 'error';
    }
  }
}

function markMissingWord(
  word: string,
  start: number,
  passageHighlights: PassageHighlight[],
  ops: AlignmentOp[]
): void {
  ops.push({
    type: 'missing_word',
    passageIndex: start,
    typedIndex: null,
    expected: word,
    typed: '[Skipped]',
    weight: SSC_TYPING.FULL_MISTAKE_WEIGHT,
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
export function alignTexts(
  passage: string,
  typed: string,
  lastWordIncomplete = false
): AlignmentResult {
  const passageWords = passage.trim().split(/\s+/).filter(Boolean);
  const typedWords = typed.trim().split(/\s+/).filter(Boolean);

  const ops: AlignmentOp[] = [];
  const passageHighlights: PassageHighlight[] = Array(passage.length).fill('none');

  if (!passage.length) {
    return {
      ops,
      passageHighlights,
      correctChars: 0,
      totalTypedChars: typed.length,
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
    const tStart = typedWordStartIndex(typed, tIdx, typedWords);

    if (passageIdx >= passageWords.length) {
      ops.push({
        type: 'extra_word',
        passageIndex: null,
        typedIndex: tStart,
        expected: '[None]',
        typed: typedWord,
        weight: SSC_TYPING.FULL_MISTAKE_WEIGHT,
      });
      incorrectWords++;
      for (let c = 0; c < typedWord.length; c++) {
        ops.push({
          type: 'extra_char',
          passageIndex: null,
          typedIndex: tStart + c,
          expected: '',
          typed: typedWord[c],
          weight: SSC_TYPING.FULL_MISTAKE_WEIGHT,
        });
      }
      continue;
    }

    // Re-sync: find best matching passage word within lookahead window
    let bestPIdx = passageIdx;
    let bestScore = wordPrefixScore(typedWord, passageWords[passageIdx]);

    const searchEnd = Math.min(passageIdx + LOOKAHEAD_WORDS, passageWords.length);
    for (let p = passageIdx + 1; p < searchEnd; p++) {
      const score = wordPrefixScore(typedWord, passageWords[p]);
      if (score > bestScore + 5) {
        bestScore = score;
        bestPIdx = p;
      }
    }

    // Missing words skipped during re-sync (only between current position and match)
    if (!wordIncomplete && bestPIdx > passageIdx) {
      for (let p = passageIdx; p < bestPIdx; p++) {
        const start = passageWordStartIndex(passage, p, passageWords);
        markMissingWord(passageWords[p], start, passageHighlights, ops);
        incorrectWords++;
      }
    }

    const expectedWord = passageWords[bestPIdx];
    const pStart = passageWordStartIndex(passage, bestPIdx, passageWords);
    const charOps = alignWordChars(expectedWord, typedWord, pStart, tStart, wordIncomplete);
    applyCharOps(charOps, passageHighlights, ops);

    if (!wordIncomplete) {
      if (typedWord === expectedWord) correctWords++;
      else incorrectWords++;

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
  const countedMissingWords = new Set<number>();
  const countedExtraWords = new Set<number>();

  for (const op of ops) {
    if (op.type === 'missing_word' && op.passageIndex !== null) {
      if (!countedMissingWords.has(op.passageIndex)) {
        countedMissingWords.add(op.passageIndex);
        addToBreakdown(breakdown, 'missing_word', SSC_TYPING.FULL_MISTAKE_WEIGHT);
      }
    } else if (op.type === 'extra_word' && op.typedIndex !== null) {
      if (!countedExtraWords.has(op.typedIndex)) {
        countedExtraWords.add(op.typedIndex);
        addToBreakdown(breakdown, 'extra_word', SSC_TYPING.FULL_MISTAKE_WEIGHT);
      }
    } else if (op.weight > 0 && op.type !== 'wrong_word' && op.type !== 'missing_char') {
      addToBreakdown(breakdown, op.type, op.weight);
    } else if (op.type === 'missing_char' && op.weight > 0) {
      addToBreakdown(breakdown, 'missing_char', op.weight);
    }
  }

  const correctChars = ops.filter((o) => o.type === 'correct').length;

  return {
    ops,
    passageHighlights,
    correctChars,
    totalTypedChars: typed.length,
    correctWords,
    incorrectWords,
    totalTypedWords: typedWords.length,
    breakdown,
  };
}
