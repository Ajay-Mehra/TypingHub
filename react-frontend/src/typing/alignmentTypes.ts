/** SSC typing alignment — shared types */

export type SscErrorType =
  | 'correct'
  | 'missing_char'
  | 'extra_char'
  | 'wrong_char'
  | 'missing_word'
  | 'extra_word'
  | 'wrong_word'
  | 'missing_space'
  | 'extra_space'
  | 'punctuation_error'
  | 'capitalization_error'
  | 'transposition';

export type PassageHighlight = 'none' | 'correct' | 'error';

export interface AlignmentOp {
  type: SscErrorType;
  passageIndex: number | null;
  typedIndex: number | null;
  expected: string;
  typed: string;
  /** Full = 1, Half = 0.5 for SSC penalty weight */
  weight: number;
}

export interface ErrorBreakdown {
  missingChars: number;
  extraChars: number;
  wrongChars: number;
  missingWords: number;
  extraWords: number;
  wrongWords: number;
  missingSpaces: number;
  extraSpaces: number;
  punctuationErrors: number;
  capitalizationErrors: number;
  fullMistakes: number;
  halfMistakes: number;
  totalWeightedErrors: number;
}

export interface AlignmentResult {
  ops: AlignmentOp[];
  passageHighlights: PassageHighlight[];
  correctChars: number;
  totalTypedChars: number;
  correctWords: number;
  incorrectWords: number;
  totalTypedWords: number;
  breakdown: ErrorBreakdown;
  /** The attempt reached the passage's last word (finished the passage). */
  reachedEnd?: boolean;
}

export interface ForensicErrorEntry {
  position: number;
  expected: string;
  typed: string;
  errorType: string;
}

export interface ForensicReport {
  summary: {
    grossWpm: number;
    netWpm: number;
    characterAccuracy: number;
    wordAccuracy: number;
    totalMistakes: number;
    fullMistakes: number;
    halfMistakes: number;
    backspaces: number;
    durationSeconds: number;
    isQualified: boolean;
    /** Minimum attempt length for this test, so the report can explain a fail */
    minDurationSeconds: number;
    totalTypedChars: number;
    correctChars: number;
    totalTypedWords: number;
    correctWords: number;
    incorrectWords: number;
  };
  errorBreakdown: ErrorBreakdown;
  errorLog: ForensicErrorEntry[];
  /** The exam's own verdict rows and sentences (see examProfiles.ts). */
  evaluation?: {
    isQualified: boolean;
    criteria: Array<{ label: string; achieved: string; required: string; met: boolean }>;
    detail: string;
    formulaNote: string;
  };
}

export interface SscTypingStats {
  grossSpeed: number;
  netSpeed: number;
  accuracy: number;
  wordAccuracy: number;
  mistakes: number;
  fullMistakes: number;
  halfMistakes: number;
  timeTaken: number;
  minDurationSeconds: number;
  backspaces: number;
  totalWords: number;
  correctWords: number;
  incorrectWords: number;
  correctChars: number;
  totalChars: number;
  mistakeRate: number;
  isQualified: boolean;
  idleTime: number;
  breakdown: ErrorBreakdown;
}
