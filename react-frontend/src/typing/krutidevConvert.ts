/**
 * Kruti Dev 010 ↔ Unicode (Mangal) converter.
 *
 * Kruti Dev is a font, not an encoding: a Kruti Dev document stores Latin
 * and Windows-1252 characters, and the font draws a Devanagari glyph in each
 * one's place. "dey" is कमल only where the font is installed. The keyboard
 * part of the font equals the keys a typist presses, so the glyph table here
 * starts from the site's own Kruti Dev key table (KRUTIDEV_KEYS in
 * hindiKeymaps.ts) and adds the glyphs that have no key and are entered with
 * Alt codes or by converters: conjuncts (Ø क्र, ç प्र, Ù त्त्, à ह्न, ä क्त …),
 * Devanagari digits (å ƒ „ … †), signs with a reph built in (± Æ É Ê õ), and
 * variant forms (Ó/î ्य, ª ्र, ¨/® ो …).
 *
 * The table is this project's own. Each glyph was checked against the glyphs
 * drawn by a copy of the Kruti Dev 010 font (rendered locally, never hosted
 * or committed) and cross-checked with two independent public converter
 * tables: rajbhasha.net's Kruti Dev ↔ Unicode converter and the MIT-licensed
 * npm package npm-hindi-converter 0.1.2 (© Vineet Verma), plus Juju Adams's
 * KrutidevDevanagari notes. No code was copied from them.
 *
 * Kruti Dev text is in typewriter (visual) order: ि (f) comes before its
 * consonant cluster and the reph (Z, the र् above a letter) after its
 * syllable. Unicode is in spoken order. Both functions reorder.
 *
 * Limits: Kruti Dev 010 has no Latin letters (every Latin letter is a Hindi
 * glyph in it) and no glyph for some symbols such as % and *. Those pass
 * through unchanged; krutiUnsupportedChars() lists them so the page can warn.
 */
import { KRUTIDEV_KEYS } from './hindiKeymaps';

const HALANT = '्';
const NUKTA = '़';
const I_MATRA = 'ि';
// Private-use markers used while converting; never left in the output.
const I_MARK = ''; // f: ि waiting for its consonant cluster
const I_BINDU_MARK = ''; // Ç: िं waiting for its consonant cluster
const REPH_MARK = ''; // Z: र् that belongs before the syllable to its left

const isConsonant = (ch: string | undefined): boolean =>
  !!ch && ch >= 'क' && ch <= 'ह';

/** Vowel signs and marks that follow a consonant cluster (not the halant). */
const isSign = (ch: string | undefined): boolean =>
  !!ch && ch !== HALANT && (
    (ch >= 'ँ' && ch <= 'ः') || // ँ ं ः
    ch === NUKTA ||
    (ch >= 'ा' && ch <= 'ौ') || // ा … ौ
    ch === 'ॢ' || ch === 'ॣ'
  );

// ── Kruti Dev → Unicode ──────────────────────────────────────────────────────

/**
 * Glyphs outside the keyboard. Values are Unicode in typewriter order, with the
 * markers above where a glyph carries ि or a reph.
 */
