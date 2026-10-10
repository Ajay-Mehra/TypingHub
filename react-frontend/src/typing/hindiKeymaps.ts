/**
 * Hindi keyboard emulation for the typing engine.
 *
 * The site types Devanagari itself from the physical key (KeyboardEvent.code),
 * so a candidate practises the exam layout without installing anything and
 * with the computer's keyboard left on English.
 *
 * - Remington (GAIL): the Unicode typewriter layout. Key table and contextual
 *   rules follow SIL's "Remington GAIL (SIL)" Keyman keyboard v1.1.1
 *   (© SIL Global, MIT licence,
 *   github.com/keymanapp/keyboards/tree/master/release/r/remington_gail),
 *   but in typewriter order: ि is typed BEFORE its consonant and the reph
 *   (Shift+Z) AFTER its syllable, as on a Remington machine and in Kruti Dev.
 * - Kruti Dev 010 / DevLys 010: GAIL's keys for nearly every letter and matra,
 *   with the Kruti Dev keys where the two differ (danda Shift+A, ृ `, त्र =,
 *   nukta +, halant ~, ऋ _ and some signs). Kruti Dev is a font, so its keys
 *   are the font's glyph codes; they were checked against Kruti Dev → Unicode
 *   converter tables and published Kruti Dev key charts. Same typewriter order.
 * - Inscript: the Government of India standard; fully phonetic order.
 * - 'system': no emulation; the phone or the operating system's own Hindi
 *   keyboard supplies the text.
 *
 * Output is Unicode (Mangal-compatible) in every layout.
 */

export type HindiLayout = 'remington' | 'krutidev' | 'inscript' | 'system';

export interface HindiKeyState {
  text: string;
  /** Caret position (UTF-16 index) where the key is applied. */
  caret: number;
  /** A typewriter-order ि is waiting for the rest of its consonant cluster. */
  pendingI: boolean;
}

/** US-QWERTY character produced by each physical key: [normal, shift]. */
const CODE_TO_US: Record<string, [string, string]> = {
  Backquote: ['`', '~'], Digit1: ['1', '!'], Digit2: ['2', '@'], Digit3: ['3', '#'],
  Digit4: ['4', '$'], Digit5: ['5', '%'], Digit6: ['6', '^'], Digit7: ['7', '&'],
  Digit8: ['8', '*'], Digit9: ['9', '('], Digit0: ['0', ')'], Minus: ['-', '_'],
  Equal: ['=', '+'], BracketLeft: ['[', '{'], BracketRight: [']', '}'],
  Backslash: ['\\', '|'], Semicolon: [';', ':'], Quote: ["'", '"'],
  Comma: [',', '<'], Period: ['.', '>'], Slash: ['/', '?'], Space: [' ', ' '],
  IntlBackslash: ['\\', '|'],
};
'abcdefghijklmnopqrstuvwxyz'.split('').forEach((c) => {
  CODE_TO_US[`Key${c.toUpperCase()}`] = [c, c.toUpperCase()];
});
for (let d = 0; d <= 9; d++) CODE_TO_US[`Numpad${d}`] = [String(d), String(d)];

/** The US character for a key event, or null for keys the layouts do not map. */
export const usCharForCode = (code: string, shift: boolean): string | null => {
  const pair = CODE_TO_US[code];
  return pair ? pair[shift ? 1 : 0] : null;
};

const HALANT = '्';
const I_MATRA = 'ि'; // ि
const REPH = 'र्'; // र्
const RAKAR = '्र'; // ्र
const NUKTA = '़';

