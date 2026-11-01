import { alignWords, WordStep } from '../typing/alignText';

export type ReviewWordStatus = 'correct' | 'wrong' | 'extra' | 'missing';
export type PassageWordStatus = 'correct' | 'wrong' | 'missing' | 'untyped';

export interface TypedReviewToken {
  id: string;
  kind: 'word' | 'missing';
  text: string;
  expected?: string;
  status: ReviewWordStatus;
  errorLabel?: string;
}

export interface PassageReviewToken {
  id: string;
  text: string;
  status: PassageWordStatus;
  typed?: string;
  errorLabel?: string;
}

export interface ParagraphReviewResult {
  hasData: boolean;
  typedTokens: TypedReviewToken[];
  passageTokens: PassageReviewToken[];
  stats: {
    totalTypedWords: number;
    correctWords: number;
    wrongWords: number;
    missingWords: number;
    extraWords: number;
  };
}

export function buildParagraphReview(passageText: string, typedText: string): ParagraphReviewResult {
  const pTrim = String(passageText || '').trim();
  const tTrim = String(typedText || '').trim();

  if (!tTrim || !pTrim) {
    return {
      hasData: false,
      typedTokens: [],
      passageTokens: [],
      stats: { totalTypedWords: 0, correctWords: 0, wrongWords: 0, missingWords: 0, extraWords: 0 }
    };
  }

  const passageWords = pTrim.split(/\s+/).filter(Boolean);
  const typedWords = tTrim.split(/\s+/).filter(Boolean);

  if (!typedWords.length) {
    return {
      hasData: false,
      typedTokens: [],
      passageTokens: [],
      stats: { totalTypedWords: 0, correctWords: 0, wrongWords: 0, missingWords: 0, extraWords: 0 }
    };
  }

  let steps: WordStep[] = [];
  try {
    steps = alignWords(passageWords, typedWords, false, pTrim);
  } catch {
    steps = [];
  }

  const typedTokens: TypedReviewToken[] = [];
  const passageStatusMap = new Map<number, { status: PassageWordStatus; typed?: string; errorLabel?: string }>();

  let correctWords = 0;
  let wrongWords = 0;
  let missingWords = 0;
  let extraWords = 0;

  // Track max passage index touched by candidate
  let maxPReached = -1;

  steps.forEach((st, idx) => {
    if (st.kind === 'match') {
      correctWords++;
      maxPReached = Math.max(maxPReached, st.p);
      typedTokens.push({
        id: `tt-${idx}-${st.t}`,
        kind: 'word',
        text: typedWords[st.t],
        expected: passageWords[st.p],
        status: 'correct'
      });
      passageStatusMap.set(st.p, { status: 'correct', typed: typedWords[st.t] });
      return;
    }

    if (st.kind === 'sub') {
      wrongWords++;
      maxPReached = Math.max(maxPReached, st.p);
      const typedW = typedWords[st.t];
      const expW = passageWords[st.p];
      const isCap = typedW.toLowerCase() === expW.toLowerCase();
      const errorLabel = isCap ? 'Capitalization slip' : 'Spelling / Word mistake';
      typedTokens.push({
        id: `tt-${idx}-${st.t}`,
        kind: 'word',
        text: typedW,
        expected: expW,
        status: 'wrong',
        errorLabel
      });
      passageStatusMap.set(st.p, { status: 'wrong', typed: typedW, errorLabel });
      return;
    }

    if (st.kind === 'ins') {
      extraWords++;
      typedTokens.push({
        id: `tt-${idx}-${st.t}`,
        kind: 'word',
        text: typedWords[st.t],
        status: 'extra',
        errorLabel: 'Extra word (not in passage)'
      });
      return;
    }

    if (st.kind === 'del') {
      missingWords++;
      maxPReached = Math.max(maxPReached, st.p);
      const expW = passageWords[st.p];
      typedTokens.push({
        id: `tt-del-${idx}-${st.p}`,
        kind: 'missing',
        text: expW,
        expected: expW,
        status: 'missing',
        errorLabel: 'Skipped from passage'
      });
      passageStatusMap.set(st.p, { status: 'missing', errorLabel: 'Skipped word' });
      return;
    }

    if (st.kind === 'split') {
      wrongWords++;
      maxPReached = Math.max(maxPReached, st.p);
      const expW = passageWords[st.p];
      const errorLabel = `Split word (expected "${expW}")`;
      typedTokens.push({
        id: `tt-${idx}-${st.t}`,
        kind: 'word',
        text: typedWords[st.t],
        expected: expW,
        status: 'wrong',
        errorLabel
      });
      if (st.t + 1 < typedWords.length) {
        typedTokens.push({
          id: `tt-${idx}-${st.t + 1}`,
          kind: 'word',
          text: typedWords[st.t + 1],
          expected: expW,
          status: 'wrong',
          errorLabel
        });
      }
      passageStatusMap.set(st.p, { status: 'wrong', typed: `${typedWords[st.t]} ${typedWords[st.t + 1] || ''}`.trim(), errorLabel });
      return;
    }

    if (st.kind === 'merge') {
      wrongWords++;
      maxPReached = Math.max(maxPReached, st.p + 1);
      const expW = `${passageWords[st.p]} ${passageWords[st.p + 1] || ''}`.trim();
      const errorLabel = `Merged words (expected "${expW}")`;
      typedTokens.push({
        id: `tt-${idx}-${st.t}`,
        kind: 'word',
        text: typedWords[st.t],
        expected: expW,
        status: 'wrong',
        errorLabel
      });
      passageStatusMap.set(st.p, { status: 'wrong', typed: typedWords[st.t], errorLabel });
      passageStatusMap.set(st.p + 1, { status: 'wrong', typed: typedWords[st.t], errorLabel });
      return;
    }

    if (st.kind === 'swap') {
      wrongWords += 2;
      maxPReached = Math.max(maxPReached, st.p + 1);
      const expW1 = passageWords[st.p];
      const expW2 = passageWords[st.p + 1] || '';
      typedTokens.push({
        id: `tt-${idx}-${st.t}`,
        kind: 'word',
        text: typedWords[st.t],
        expected: expW1,
        status: 'wrong',
        errorLabel: 'Words swapped (Transposition)'
      });
      if (st.t + 1 < typedWords.length) {
        typedTokens.push({
          id: `tt-${idx}-${st.t + 1}`,
          kind: 'word',
          text: typedWords[st.t + 1],
          expected: expW2,
          status: 'wrong',
          errorLabel: 'Words swapped (Transposition)'
        });
      }
      passageStatusMap.set(st.p, { status: 'wrong', typed: typedWords[st.t], errorLabel: 'Swapped word' });
      if (st.p + 1 < passageWords.length) {
        passageStatusMap.set(st.p + 1, { status: 'wrong', typed: typedWords[st.t + 1] || '', errorLabel: 'Swapped word' });
      }
      return;
    }
  });

  // Build full passage tokens
  const passageTokens: PassageReviewToken[] = passageWords.map((word, pIdx) => {
    const outcome = passageStatusMap.get(pIdx);
    if (outcome) {
      return {
        id: `pt-${pIdx}`,
        text: word,
        status: outcome.status,
        typed: outcome.typed,
        errorLabel: outcome.errorLabel
      };
    }
    // Words beyond candidate reach
    if (pIdx > maxPReached) {
      return {
        id: `pt-${pIdx}`,
        text: word,
        status: 'untyped',
        errorLabel: 'Not reached (Time ran out)'
      };
    }
    return {
      id: `pt-${pIdx}`,
      text: word,
      status: 'missing',
      errorLabel: 'Skipped word'
    };
  });

  return {
    hasData: typedTokens.length > 0,
    typedTokens,
    passageTokens,
    stats: {
      totalTypedWords: typedWords.length,
      correctWords,
      wrongWords,
      missingWords,
      extraWords
    }
  };
}