const EXTENDED_GLYPHS: Record<string, string> = {
  // Devanagari digits (Windows-1252 positions 0x83–0x8B and ‰ Š ‹)
  'å': '०', 'Œ': '०', 'ƒ': '१', '„': '२', '…': '३', '†': '४',
  '‡': '५', 'ˆ': '६', '‰': '७', 'Š': '८', '‹': '९',
  // Letters and half letters without a key
  'Ã': 'ई', 'Å': 'ऊ', 'Ä': 'घ', 'Ò': 'भ', '³': 'ङ', '¥': 'ञ',
  '¶': 'फ्', '¸': 'य्', 'º': 'ह्', 'Ë': 'ध्', 'è': 'ध्', 'Ö': 'झ्', '÷': 'झ्',
  'Ü': 'श्', '£': 'ख्र',
  // Conjuncts
  'Ø': 'क्र', 'ç': 'प्र', 'Á': 'प्र', 'Ý': 'फ्र', 'æ': 'द्र', 'ô': 'क्क', 'ä': 'क्त',
  'Ù': 'त्त्', '«': 'त्र्', 'é': 'न्न', '™': 'न्न्', 'ó': 'स्त्र',
  'Ñ': 'कृ', '—': 'कृ', '–': 'दृ', 'â': 'हृ',
  'à': 'ह्न', 'á': 'ह्य', 'ã': 'ह्म',
  'í': 'द्द', 'Ì': 'द्द', 'ö': 'द्भ', '˜': 'द्भ', 'ù': 'द्म',
  'ê': 'ट्ट', 'Í': 'ट्ट', 'ë': 'ट्ठ', 'Î': 'ट्ठ', 'ð': 'ठ्ठ',
  'ì': 'ड्ड', 'Ï': 'ड्ड', 'ï': 'ड्ढ', 'Ô': 'ड्ढ',
  // Conjunct signs: ya-phala and the slanted rakar under round letters
  'Ó': '्य', 'î': '्य', 'ª': '्र',
  // Vowel signs and marks
  '¡': 'ँ', '‚': 'ॉ', '¨': 'ो', '®': 'ो', '©': 'ौ', '¢': 'े',
  'È': 'ीं', '·': 'ऽ', '•': 'ऽ', 'ñ': '॰',
  // Signs with ि or a reph built in
  'Ç': I_BINDU_MARK, // िं
  'Æ': `र्${I_MARK}`, // reph on the next syllable, which carries ि
  'É': `र्${I_BINDU_MARK}`,
  'Ê': `ी${REPH_MARK}`, // ी with the reph of its syllable
  '±': `${REPH_MARK}ं`,
  'õ': `${REPH_MARK}ैं`, '›': `${REPH_MARK}ैं`,
  // Punctuation drawn at extended positions
  '¼': '(', '½': ')', '¿': '{', 'À': '}', '¾': '=', 'ø': '{', '»': '÷',
  'ß': '“', 'Þ': '”',
  // Word turns typed quotes into curly ones; the font draws them as ष् and श्.
  '‘': 'ष्', '’': 'ष्', '“': 'श्', '”': 'श्',
};

const KRUTI_GLYPHS: Record<string, string> = {
  ...KRUTIDEV_KEYS,
  ...EXTENDED_GLYPHS,
  f: I_MARK,
  Z: REPH_MARK,
};

/** Consonant (+ nukta) (+ halant consonant (+ nukta))* starting at `i`; returns its end. */
const clusterEnd = (s: string, i: number): number => {
  if (!isConsonant(s[i])) return i;
  let k = i + 1;
  if (s[k] === NUKTA) k++;
  while (s[k] === HALANT && isConsonant(s[k + 1])) {
    k += 2;
    if (s[k] === NUKTA) k++;
  }
  return k;
};

/** Start of the consonant cluster that ends at `end` (exclusive), or -1. */
const clusterStartBefore = (s: string, end: number): number => {
  let j = end;
  if (s[j - 1] === NUKTA) j--;
  if (!isConsonant(s[j - 1])) return -1;
  j--;
  while (j >= 2 && s[j - 1] === HALANT) {
    let k = j - 2;
    if (s[k] === NUKTA && k > 0) k--;
    if (!isConsonant(s[k])) break;
    j = k;
  }
  return j;
};

const replaceAll = (s: string, from: string, to: string) => s.split(from).join(to);