// ── Remington (GAIL) ─────────────────────────────────────────────────────────
const REMINGTON: Record<string, string> = {
  // Consonants and independent vowels
  v: 'अ', b: 'इ', m: 'उ', ')': 'ऋ', ',': 'ए',
  d: 'क', x: 'ग', p: 'च', N: 'छ', t: 'ज', '>': 'झ', V: 'ट', B: 'ठ', M: 'ड',
  '<': 'ढ', r: 'त', n: 'द', u: 'न', i: 'प', Q: 'फ', c: 'ब', e: 'म', ';': 'य',
  j: 'र', y: 'ल', G: 'ळ', o: 'व', l: 'स', g: 'ह',
  // Half letters (consonant + halant in one key)
  D: 'क्', '[': 'ख्', X: 'ग्', '?': 'घ्', P: 'च्', T: 'ज्', '.': 'ण्', R: 'त्',
  F: 'थ्', '/': 'ध्', U: 'न्', I: 'प्', C: 'ब्', H: 'भ्', E: 'म्', Y: 'ल्',
  O: 'व्', "'": 'श्', '"': 'ष्', L: 'स्', '{': 'क्ष्',
  // Conjunct keys
  '(': 'त्र', '*': 'द्ध', '~': 'द्य', J: 'श्र', K: 'ज्ञ', '}': 'द्व', ':': 'रू',
  // Matras and signs
  a: 'ं', '`': NUKTA, A: 'ा', k: 'ा', f: I_MATRA, h: 'ी', q: 'ु', w: 'ू',
  '=': 'ृ', W: 'ॅ', s: 'े', S: 'ै', '+': HALANT, '#': 'ः', z: RAKAR, Z: REPH,
  // Punctuation
  '!': '।', '&': '’', '^': '‘', '\\': '(', '|': ')', $: '*', ']': ',',
  '%': '-', _: '.', '@': '/', '-': ';',
  '0': '0', '1': '1', '2': '2', '3': '3', '4': '4',
  '5': '5', '6': '6', '7': '7', '8': '8', '9': '9', ' ': ' ',
};

// ── Kruti Dev 010 / DevLys 010 ───────────────────────────────────────────────
// GAIL's table with the keys where the Kruti Dev font puts a different glyph.
// ( and ) are Alt codes in Kruti Dev (¼ ½), so they have no key here.
const KRUTIDEV: Record<string, string> = {
  ...REMINGTON,
  A: '।', '`': 'ृ', '~': HALANT, '=': 'त्र', '+': NUKTA, '|': 'द्य', ')': 'द्ध',
  _: 'ऋ', '%': 'ः', '#': 'रु', '-': '.', '&': '-', '*': '’', '(': ';',
  '\\': '?', '!': '!', $: '+',
};

/**
 * The Kruti Dev 010 key table (US character → Unicode). A Kruti Dev document
 * stores these same characters, so krutidevConvert.ts builds its glyph table
 * on it. f (ि) and Z (reph) are in typewriter order here.
 */
export const KRUTIDEV_KEYS: Readonly<Record<string, string>> = KRUTIDEV;

// ── Inscript ─────────────────────────────────────────────────────────────────
const INSCRIPT: Record<string, string> = {
  '`': 'ॊ', '-': '-', '=': 'ृ', q: 'ौ', w: 'ै', e: 'ा', r: 'ी', t: 'ू', y: 'ब',
  u: 'ह', i: 'ग', o: 'द', p: 'ज', '[': 'ड', ']': NUKTA, '\\': 'ॉ', a: 'ो',
  s: 'े', d: HALANT, f: I_MATRA, g: 'ु', h: 'प', j: 'र', k: 'क', l: 'त', ';': 'च',
  "'": 'ट', z: 'ॆ', x: 'ं', c: 'म', v: 'न', b: 'व', n: 'ल', m: 'स', ',': ',',
  '.': '.', '/': 'य',
  '~': 'ऒ', '!': 'ऍ', '@': 'ॅ', '#': RAKAR, $: REPH, '%': 'ज्ञ', '^': 'त्र',
  '&': 'क्ष', '*': 'श्र', '(': '(', ')': ')', _: 'ः', '+': 'ऋ', Q: 'औ', W: 'ऐ',
  E: 'आ', R: 'ई', T: 'ऊ', Y: 'भ', U: 'ङ', I: 'घ', O: 'ध', P: 'झ', '{': 'ढ',
  '}': 'ञ', '|': 'ऑ', A: 'ओ', S: 'ए', D: 'अ', F: 'इ', G: 'उ', H: 'फ', J: 'ऱ',
  K: 'ख', L: 'थ', ':': 'छ', '"': 'ठ', Z: 'ऎ', X: 'ँ', C: 'ण', V: 'ऩ', B: 'ऴ',
  N: 'ळ', M: 'श', '<': 'ष', '>': '।', '?': 'य़',
  '0': '0', '1': '1', '2': '2', '3': '3', '4': '4',
  '5': '5', '6': '6', '7': '7', '8': '8', '9': '9', ' ': ' ',
};

