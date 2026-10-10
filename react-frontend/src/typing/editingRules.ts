/**
 * Editing rules some exam consoles apply on top of plain Backspace on/off.
 *
 * - Backspace within the current word only (Rajasthan High Court 2026): the
 *   words already closed by a space cannot be changed, and the space that
 *   closed them cannot be deleted.
 * - Input capped at the passage's word count (SSC CGL 2019 DEST notice): once
 *   every passage word is typed, no further word can be started.
 *
 * Pure functions, so useTypingTest can apply them to every input path (a key,
 * the Hindi key emulation, a phone keyboard's commit) and tests can cover them.
 */

/** Where Backspace may act. 'all' is the default: anywhere in the typed text. */
export type BackspaceScope = 'all' | 'word';

/** The typed text up to and including the last space: the closed words. */
export const closedWordsPrefix = (typed: string): string => typed.slice(0, typed.lastIndexOf(' ') + 1);

/**
 * A change keeps every closed word (and the space after it) as it was.
 * Typing or deleting inside the word still being typed is allowed.
 */
export const keepsClosedWords = (prev: string, next: string): boolean => next.startsWith(closedWordsPrefix(prev));

/** Words in a typed text, however many spaces separate them. */
export const countTypedWords = (typed: string): number => typed.split(' ').filter(Boolean).length;

/** The change would start a word beyond the passage's last word. */
export const exceedsWordCap = (prev: string, next: string, passageWords: number): boolean =>
  passageWords > 0 && countTypedWords(next) > passageWords && countTypedWords(next) > countTypedWords(prev);