/** Converts Kruti Dev 010 text (as stored in a .doc or copied from it) to Unicode. */
export const krutiToUnicode = (input: string): string => {
  if (!input) return '';
  // Doubled marks are typing slips that the font hides.
  let src = input.replace(/\r\n?/g, '\n').replace(/Z{2,}/g, 'Z').replace(/a{2,}/g, 'a');
  src = src.replace(/AA/g, '॥');

  // 1. Glyph by glyph.
  const parts: string[] = [];
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    const out = KRUTI_GLYPHS[ch];
    parts.push(out === undefined ? ch : out);
  }
  let s = parts.join('');

  // 2. A nukta typed after a half letter belongs to the consonant: ज़् → ज़्.
  s = s.replace(/\u094D\u093C/g, '\u093C\u094D');
  // A rakar after a half letter joins it: ह् + ्र (ºz) → ह्र.
  s = s.replace(/\u094D\u094D\u0930/g, '\u094D\u0930');
  // A half letter completed by ा (k): ख् + ा → ख, स्थ्ा → स्थ.
  s = replaceAll(s, '्ा', '');

  // Steps 3–5 never cross a space, so they run word by word (linear time on
  // long documents).
  s = s.replace(/\S+/g, (word) => {
    let w = word;
    // 3. ि (and िं) move behind the consonant cluster that follows them.
    for (let i = 0; i < w.length; i++) {
      const m = w[i];
      if (m !== I_MARK && m !== I_BINDU_MARK) continue;
      const sign = m === I_MARK ? I_MATRA : `${I_MATRA}ं`;
      const end = clusterEnd(w, i + 1);
      w = w.slice(0, i) + w.slice(i + 1, end) + sign + w.slice(end);
      i = end - 1 + sign.length - 1;
    }

    // 4. इ + reph is ई (bZ); with the reph-bindu glyph, ईं (b±).
    w = replaceAll(w, `इ${REPH_MARK}`, 'ई');

    // 5. The reph moves in front of the syllable to its left: काय + Z = कार्य.
    let r = w.indexOf(REPH_MARK);
    while (r >= 0) {
      let j = r;
      while (j > 0 && isSign(w[j - 1])) j--;
      const start = clusterStartBefore(w, j);
      w = start < 0
        ? w.slice(0, r) + 'र्' + w.slice(r + 1)
        : w.slice(0, start) + 'र्' + w.slice(start, r) + w.slice(r + 1);
      r = w.indexOf(REPH_MARK);
    }
    return w;
  });

  // 6. Vowels and matras built from two glyphs. ॅ + ं is the chandrabindu, so
  // that goes first: vkWa is आँ, vkW is ऑ.
  s = s.replace(/ॅं/g, 'ँ');
  const pairs: Array<[string, string]> = [
    ['अा', 'आ'], ['आे', 'ओ'], ['आै', 'औ'], ['आॅ', 'ऑ'], ['अॉ', 'ऑ'],
    ['एे', 'ऐ'], ['एॅ', 'ऍ'], ['ाे', 'ो'], ['ाै', 'ौ'], ['ाॅ', 'ॉ'],
  ];
  for (const [from, to] of pairs) s = replaceAll(s, from, to);

  // 7. A bindu typed before its matra (das for कें) goes after it.
  s = s.replace(/([ंँ]+)([ािीुूृेैोौॅॉ]+)/g, '$2$1');

  // 8. Kruti Dev has no colon: % (ः) after a space, digit or line start is ":".
  s = s.replace(/(^|[^ऀ-ॿ])ः/g, '$1:');
  return s.normalize('NFC');
};

// ── Unicode → Kruti Dev ──────────────────────────────────────────────────────

/** Full and half glyphs of each consonant. A missing half is the full glyph + halant (~). */
const CONSONANTS: Record<string, [string, string | null]> = {
  'क': ['d', 'D'], 'ख': ['[k', '['], 'ग': ['x', 'X'], 'घ': ['?k', '?'], 'ङ': ['³', null],
  'च': ['p', 'P'], 'छ': ['N', null], 'ज': ['t', 'T'], 'झ': ['>', '÷'], 'ञ': ['¥', null],
  'ट': ['V', null], 'ठ': ['B', null], 'ड': ['M', null], 'ढ': ['<', null], 'ण': ['.k', '.'],
  'त': ['r', 'R'], 'थ': ['Fk', 'F'], 'द': ['n', null], 'ध': ['/k', '/'], 'न': ['u', 'U'],
  'प': ['i', 'I'], 'फ': ['Q', '¶'], 'ब': ['c', 'C'], 'भ': ['Hk', 'H'], 'म': ['e', 'E'],
  'य': [';', '¸'], 'र': ['j', null], 'ल': ['y', 'Y'], 'ळ': ['G', null], 'व': ['o', 'O'],
  'श': ["'k", "'"], 'ष': ['"k', '"'], 'स': ['l', 'L'], 'ह': ['g', 'º'],
};

/**
 * Conjuncts written with a glyph of their own: [Unicode, full, half or null].
 * Only glyphs that the common converters also read are written; others (ó स्त्र,
 * ô क्क, é न्न, ö द्भ, ù द्म, ð ठ्ठ, £ ख्र) are read above but written as half
 * letter + letter, which every Kruti Dev font draws the same way.
 */