const isConsonant = (ch: string | undefined) =>
  !!ch && ((ch >= 'क' && ch <= 'ह') || (ch >= 'क़' && ch <= 'य़'));

/** Dependent signs that sit after a consonant cluster (matras, ं, ँ, ः, nukta). */
const isTrailingSign = (ch: string | undefined) =>
  !!ch && ch !== HALANT && (
    (ch >= 'ऀ' && ch <= 'ः') ||
    (ch >= 'ऺ' && ch <= 'ॏ') ||
    (ch >= 'ॕ' && ch <= 'ॗ') ||
    ch === 'ॢ' || ch === 'ॣ'
  );

/** Output made only of consonants joined by halants (a full or half letter). */
const isConsonantOutput = (out: string) =>
  out.length > 0 && isConsonant(out[0]) &&
  out.split('').every((ch) => isConsonant(ch) || ch === HALANT || ch === NUKTA);

/** Start of the consonant cluster that ends just before `end`, skipping trailing signs. */
const clusterStart = (text: string, end: number): number => {
  let j = end;
  while (j > 0 && isTrailingSign(text[j - 1])) j--;
  if (!isConsonant(text[j - 1])) return -1;
  j--;
  // Extend left over "consonant (+nukta) + halant" links.
  while (j >= 2 && text[j - 1] === HALANT) {
    let k = j - 2;
    if (text[k] === NUKTA && k > 0) k--;
    if (!isConsonant(text[k])) break;
    j = k;
  }
  return j;
};

const splice = (state: HindiKeyState, start: number, deleteCount: number, insert: string, pendingI: boolean): HindiKeyState => {
  const text = state.text.slice(0, start) + insert + state.text.slice(start + deleteCount);
  const caret = state.caret + insert.length - deleteCount;
  return { text, caret, pendingI };
};

/** Replace the `n` characters before the caret with `insert`. */
const replaceBefore = (state: HindiKeyState, n: number, insert: string, pendingI = false) =>
  splice(state, state.caret - n, n, insert, pendingI);

const insertAt = (state: HindiKeyState, out: string, pendingI = false) =>
  splice(state, state.caret, 0, out, pendingI);

