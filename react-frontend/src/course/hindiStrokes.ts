/**
 * Devanagari text → the US keys a learner presses, per Hindi layout.
 *
 * The inverse of ../typing/hindiKeymaps.ts. The course shows the key path of
 * the next syllable (कि = f then d; ख = [ then k; कार्य = d k ; Z) and the
 * content tests check that every lesson text can be typed with the keys its
 * level has unlocked. `__tests__/content.test.ts` feeds every path back
 * through `typeSequence` and expects the original text, so this table cannot
 * drift from the real keymap unnoticed.
 *
 * Remington GAIL and Kruti Dev use typewriter order: ि is pressed before its
 * consonant cluster, the reph (Z) after its syllable, and a half letter plus
 * `k` (ा) gives the full letter (ख = [ k). Inscript is phonetic: one key per
 * Unicode character, in reading order.
 *
 * Where a layout has a one-key conjunct (त्र, द्ध, श्र, क्ष...) it is preferred,
 * unless `allowedKeys` is given and does not contain it: then the longer path
 * built from unlocked keys is used (प्र is always `i z`; त्र becomes `r z`
 * before the conjunct-key level).
 */
import type { HindiLayout } from '../typing/hindiKeymaps';

export interface StrokeChunk {
  /** One visible unit: an akshara (consonant cluster + signs), a vowel, a space or a sign. */
  char: string;
  /** US key characters in the order they are pressed ('A' means Shift+A). */
  keys: string[];
}

export interface StrokeOptions {
  /** Only use one-key shortcuts that are in this set (a level's allowedKeys). */
  allowedKeys?: Iterable<string>;
}

const HALANT = '्';
const NUKTA = '़';
const I_MATRA = 'ि';

const isConsonant = (ch: string | undefined) => !!ch && ch >= 'क' && ch <= 'ह';
const MATRAS = new Set(['ा', 'ि', 'ी', 'ु', 'ू', 'ृ', 'ॄ', 'ॅ', 'ॆ', 'े', 'ै', 'ॉ', 'ॊ', 'ो', 'ौ']);
const SIGNS = new Set(['ं', 'ँ', 'ः']);
const isVowel = (ch: string | undefined) => !!ch && ((ch >= 'अ' && ch <= 'औ') || ch === 'ॠ');
/** NFC keeps these composed; they are typed as base letter + nukta. */
const COMPOSED_NUKTA: Record<string, string> = { 'ऩ': 'न', 'ऱ': 'र', 'ऴ': 'ळ' };

type Alt = string[];
/** Ordered alternatives for one piece; the first fully allowed one wins. */
type Piece = Alt[];

interface Unit { c: string; nukta: boolean; halant: boolean }

// ── Typewriter layouts (Remington GAIL, Kruti Dev) ──────────────────────────
interface TypewriterTable {
  full: Record<string, string>;
  half: Record<string, string>;
  halant: string;
  nukta: string;
  matra: Record<string, Alt>;
  vowel: Record<string, Alt>;
  sign: Record<string, Alt>;
  other: Record<string, Alt>;
  /** One-key conjuncts: Unicode → key. */
  conj: Record<string, string>;
  /** र + ु as one key (Kruti Dev #). */
  ru?: string;
}

const GAIL: TypewriterTable = {
  full: {
    'क': 'd', 'ग': 'x', 'च': 'p', 'छ': 'N', 'ज': 't', 'झ': '>', 'ट': 'V', 'ठ': 'B', 'ड': 'M',
    'ढ': '<', 'त': 'r', 'द': 'n', 'न': 'u', 'प': 'i', 'फ': 'Q', 'ब': 'c', 'म': 'e', 'य': ';',
    'र': 'j', 'ल': 'y', 'ळ': 'G', 'व': 'o', 'स': 'l', 'ह': 'g',
  },
  half: {
    'क': 'D', 'ख': '[', 'ग': 'X', 'घ': '?', 'च': 'P', 'ज': 'T', 'ण': '.', 'त': 'R', 'थ': 'F',
    'ध': '/', 'न': 'U', 'प': 'I', 'ब': 'C', 'भ': 'H', 'म': 'E', 'ल': 'Y', 'व': 'O', 'श': "'",
    'ष': '"', 'स': 'L',
  },
  halant: '+',
  nukta: '`',
  matra: {
    'ा': ['k'], 'ी': ['h'], 'ु': ['q'], 'ू': ['w'], 'ृ': ['='], 'ॄ': ['=', '='], 'े': ['s'],
    'ै': ['S'], 'ो': ['k', 's'], 'ौ': ['k', 'S'], 'ॉ': ['k', 'W'], 'ॅ': ['W'],
  },
  vowel: {
    'अ': ['v'], 'आ': ['v', 'k'], 'इ': ['b'], 'ई': ['b', 'Z'], 'उ': ['m'], 'ऊ': ['m', 'q'],
    'ऋ': [')'], 'ए': [','], 'ऐ': [',', 's'], 'ओ': ['v', 'k', 's'], 'औ': ['v', 'k', 'S'],
    'ऍ': [',', 'W'], 'ऑ': ['v', 'k', 'W'],
  },
  sign: { 'ं': ['a'], 'ँ': ['W', 'a'], 'ः': ['#'] },
  other: {
    ' ': [' '], '।': ['!'], '॥': ['!', '!'], ',': [']'], '.': ['_'], '-': ['%'], '/': ['@'],
    '(': ['\\'], ')': ['|'], ';': ['-'], '*': ['$'], '‘': ['^'], '’': ['&'],
    '0': ['0'], '1': ['1'], '2': ['2'], '3': ['3'], '4': ['4'], '5': ['5'], '6': ['6'], '7': ['7'], '8': ['8'], '9': ['9'],
  },
  conj: { 'त्र': '(', 'द्ध': '*', 'द्य': '~', 'श्र': 'J', 'ज्ञ': 'K', 'द्व': '}', 'क्ष्': '{' },
};