const CONJUNCTS: Array<[string, string, string | null]> = [
  ['क्ष', '{k', '{'], ['त्र', '=', '«'], ['ज्ञ', 'K', null], ['श्र', 'J', null],
  ['क्र', 'Ø', null], ['प्र', 'ç', null], ['फ्र', 'Ý', null], ['द्र', 'æ', null],
  ['ह्र', 'ºz', null], ['ह्न', 'à', null], ['ह्य', 'á', null], ['ह्म', 'ã', null],
  ['द्ध', ')', null], ['द्व', '}', null], ['द्य', '|', null], ['द्द', 'í', null],
  ['क्त', 'ä', null], ['त्त', 'Ùk', 'Ù'],
  ['ट्ट', 'ê', null], ['ट्ठ', 'ë', null], ['ड्ड', 'ì', null], ['ड्ढ', 'ï', null],
  ['ट्र', 'Vª', null], ['ठ्र', 'Bª', null], ['ड्र', 'Mª', null], ['ढ्र', '<ª', null], ['छ्र', 'Nª', null],
  ['ट्य', 'Vî', null], ['ठ्य', 'Bî', null], ['ड्य', 'Mî', null], ['ढ्य', '<î', null], ['छ्य', 'Nî', null],
];
const CONJUNCT_PARTS = CONJUNCTS.map(([conj, full, half]) => ({ parts: conj.split(HALANT), full, half }));

/** A consonant followed by ृ that the font draws as one glyph. */
const RI_LIGATURES: Record<string, string> = { 'क': '—', 'द': '–', 'ह': 'â' };

const MATRAS: Record<string, string> = {
  'ा': 'k', 'ी': 'h', 'ु': 'q', 'ू': 'w', 'ृ': '`', 'ॄ': '``', 'े': 's', 'ै': 'S',
  'ो': 'ks', 'ौ': 'kS', 'ॅ': 'W', 'ॉ': '‚', 'ॆ': 's', 'ॊ': 'ks',
};
const MARKS: Record<string, string> = { 'ं': 'a', 'ँ': '¡', 'ः': '%' };

const SINGLES: Record<string, string> = {
  'अ': 'v', 'आ': 'vk', 'इ': 'b', 'ई': 'bZ', 'उ': 'm', 'ऊ': 'Å', 'ऋ': '_', 'ए': ',',
  'ऐ': ',s', 'ओ': 'vks', 'औ': 'vkS', 'ऑ': 'v‚', 'ऍ': ',W',
  '।': 'A', '॥': 'AA', '॰': 'ñ', 'ऽ': '·',
  '०': 'å', '१': 'ƒ', '२': '„', '३': '…', '४': '†', '५': '‡', '६': 'ˆ', '७': '‰', '८': 'Š', '९': '‹',
  // ASCII punctuation sits on letter glyphs in the font, so it moves.
  '.': '-', ',': ']', '-': '&', '?': '\\', '(': '¼', ')': '½', ';': '(', '/': '@',
  '=': '¾', '{': '¿', '}': 'À', '+': '$', ':': '%', '÷': '»',
  '‘': '^', '’': '*', '“': 'ß', '”': 'Þ', "'": '*',
  // Hyphen-like dashes; Kruti Dev has one.
  '–': '&', '—': '&',
  // Joiners have no meaning without OpenType shaping.
  '‌': '', '‍': '',
};

interface Letter { c: string; nukta: boolean }

/** A full consonant glyph, with its nukta before the ा stroke of a two-part letter (ख़ = [+k). */
const fullGlyph = ({ c, nukta }: Letter): string => {
  const full = CONSONANTS[c][0];
  if (!nukta) return full;
  return full.length === 2 && full.endsWith('k') ? `${full[0]}+k` : `${full}+`;
};

const halfGlyph = ({ c, nukta }: Letter): string => {
  const half = CONSONANTS[c][1];
  if (half === null) return `${fullGlyph({ c, nukta })}~`;
  return nukta ? `${half}+` : half;
};

/** Glyphs for the consonant cluster `letters`; `final` is true when no halant ends it. */
const clusterGlyphs = (letters: Letter[], final: boolean): string => {
  let out = '';
  let p = 0;
  while (p < letters.length) {
    const at = p;
    const rest = letters.length - at;
    let matched = false;
    for (const { parts, full, half } of CONJUNCT_PARTS) {
      if (parts.length > rest) continue;
      if (!parts.every((c, k) => letters[at + k].c === c && !letters[at + k].nukta)) continue;
      const last = p + parts.length === letters.length;
      if (last && final) out += full;
      else out += half !== null ? half : `${full}~`;
      p += parts.length;
      matched = true;
      break;
    }
    if (matched) continue;
    const letter = letters[p];
    const next = letters[p + 1];
    const nextIsLast = p + 2 === letters.length && final;
    if (next && nextIsLast && next.c === 'र' && !next.nukta) {
      // Rakar under the letter: ग्र = xz.
      out += `${fullGlyph(letter)}z`;
      p += 2;
      continue;
    }
    const last = p + 1 === letters.length;
    out += last && final ? fullGlyph(letter) : halfGlyph(letter);
    p += 1;
  }
  return out;
};

