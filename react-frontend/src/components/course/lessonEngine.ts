/**
 * The pure model behind a lesson screen (no React): what the learner must
 * press, what each key press does, and the screen's result.
 *
 * Two input modes share one model:
 *  - 'chars': one unit per character of the text (English, and Hindi typed on
 *    a phone's own Hindi keyboard).
 *  - 'keys': one unit per US key press (Hindi Remington / Kruti Dev / Inscript
 *    emulation). The text shown is Devanagari; the learner's keys go through
 *    typing/hindiKeymaps.ts exactly as in the typing engine, and a key counts
 *    as right when it is the expected key or gives the same Devanagari.
 *
 * Every key press consumes one unit, right or wrong (the cursor moves on, as
 * in TypingClub); Backspace undoes the last unit. First-try accuracy keeps the
 * first key pressed for each unit, so a fixed mistake still counts.
 */
import { applyHindiKey, HindiKeyState, HindiLayout } from '../../typing/hindiKeymaps';
import { collectKeyStats } from '../../course/keyStats';
import { keyIdForChar } from '../../course/fingers';
import type { KeyStats, ScreenResult } from '../../course/types';
import type { HindiStroke } from './courseContent';

export type InputMode = 'chars' | 'keys';

export interface PlanGroup {
  /** Text shown for this group (a character, or a Devanagari akshara). */
  text: string;
  /** Units [from, to) that type it. */
  from: number;
  to: number;
  /** US keys that type it (keys mode), for the key-path hint. */
  keys?: string[];
}

export interface LessonPlan {
  mode: InputMode;
  layout?: HindiLayout;
  /** What is shown: the groups' texts joined. */
  text: string;
  /** Expected input per unit: a character (chars) or a US key (keys). */
  units: string[];
  /** Unit index → group index. */
  unitGroup: number[];
  groups: PlanGroup[];
}

export function planChars(text: string): LessonPlan {
  const chars = Array.from(text);
  return {
    mode: 'chars',
    text: chars.join(''),
    units: chars,
    unitGroup: chars.map((_, i) => i),
    groups: chars.map((ch, i) => ({ text: ch, from: i, to: i + 1 })),
  };
}

export function planKeys(strokes: HindiStroke[], layout: HindiLayout): LessonPlan {
  const units: string[] = [];
  const unitGroup: number[] = [];
  const groups: PlanGroup[] = [];
  strokes.forEach((s, gi) => {
    const keys = s.keys.length ? s.keys : [s.char];
    const from = units.length;
    for (const k of keys) {
      units.push(k);
      unitGroup.push(gi);
    }
    groups.push({ text: s.char, from, to: units.length, keys });
  });
  return { mode: 'keys', layout, text: groups.map((g) => g.text).join(''), units, unitGroup, groups };
}

export interface UnitEntry {
  /** What was pressed (the US key or the character). */
  typed: string;
  ok: boolean;
}

export interface RunState {
  /** One entry per consumed unit; its length is the cursor. */
  entries: UnitEntry[];
  /** Keys mode: the emulator state before each consumed unit (for Backspace). */
  emuBefore: HindiKeyState[];
  /** Keys mode: the Devanagari typed so far. */
  emu: HindiKeyState;
  /** First key per unit: right (true), wrong (false), not reached (null). */
  firstTry: Array<boolean | null>;
  /** Milliseconds before the first key for each unit. */
  firstMs: number[];
  /** Kind of each first-try error, for the coach. */
  errorKind: Array<string | null>;
  startedAt: number | null;
  lastAt: number | null;
  endedAt: number | null;
  keystrokes: number;
  backspaces: number;
  /** The last key press was wrong (drives "hints on error"). */
  lastWrong: boolean;
}

const EMPTY_EMU: HindiKeyState = { text: '', caret: 0, pendingI: false };

export function initRun(plan: LessonPlan): RunState {
  return {
    entries: [],
    emuBefore: [],
    emu: EMPTY_EMU,
    firstTry: plan.units.map(() => null),
    firstMs: plan.units.map(() => 0),
    errorKind: plan.units.map(() => null),
    startedAt: null,
    lastAt: null,
    endedAt: null,
    keystrokes: 0,
    backspaces: 0,
    lastWrong: false,
  };
}

/** One US key through the layout; keys the layout does not map type themselves. */
export function emulateKey(layout: HindiLayout | undefined, state: HindiKeyState, us: string): HindiKeyState {
  const next = layout ? applyHindiKey(layout, state, '', false, us) : null;
  if (next) return next;
  const text = state.text.slice(0, state.caret) + us + state.text.slice(state.caret);
  return { text, caret: state.caret + us.length, pendingI: false };
}