const KRUTI: TypewriterTable = {
  ...GAIL,
  halant: '~',
  nukta: '+',
  matra: { ...GAIL.matra, 'ृ': ['`'], 'ॄ': ['`', '`'] },
  vowel: { ...GAIL.vowel, 'ऋ': ['_'] },
  sign: { ...GAIL.sign, 'ः': ['%'] },
  other: {
    ' ': [' '], '।': ['A'], '॥': ['A', 'A'], ',': [']'], '.': ['-'], '-': ['&'], '/': ['@'],
    ';': ['('], '?': ['\\'], '!': ['!'], '+': ['$'], '’': ['*'], '‘': ['^'],
    '0': ['0'], '1': ['1'], '2': ['2'], '3': ['3'], '4': ['4'], '5': ['5'], '6': ['6'], '7': ['7'], '8': ['8'], '9': ['9'],
  },
  conj: { 'त्र': '=', 'द्ध': ')', 'द्य': '|', 'श्र': 'J', 'ज्ञ': 'K', 'द्व': '}', 'क्ष्': '{' },
  ru: '#',
};

// ── Inscript ────────────────────────────────────────────────────────────────
const INSCRIPT_KEY: Record<string, string> = {
  'ॊ': '`', 'ृ': '=', 'ौ': 'q', 'ै': 'w', 'ा': 'e', 'ी': 'r', 'ू': 't', 'ब': 'y', 'ह': 'u',
  'ग': 'i', 'द': 'o', 'ज': 'p', 'ड': '[', [NUKTA]: ']', 'ॉ': '\\', 'ो': 'a', 'े': 's',
  [HALANT]: 'd', [I_MATRA]: 'f', 'ु': 'g', 'प': 'h', 'र': 'j', 'क': 'k', 'त': 'l', 'च': ';',
  'ट': "'", 'ॆ': 'z', 'ं': 'x', 'म': 'c', 'न': 'v', 'व': 'b', 'ल': 'n', 'स': 'm', ',': ',',
  '.': '.', 'य': '/', '-': '-',
  'ऒ': '~', 'ऍ': '!', 'ॅ': '@', '(': '(', ')': ')', 'ः': '_', 'ऋ': '+', 'औ': 'Q', 'ऐ': 'W',
  'आ': 'E', 'ई': 'R', 'ऊ': 'T', 'भ': 'Y', 'ङ': 'U', 'घ': 'I', 'ध': 'O', 'झ': 'P', 'ढ': '{',
  'ञ': '}', 'ऑ': '|', 'ओ': 'A', 'ए': 'S', 'अ': 'D', 'इ': 'F', 'उ': 'G', 'फ': 'H', 'ख': 'K',
  'थ': 'L', 'छ': ':', 'ठ': '"', 'ऎ': 'Z', 'ँ': 'X', 'ण': 'C', 'ळ': 'N', 'श': 'M', 'ष': '<',
  '।': '>', ' ': ' ',
  '0': '0', '1': '1', '2': '2', '3': '3', '4': '4', '5': '5', '6': '6', '7': '7', '8': '8', '9': '9',
};
/** Inscript one-key conjuncts (Shift + number row). */
const INSCRIPT_CONJ: Record<string, string> = { 'क्ष': '&', 'त्र': '^', 'ज्ञ': '%', 'श्र': '*' };