/** Remington GAIL and Kruti Dev: the same typewriter rules on their own key tables. */
const applyTypewriter = (table: Record<string, string>, state: HindiKeyState, us: string): HindiKeyState | null => {
  const out = table[us];
  if (out === undefined) return null;
  const { text, caret, pendingI } = state;
  const prev = text[caret - 1];
  const prev2 = text[caret - 2];

  // ा after a half letter completes it (ख् + ा = ख); अ + ा = आ.
  if (out === 'ा') {
    if (prev === HALANT) return replaceBefore(state, 1, '');
    if (prev === I_MATRA && prev2 === HALANT) {
      // Typewriter ि waiting behind a half letter: स्थ्ि + ा = स्थि
      return replaceBefore(state, 2, I_MATRA);
    }
    if (prev === 'अ') return replaceBefore(state, 1, 'आ');
    return insertAt(state, out);
  }

  if (out === 'े') {
    if (prev === 'ा') return replaceBefore(state, 1, 'ो');
    if (prev === 'आ') return replaceBefore(state, 1, 'ओ');
    if (prev === 'ए') return replaceBefore(state, 1, 'ऐ');
    return insertAt(state, out);
  }
  if (out === 'ै') {
    if (prev === 'ा') return replaceBefore(state, 1, 'ौ');
    if (prev === 'आ') return replaceBefore(state, 1, 'औ');
    return insertAt(state, out);
  }
  if (out === 'ॅ') {
    if (prev === 'ा') return replaceBefore(state, 1, 'ॉ');
    if (prev === 'आ') return replaceBefore(state, 1, 'ऑ');
    if (prev === 'ए') return replaceBefore(state, 1, 'ऍ');
    if (prev === 'ं') return replaceBefore(state, 1, 'ँ');
    return insertAt(state, out);
  }
  if (out === 'ं') {
    if (prev === 'ॅ') return replaceBefore(state, 1, 'ँ');
    if (prev === 'ॉ') return replaceBefore(state, 1, 'ाँ');
    // ए/आ + ॅ became ऍ/ऑ; the ं that follows completes the chandrabindu.
    if (prev === 'ऍ') return replaceBefore(state, 1, 'एँ');
    if (prev === 'ऑ') return replaceBefore(state, 1, 'आँ');
    return insertAt(state, out);
  }
  if (out === 'ु' && prev === 'उ') return replaceBefore(state, 1, 'ऊ');
  if (out === 'ृ' && prev === 'ृ') return replaceBefore(state, 1, 'ॄ');
  if (out === '।' && prev === '।') return replaceBefore(state, 1, '॥');

  // Reph, typed after its syllable: काय + Z = कार्य. इ + Z = ई.
  if (out === REPH) {
    if (prev === 'इ') return replaceBefore(state, 1, 'ई');
    const start = clusterStart(text, caret);
    if (start < 0) return insertAt(state, out);
    return { text: text.slice(0, start) + REPH + text.slice(start), caret: caret + 2, pendingI: false };
  }

  // Rakar, nukta and halant belong to the consonant, so they go in front of a
  // ि already placed after it: पि + z = प्रि, हि + halant = ह्ि. A halant
  // joins the next consonant to the cluster, so ि keeps waiting: चिह्ि + न = चिह्नि.
  if ((out === RAKAR || out === NUKTA || out === HALANT) && prev === I_MATRA) {
    if (isConsonant(prev2) || (prev2 === NUKTA && out !== NUKTA)) {
      return { text: text.slice(0, caret - 1) + out + text.slice(caret - 1), caret: caret + out.length, pendingI: out === HALANT };
    }
    // A nukta typed after a half letter goes before its halant: ज्ि + ़ = ज़्ि.
    if (out === NUKTA && prev2 === HALANT && isConsonant(text[caret - 3])) {
      return { text: text.slice(0, caret - 2) + out + text.slice(caret - 2), caret: caret + 1, pendingI: true };
    }
  }
  // The same without a ि, so the text stays in Unicode order: ज् + ़ = ज़्.
  if (out === NUKTA && prev === HALANT && isConsonant(prev2)) {
    return { text: text.slice(0, caret - 1) + out + text.slice(caret - 1), caret: caret + 1, pendingI: false };
  }

  // ि is typed before its consonant: keep it visible and slot the consonant
  // cluster in front of it as the following keys arrive.
  if (out === I_MATRA) return insertAt(state, out, true);

  if (pendingI && prev === I_MATRA && isConsonantOutput(out)) {
    const stillHalf = out.endsWith(HALANT);
    return { text: text.slice(0, caret - 1) + out + text.slice(caret - 1), caret: caret + out.length, pendingI: stillHalf };
  }

  return insertAt(state, out);
};

const applyInscript = (state: HindiKeyState, us: string): HindiKeyState | null => {
  const out = INSCRIPT[us];
  if (out === undefined) return null;
  return insertAt(state, out);
};

/**
 * Applies one key press. Returns the new text and caret, or null when the key
 * is not part of the layout (the browser should handle it as usual).
 */
export const applyHindiKey = (
  layout: HindiLayout,
  state: HindiKeyState,
  code: string,
  shift: boolean,
  /** KeyboardEvent.key, used only when `code` is missing (some remote desktops). */
  key?: string
): HindiKeyState | null => {
  if (layout === 'system') return null;
  let us = usCharForCode(code, shift);
  if (us === null && !code && key && key.length === 1 && key >= ' ' && key <= '~') us = key;
  if (us === null) return null;
  if (layout === 'remington') return applyTypewriter(REMINGTON, state, us);
  if (layout === 'krutidev') return applyTypewriter(KRUTIDEV, state, us);
  return applyInscript(state, us);
};

/** Types a whole US-key sequence (used by tests and the keyboard chart pages). */
export const typeSequence = (layout: HindiLayout, keys: string): string => {
  let state: HindiKeyState = { text: '', caret: 0, pendingI: false };
  for (const ch of keys.split('')) {
    const entry = Object.entries(CODE_TO_US).find(([, pair]) => pair[0] === ch || pair[1] === ch);
    if (!entry) continue;
    const [code, pair] = entry;
    const next = applyHindiKey(layout, state, code, pair[1] === ch && pair[0] !== ch);
    if (next) state = next;
  }
  return state.text;
};

/** Contains Devanagari letters (used to tell Hindi passages from English). */
export const isDevanagariText = (text: string) => /[ऀ-ॿ]/.test(text || '');