/** Converts Unicode Hindi (Mangal, Nirmala UI, Google input …) to Kruti Dev 010 text. */
export const unicodeToKruti = (input: string): string => {
  if (!input) return '';
  let s = input.replace(/\r\n?/g, '\n').normalize('NFC');
  // ऩ ऱ ऴ stay composed under NFC; Kruti Dev writes them as letter + nukta (u+).
  s = s.replace(/[\u0929\u0931\u0934\u0958-\u095F]/g, (ch) => ch.normalize('NFD'));

  let out = '';
  let i = 0;
  let doubleQuoteOpen = false;
  while (i < s.length) {
    const ch = s[i];
    if (isConsonant(ch)) {
      // Read the cluster: consonant (+nukta), joined by halants.
      const letters: Letter[] = [];
      let k = i;
      for (;;) {
        const letter: Letter = { c: s[k], nukta: s[k + 1] === NUKTA };
        letters.push(letter);
        k += letter.nukta ? 2 : 1;
        if (s[k] === HALANT && isConsonant(s[k + 1])) { k += 1; continue; }
        break;
      }
      let final = true;
      if (s[k] === HALANT) { final = false; k += 1; }
      // Vowel signs and marks.
      let matras = '';
      let marks = '';
      while (k < s.length && (MATRAS[s[k]] !== undefined || s[k] === I_MATRA || MARKS[s[k]] !== undefined)) {
        if (MARKS[s[k]] !== undefined) marks += s[k];
        else matras += s[k];
        k += 1;
      }
      // A cluster that starts with र् carries a reph, unless र् is all there is.
      let reph = false;
      if (letters.length > 1 && letters[0].c === 'र' && !letters[0].nukta) {
        reph = true;
        letters.shift();
      }
      let glyphs: string;
      let vowels = matras;
      const only = letters.length === 1 && final ? letters[0] : null;
      const lastLetter = final ? letters[letters.length - 1] : null;
      if (only && only.c === 'र' && !only.nukta && (vowels[0] === 'ु' || vowels[0] === 'ू')) {
        glyphs = vowels[0] === 'ु' ? '#' : ':';
        vowels = vowels.slice(1);
      } else if (lastLetter && !lastLetter.nukta && vowels[0] === 'ृ' && RI_LIGATURES[lastLetter.c]) {
        // कृ दृ हृ are single glyphs, also after a half letter: संस्कृति = laL—fr.
        glyphs = (letters.length > 1 ? clusterGlyphs(letters.slice(0, -1), false) : '') + RI_LIGATURES[lastLetter.c];
        vowels = vowels.slice(1);
      } else {
        glyphs = clusterGlyphs(letters, final);
      }
      const hasI = vowels.indexOf(I_MATRA) >= 0;
      vowels = vowels.split(I_MATRA).join('');
      let tail = '';
      for (let v = 0; v < vowels.length; v++) tail += MATRAS[vowels[v]];
      out += (hasI ? 'f' : '') + glyphs + tail + (reph ? 'Z' : '');
      for (let m = 0; m < marks.length; m++) out += MARKS[marks[m]];
      i = k;
      continue;
    }
    if (ch === '"') {
      doubleQuoteOpen = !doubleQuoteOpen;
      out += doubleQuoteOpen ? 'ß' : 'Þ';
      i += 1;
      continue;
    }
    const single = SINGLES[ch] ?? MATRAS[ch] ?? MARKS[ch];
    if (single !== undefined) out += single;
    else if (ch === I_MATRA) out += 'f';
    else if (ch === HALANT) out += '~';
    else if (ch === NUKTA) out += '+';
    else out += ch;
    i += 1;
  }
  return out;
};

/**
 * Characters of a Unicode text that Kruti Dev 010 cannot show: Latin letters
 * (the font draws Hindi in their place) and symbols with no glyph. Returned
 * once each, in order of appearance.
 */
export const krutiUnsupportedChars = (input: string): string[] => {
  const seen: string[] = [];
  for (let i = 0; i < (input || '').length; i++) {
    const ch = input[i];
    if (/[A-Za-z%*<>[\]_`~|\\^&@#$]/.test(ch) && seen.indexOf(ch) < 0) seen.push(ch);
  }
  return seen;
};