// ── Segmentation ────────────────────────────────────────────────────────────
/** Splits Devanagari text into aksharas, independent vowels and single characters. */
export function aksharas(text: string): string[] {
  const s = (text || '').normalize('NFC');
  const out: string[] = [];
  let i = 0;
  const base = (ch: string | undefined) => (ch && COMPOSED_NUKTA[ch]) || ch;
  while (i < s.length) {
    const start = i;
    if (isConsonant(base(s[i]))) {
      i++;
      if (s[i] === NUKTA) i++;
      while (s[i] === HALANT && isConsonant(base(s[i + 1]))) {
        i += 2;
        if (s[i] === NUKTA) i++;
      }
      if (s[i] === HALANT) i++;
      while (i < s.length && MATRAS.has(s[i])) i++;
      while (i < s.length && SIGNS.has(s[i])) i++;
    } else if (isVowel(s[i])) {
      i++;
      while (i < s.length && SIGNS.has(s[i])) i++;
    } else {
      i++;
    }
    out.push(s.slice(start, i));
  }
  return out;
}

const parseUnits = (chunk: string) => {
  const units: Unit[] = [];
  const matras: string[] = [];
  const signs: string[] = [];
  for (let i = 0; i < chunk.length; i++) {
    const ch = chunk[i];
    if (COMPOSED_NUKTA[ch]) units.push({ c: COMPOSED_NUKTA[ch], nukta: true, halant: false });
    else if (isConsonant(ch)) units.push({ c: ch, nukta: false, halant: false });
    else if (ch === NUKTA && units.length) units[units.length - 1].nukta = true;
    else if (ch === HALANT && units.length) units[units.length - 1].halant = true;
    else if (MATRAS.has(ch)) matras.push(ch);
    else if (SIGNS.has(ch)) signs.push(ch);
  }
  return { units, matras, signs };
};

const pick = (pieces: Piece[], allowed: Set<string> | null): string[] => {
  const keys: string[] = [];
  for (const piece of pieces) {
    const choice = (allowed && piece.find((alt) => alt.every((k) => allowed.has(k)))) || piece[0] || [];
    keys.push(...choice);
  }
  return keys;
};

const plain = (u: Unit | undefined, c: string, halant: boolean) =>
  !!u && u.c === c && !u.nukta && u.halant === halant;

/** Keys for one consonant typed as a full letter (with its nukta). */
const fullPiece = (t: TypewriterTable, u: Unit): Piece => {
  let base: Alt | null = null;
  if (t.full[u.c]) base = [t.full[u.c]];
  else if (t.half[u.c]) base = [t.half[u.c], 'k'];
  if (!base) return [[]];
  return [u.nukta ? [...base, t.nukta] : base];
};

/** Keys for a half letter (consonant + halant inside a cluster or at a word end). */
const halfPiece = (t: TypewriterTable, u: Unit): Piece => {
  const alts: Piece = [];
  if (u.nukta) {
    if (t.half[u.c]) alts.push([t.half[u.c], t.nukta]);
    if (t.full[u.c]) alts.push([t.full[u.c], t.nukta, t.halant]);
    else if (t.half[u.c]) alts.push([t.half[u.c], 'k', t.nukta, t.halant]);
    return alts.length ? alts : [[]];
  }
  if (t.half[u.c]) alts.push([t.half[u.c]]);
  if (t.full[u.c]) alts.push([t.full[u.c], t.halant]);
  return alts.length ? alts : [[]];
};

/** Consonant cluster (without reph) → pieces, preferring one-key conjuncts. */
const clusterPieces = (t: TypewriterTable, units: Unit[]): Piece[] => {
  const pieces: Piece[] = [];
  let k = 0;
  const two = (a: string, b: string) => plain(units[k], a, true) && plain(units[k + 1], b, false);
  while (k < units.length) {
    const u = units[k];
    const next = units[k + 1];
    // क्ष (and half क्ष्)
    if (plain(u, 'क', true) && next && next.c === 'ष' && !next.nukta) {
      const half = next.halant;
      pieces.push(half
        ? [[t.conj['क्ष्']], [t.half['क'], t.half['ष']]]
        : [[t.conj['क्ष्'], 'k'], [t.half['क'], t.half['ष'], 'k']]);
      k += 2;
      continue;
    }
    if (two('ज', 'ञ')) { pieces.push([[t.conj['ज्ञ']]]); k += 2; continue; }
    if (two('त', 'र')) { pieces.push([[t.conj['त्र']], [t.full['त'], 'z']]); k += 2; continue; }
    if (two('श', 'र')) { pieces.push([[t.conj['श्र']], [t.half['श'], 'k', 'z']]); k += 2; continue; }
    if (two('द', 'ध')) { pieces.push([[t.conj['द्ध']], [t.full['द'], t.halant, t.half['ध'], 'k']]); k += 2; continue; }
    if (two('द', 'य')) { pieces.push([[t.conj['द्य']], [t.full['द'], t.halant, t.full['य']]]); k += 2; continue; }
    if (two('द', 'व')) { pieces.push([[t.conj['द्व']], [t.full['द'], t.halant, t.full['व']]]); k += 2; continue; }
    // C + ्र (rakar): the full letter, then z.
    if (u.halant && next && next.c === 'र' && !next.nukta && !next.halant) {
      pieces.push(fullPiece(t, u).map((alt) => [...alt, 'z']));
      k += 2;
      continue;
    }
    pieces.push(u.halant ? halfPiece(t, u) : fullPiece(t, u));
    k++;
  }
  return pieces;
};

