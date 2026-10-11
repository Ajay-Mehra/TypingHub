/**
 * Shared types for the Complete Typing Course v2 (English + Hindi tracks).
 * See ./README.md for the design and the pass/star rules.
 */
import type { HindiLayout } from '../typing/hindiKeymaps';
import type { ExamEvaluation } from '../typing/examProfiles';

/** A course track. English is the original 30-level course; Hindi tracks sit beside it. */
export type CourseTrack = 'english' | 'hindi-remington' | 'hindi-inscript';

export const COURSE_TRACKS: CourseTrack[] = ['english', 'hindi-remington', 'hindi-inscript'];

/**
 * One short screen inside a lesson level (30–90 s of typing).
 *  - newkey:   large block letters, finger cue, keyboard hints on
 *  - drill:    key pairs / letter groups
 *  - words:    real words built from unlocked keys
 *  - sentence: a sentence or two
 *  - check:    the gate screen; hints follow `hint` (off from Unit 3)
 */
export type ScreenKind = 'newkey' | 'drill' | 'words' | 'sentence' | 'check';

/** How much on-screen keyboard / finger help a screen shows. */
export type HintLevel = 'full' | 'onError' | 'off';

export interface LessonScreen {
  kind: ScreenKind;
  /** Short heading shown above the text, e.g. "New keys: G and H". */
  title: string;
  /** Exactly what the learner types (single spaces, no trailing space). */
  text: string;
  /** Keys this screen introduces or stresses (shown in the finger cue). */
  keys?: string[];
  /** Keyboard help on this screen. Defaults: newkey/drill 'full', words/sentence level default, check 'off' from unit 3. */
  hint?: HintLevel;
  /** One character per box (TypingClub "block typing"); newkey screens only. */
  block?: boolean;
}

/** Engine-based exam-skill levels (English 24–29, Hindi exam levels). */
export interface EngineLevelConfig {
  /** Seconds on the clock. */
  timeLimit: number;
  /** Free or course passage category the engine fetches. */
  passageCategory: string;
  /** Exam rule profile key from src/typing/examProfiles.ts usage on exam pages (e.g. 'ssc-chsl'). */
  examProfile?: string;
  disableBackspace?: boolean;
  /** Short explanation shown before the attempt. */
  ruleNote?: string;
  // Added by the content task: the rest of the TypingEngine config, copied
  // from the matching exam page so the level page needs no exam table.
  /** TypingEngine config.testName (report heading). */
  testName?: string;
  /** TypingEngine config.qualificationCriteria: the exam's own cut-off (Hindi levels: the Hindi cut-off). Stars still use the level's pass/goal. Defaults to pass. */
  qualificationCriteria?: { minWpm: number; minAccuracy: number };
  /** TypingEngine config.evaluation, same shape as on the exam pages. */
  evaluation?: ExamEvaluation;
  /** TypingEngine config.defaultLanguage ('hindi' on the Hindi tracks; hindiLayout comes from the level's layout). */
  defaultLanguage?: 'english' | 'hindi';
  /**
   * Mock levels: one full engine config per target exam id (progress.targetExam:
   * ssc-chsl, ssc-cgl-dest, rrb-ntpc, mp-cpct, court). The level page uses
   * byExam[targetExam] when present, else the fields above (the default).
   */
  byExam?: Record<string, Omit<EngineLevelConfig, 'byExam'> & { label: string }>;
}

export type LevelMode = 'lesson' | 'engine' | 'final';

export interface CourseLevelV2 {
  /** 1-based position inside its track. English keeps 1–30 (URLs and progress unchanged). */
  id: number;
  track: CourseTrack;
  unit: number;
  unitTitle: string;
  title: string;
  subtitle: string;
  /** Keys introduced in this level (empty for review/exam levels). */
  newKeys: string[];
  /**
   * Every key a lesson text may use ('all' from the fluency unit on). English:
   * the literal characters (capitals once Shift is taught); Hindi: the US key
   * characters of the layout ('A' = Shift+A). The space bar is 'space'.
   */
  allowedKeys: string[] | 'all';
  mode: LevelMode;
  /** Lesson levels: 3–6 screens; the last one is the 'check'. */
  screens?: LessonScreen[];
  engine?: EngineLevelConfig;
  /** One star: what clears the level (first-try accuracy and net WPM on the check screen). */
  pass: { minWpm: number; minAccuracy: number };
  /** Three stars: the goal. Two stars = goal accuracy only. */
  goal: { wpm: number; accuracy: number };
  /** 2–4 technique tips (finger, posture, rule). */
  tips: string[];
  /** Hindi tracks: which keyboard emulation to use. */
  layout?: HindiLayout;
  /** Rough minutes for the whole level, shown on the level card. */
  minutes: number;
}

/** Per-key counts for one attempt or accumulated over time. Key ids are described in fingers.ts. */
export interface KeyStat {
  /** Times the key was expected. */
  hits: number;
  /** Times the first keystroke for it was wrong. */
  errors: number;
  /** Sum of milliseconds spent before pressing it (from the previous keystroke), capped per key at 2 s. */
  totalMs: number;
}

export type KeyStats = Record<string, KeyStat>;

/** What a lesson screen or engine attempt reports back. */
export interface ScreenResult {
  netWpm: number;
  grossWpm: number;
  /** Final accuracy of the typed text (after corrections). */
  accuracy: number;
  /** Share of characters right on the first keystroke (corrections still count as errors). */
  firstTryAccuracy: number;
  durationMs: number;
  keyStats: KeyStats;
  /** Aligner error classes when available (extra, missing, wrong, case, punctuation, space...). */
  errorKinds?: Record<string, number>;
}

export interface LevelResult {
  track: CourseTrack;
  levelId: number;
  stars: 0 | 1 | 2 | 3;
  passed: boolean;
  netWpm: number;
  accuracy: number;
  firstTryAccuracy: number;
  durationMs: number;
  keyStats: KeyStats;
  errorKinds?: Record<string, number>;
  /** Epoch ms. */
  at: number;
}