const PUNCT = /[.,;:'"!?()\-/&%$@#*।]/;

function classify(expected: string, typed: string): string {
  if (expected === ' ' || typed === ' ') return 'space';
  if (expected.toLowerCase() === typed.toLowerCase()) return 'case';
  if (PUNCT.test(expected)) return 'punctuation';
  return 'wrong';
}

export const isDone = (plan: LessonPlan, s: RunState) => s.entries.length >= plan.units.length;

/** A key press: `input` is the character typed (chars) or the US key (keys). */
export function pressKey(plan: LessonPlan, s: RunState, input: string, now: number): RunState {
  const pos = s.entries.length;
  if (pos >= plan.units.length || !input) return s;
  const expected = plan.units[pos];
  let ok = input === expected;
  let emu = s.emu;
  if (plan.mode === 'keys') {
    emu = emulateKey(plan.layout, s.emu, input);
    if (!ok) {
      // A different key that gives the same Devanagari is right too.
      const want = emulateKey(plan.layout, s.emu, expected);
      ok = want.text === emu.text && want.pendingI === emu.pendingI;
    }
  }
  const firstTry = s.firstTry.slice();
  const firstMs = s.firstMs.slice();
  const errorKind = s.errorKind.slice();
  if (firstTry[pos] === null) {
    firstTry[pos] = ok;
    firstMs[pos] = s.lastAt === null ? 0 : now - s.lastAt;
    if (!ok) errorKind[pos] = plan.mode === 'keys' ? 'wrong' : classify(expected, input);
  }
  const entries = [...s.entries, { typed: input, ok }];
  const startedAt = s.startedAt ?? now;
  return {
    ...s,
    entries,
    emuBefore: plan.mode === 'keys' ? [...s.emuBefore, s.emu] : s.emuBefore,
    emu,
    firstTry,
    firstMs,
    errorKind,
    startedAt,
    lastAt: now,
    endedAt: entries.length >= plan.units.length ? now : null,
    keystrokes: s.keystrokes + 1,
    lastWrong: !ok,
  };
}

export function pressBackspace(plan: LessonPlan, s: RunState, now: number): RunState {
  if (!s.entries.length || isDone(plan, s)) return s;
  const entries = s.entries.slice(0, -1);
  const emuBefore = s.emuBefore.slice(0, -1);
  return {
    ...s,
    entries,
    emuBefore,
    emu: plan.mode === 'keys' ? s.emuBefore[s.emuBefore.length - 1] || EMPTY_EMU : s.emu,
    lastAt: now,
    backspaces: s.backspaces + 1,
    lastWrong: false,
  };
}

/** Status of each group for display. */
export type GroupStatus = 'pending' | 'current' | 'ok' | 'fixed' | 'wrong';

export function groupStatuses(plan: LessonPlan, s: RunState): GroupStatus[] {
  const pos = s.entries.length;
  return plan.groups.map((g) => {
    if (g.to <= pos) {
      let wrong = false;
      let fixed = false;
      for (let u = g.from; u < g.to; u += 1) {
        if (!s.entries[u].ok) wrong = true;
        if (s.firstTry[u] === false) fixed = true;
      }
      return wrong ? 'wrong' : fixed ? 'fixed' : 'ok';
    }
    if (g.from <= pos && pos < g.to) return 'current';
    return 'pending';
  });
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** The key id a unit trains (US key; null for keys the course does not track). */
export const unitKeyId = (unit: string): string | null => keyIdForChar(unit);

/** Result of a finished (or abandoned) screen. */
export function resultOf(plan: LessonPlan, s: RunState, now: number = Date.now()): ScreenResult {
  const typed = s.entries.length;
  const start = s.startedAt ?? now;
  const end = s.endedAt ?? s.lastAt ?? now;
  const durationMs = Math.max(0, end - start);
  // A screen of a few keys typed in a blink must not read as 300 WPM.
  const minutes = Math.max(durationMs, 1000) / 60000;
  const correctNow = s.entries.filter((e) => e.ok).length;
  const wrongNow = typed - correctNow;
  const grossWpm = typed / 5 / minutes;
  const netWpm = Math.max(0, grossWpm - wrongNow / minutes);
  const reached = s.firstTry.filter((v) => v !== null);
  const firstRight = reached.filter((v) => v === true).length;
  const total = plan.units.length || 1;

  // The first unit has no "time since the previous key"; give it the screen's mean.
  const timed = s.firstMs.slice(1, Math.max(1, reached.length));
  const meanMs = timed.length ? timed.reduce((a, b) => a + b, 0) / timed.length : 0;
  const strokes: Array<{ expected: string; correct: boolean; ms: number }> = [];
  plan.units.forEach((unit, i) => {
    if (s.firstTry[i] === null) return;
    strokes.push({ expected: unit, correct: s.firstTry[i] === true, ms: i === 0 ? meanMs : s.firstMs[i] });
  });
  const keyStats: KeyStats = collectKeyStats(strokes, unitKeyId);
  const errorKinds: Record<string, number> = {};
  for (const k of s.errorKind) if (k) errorKinds[k] = (errorKinds[k] || 0) + 1;

  return {
    netWpm: round1(netWpm),
    grossWpm: round1(grossWpm),
    accuracy: typed ? Math.round((correctNow / typed) * 1000) / 10 : 0,
    firstTryAccuracy: Math.round((firstRight / total) * 1000) / 10,
    durationMs,
    keyStats,
    errorKinds,
  };
}

/** Live numbers while typing (cheap enough for every key press). */
export function liveStats(plan: LessonPlan, s: RunState, now: number) {
  const reached = s.firstTry.filter((v) => v !== null).length;
  const right = s.firstTry.filter((v) => v === true).length;
  const elapsedMs = s.startedAt === null ? 0 : (s.endedAt ?? now) - s.startedAt;
  const minutes = Math.max(elapsedMs, 1000) / 60000;
  const correctNow = s.entries.filter((e) => e.ok).length;
  return {
    elapsedMs,
    wpm: s.startedAt === null ? 0 : Math.round(correctNow / 5 / minutes),
    firstTry: reached ? Math.round((right / reached) * 100) : 100,
    progress: plan.units.length ? s.entries.length / plan.units.length : 0,
  };
}

/** Keys with first-try errors on this screen, most missed first (up to n). */
export function missedKeys(stats: KeyStats, n = 3): string[] {
  return Object.entries(stats)
    .filter(([id, st]) => st.errors > 0 && id !== 'space')
    .sort((a, b) => b[1].errors - a[1].errors || b[1].totalMs / b[1].hits - a[1].totalMs / a[1].hits)
    .slice(0, n)
    .map(([id]) => id);
}

export { round1 };