const typewriterChunk = (t: TypewriterTable, chunk: string, allowed: Set<string> | null): string[] => {
  const first = chunk[0];
  if (t.other[chunk]) return t.other[chunk];
  if (isVowel(first)) {
    const keys = [...(t.vowel[first] || [])];
    for (const ch of chunk.slice(1)) keys.push(...(t.sign[ch] || []));
    return keys;
  }
  if (!isConsonant(first) && !COMPOSED_NUKTA[first]) return t.other[first] || [];

  const { units, matras, signs } = parseUnits(chunk);
  const reph = units.length > 1 && plain(units[0], 'र', true);
  const cluster = reph ? units.slice(1) : units;
  const hasI = matras.includes(I_MATRA);
  const rest = matras.filter((m) => m !== I_MATRA);
  const pieces: Piece[] = [];
  if (hasI) pieces.push([['f']]);

  // र + ु / ू as one key (रू ':' on both layouts, रु '#' on Kruti Dev).
  if (!reph && cluster.length === 1 && plain(cluster[0], 'र', false) && (rest[0] === 'ू' || rest[0] === 'ु')) {
    const one = rest[0] === 'ू' ? ':' : t.ru;
    const two = ['j', rest[0] === 'ू' ? 'w' : 'q'];
    pieces.push(one ? [[one], two] : [two]);
    rest.shift();
  } else {
    pieces.push(...clusterPieces(t, cluster));
  }
  for (const m of rest) pieces.push([t.matra[m] || []]);
  if (reph) pieces.push([['Z']]);
  for (const s of signs) pieces.push([t.sign[s] || []]);
  return pick(pieces, allowed);
};

const inscriptChunk = (chunk: string, allowed: Set<string> | null): string[] => {
  const s = chunk.split('').map((ch) => (COMPOSED_NUKTA[ch] ? COMPOSED_NUKTA[ch] + NUKTA : ch)).join('');
  const pieces: Piece[] = [];
  let i = 0;
  while (i < s.length) {
    const tri = s.slice(i, i + 3);
    const conj = INSCRIPT_CONJ[tri];
    // Not when the conjunct's last letter carries a nukta.
    if (conj && s[i + 3] !== NUKTA) {
      pieces.push([[conj], tri.split('').map((ch) => INSCRIPT_KEY[ch])]);
      i += 3;
      continue;
    }
    const key = INSCRIPT_KEY[s[i]];
    pieces.push([key === undefined ? [] : [key]]);
    i++;
  }
  return pick(pieces, allowed);
};

/**
 * For each akshara of `text`, the US keys to press in order on `layout`.
 * 'system' (phone / OS keyboard) has no key path: every chunk has no keys.
 */
export function strokesForText(text: string, layout: HindiLayout, options: StrokeOptions = {}): StrokeChunk[] {
  const allowed = options.allowedKeys ? new Set(options.allowedKeys) : null;
  return aksharas(text).map((char) => {
    let keys: string[] = [];
    if (layout === 'remington') keys = typewriterChunk(GAIL, char, allowed);
    else if (layout === 'krutidev') keys = typewriterChunk(KRUTI, char, allowed);
    else if (layout === 'inscript') keys = inscriptChunk(char, allowed);
    return { char, keys };
  });
}

/** The whole key sequence as one string (for `typeSequence`). */
export const keySequence = (text: string, layout: HindiLayout, options?: StrokeOptions): string =>
  strokesForText(text, layout, options).map((c) => c.keys.join('')).join('');

/** Every US key the text needs on `layout` (space included as ' '). */
export function keysUsed(text: string, layout: HindiLayout, options?: StrokeOptions): Set<string> {
  const set = new Set<string>();
  for (const chunk of strokesForText(text, layout, options)) for (const k of chunk.keys) set.add(k);
  return set;
}
