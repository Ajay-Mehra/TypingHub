/**
 * Dynamic weak-key drill without AI (research idea #6, keybr / TypingClub
 * "Dynamic Practice"): real words that use only the keys the learner has
 * unlocked, with at least half of them containing one of the focus keys.
 *
 * Deterministic: the same options and seed give the same text, so a drill can
 * be retried and tested. Focus keys are key ids from fingers.ts (US key,
 * lowercase, 'space'). Hindi words are judged by the US keys that type them, which the
 * caller supplies through `keysOf` (src/course/hindiStrokes.ts strokesForText).
 */
import { keyIdForChar } from './fingers';
import type { CourseTrack } from './types';

export interface DrillOptions {
  track: CourseTrack;
  /** Keys to stress (weakest first). Empty: an even review of allowed keys. */
  focusKeys: string[];
  /**
   * What the drill may contain, or 'all': the level JSON's allowedKeys, i.e.
   * literal characters for English ('A' only once capitals are taught) and US
   * key characters for Hindi ('A' = Shift+A). Space is always allowed.
   */
  allowedKeys: string[] | 'all';
  /** Candidate words (wordlists/english.ts or wordlists/hindi.ts). */
  words: string[];
  seed: number | string;
  /** Number of words in the drill. */
  length: number;
  /**
   * The US keys that type a word. Defaults to the word's own characters, which
   * is right for English; Hindi passes strokesForText(word, layout) keys.
   */
  keysOf?: (word: string) => string[];
}

/** At least this share of the drill's words contain a focus key. */
export const FOCUS_SHARE = 0.6;

const hashSeed = (seed: number | string): number => {
  const str = String(seed);
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/** mulberry32: small, fast, deterministic. */
const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const toIds = (keys: string[]): string[] =>
  keys.map((k) => (k === 'space' ? 'space' : keyIdForChar(k))).filter((k): k is string => !!k);

/**
 * Builds the drill text. Returns '' when no word fits the allowed keys (the
 * caller then keeps the level's own text or asks the learner to unlock more).
 */
export function buildDrill(opts: DrillOptions): string {
  const length = Math.max(1, Math.min(200, Math.floor(opts.length) || 1));
  const keysOf = opts.keysOf || ((w: string) => Array.from(w));
  const allowed = opts.allowedKeys === 'all' ? null : new Set([...opts.allowedKeys.map((k) => (k === 'space' ? ' ' : k)), ' ']);
  const focus = new Set(toIds(opts.focusKeys));

  const seen = new Set<string>();
  const fits: Array<{ word: string; hasFocus: boolean }> = [];
  for (const raw of opts.words) {
    const word = (raw || '').trim();
    if (!word || /\s/.test(word) || seen.has(word)) continue;
    seen.add(word);
    const units = keysOf(word);
    if (!units.length || units.some((u) => !keyIdForChar(u))) continue; // a character no tracked key types
    if (allowed && units.some((u) => !allowed.has(u))) continue;
    fits.push({ word, hasFocus: units.some((u) => focus.has(keyIdForChar(u) as string)) });
  }
  if (!fits.length) return '';

  const random = rng(hashSeed(`${opts.track}|${opts.seed}`));
  const pick = <T,>(list: T[]): T => list[Math.floor(random() * list.length)];
  const focusWords = fits.filter((f) => f.hasFocus).map((f) => f.word);
  const otherWords = fits.filter((f) => !f.hasFocus).map((f) => f.word);

  const nFocus = focusWords.length ? (otherWords.length ? Math.ceil(length * FOCUS_SHARE) : length) : 0;
  const slots: boolean[] = Array.from({ length }, (_, i) => i < nFocus);
  // Shuffle which slots carry focus words (Fisher–Yates).
  for (let i = slots.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }

  const out: string[] = [];
  for (const wantFocus of slots) {
    const list = wantFocus ? focusWords : otherWords.length ? otherWords : focusWords;
    let word = pick(list);
    // Avoid the same word twice in a row when there is a choice.
    for (let tries = 0; tries < 4 && list.length > 1 && word === out[out.length - 1]; tries += 1) word = pick(list);
    out.push(word);
  }
  return out.join(' ');
}

/** Share of the drill's words that contain a focus key (used by tests and the page). */
export function focusShare(text: string, focusKeys: string[], keysOf?: (word: string) => string[]): number {
  const words = text.split(' ').filter(Boolean);
  if (!words.length) return 0;
  const focus = new Set(toIds(focusKeys));
  const of = keysOf || ((w: string) => Array.from(w));
  const hits = words.filter((w) => of(w).some((k) => focus.has(keyIdForChar(k) || ''))).length;
  return hits / words.length;
}
