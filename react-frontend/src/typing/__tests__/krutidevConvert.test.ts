import fs from 'fs';
import path from 'path';
import { krutiToUnicode, krutiUnsupportedChars, unicodeToKruti } from '../krutidevConvert';
import { typeSequence } from '../hindiKeymaps';

/**
 * Hand-checked words. The Kruti Dev column was compared with the output of
 * rajbhasha.net's public Kruti Dev converter (fetched 11 Oct 2026) and drawn
 * with the Kruti Dev 010 font to confirm each word displays correctly.
 * Where the column differs from rajbhasha.net the reason is noted; its own
 * output is in the next table and is read back correctly too.
 */
const WORDS: Array<[string, string]> = [
  ['स्थिति', 'fLFkfr'],
  ['कार्य', 'dk;Z'],
  ['प्रिय', 'fç;'],
  ['क्षत्रिय', '{kf=;'],
  ['द्वारा', '}kjk'],
  ['श्रद्धा', 'J)k'],
  ['हृदय', 'ân;'],
  ['ज्ञान', 'Kku'],
  ['कृपया', '—i;k'],
  ['आँख', 'vk¡[k'],
  ['धर्मों', '/keksZa'], // rajbhasha.net: /keksaZ (reph after the bindu; draws the same)
  ['ट्रेन', 'Vªsu'],
  ['पर्यावरण', 'i;kZoj.k'],
  ['विद्यालय', 'fo|ky;'],
  ['बुद्धि', 'cqf)'],
  ['कीर्ति', 'dhfrZ'],
  ['राष्ट्र', 'jk"Vª'],
  ['उत्तर', 'mÙkj'],
  ['तत्त्व', 'rÙo'],
  ['प्रसन्न', 'çlUu'],
  ['शक्ति', "'kfä"],
  ['पक्का', 'iDdk'],
  ['दृष्टि', '–f"V'],
  ['गृहस्थ', 'x`gLFk'],
  ['चिह्न', 'fpà'],
  ['ब्राह्मण', 'czkã.k'],
  ['सड़क', 'lM+d'],
  ['ज़िला', 'ft+yk'], // rajbhasha.net drops the nukta: ftyk
  ['फ़िल्म', 'fQ+Ye'], // rajbhasha.net: fQYe
  ['ख़बर', '[+kcj'],
  ['ऋषि', '_f"k'],
  ['ऐतिहासिक', ',sfrgkfld'],
  ['औद्योगिक', 'vkS|ksfxd'],
  ['ईमानदार', 'bZekunkj'],
  ['ऊर्जा', 'ÅtkZ'],
  ['उद्देश्य', "mís';"],
  ['आत्मनिर्भरता', 'vkRefuHkZjrk'],
  ['अर्थव्यवस्था', 'vFkZO;oLFkk'],
  ['कॉलेज', 'd‚yst'],
  ['सुविधाएँ', 'lqfo/kk,¡'],
  ['स्त्री', 'L=h'],
  ['क्रिया', 'fØ;k'],
  ['ग्रामीण', 'xzkeh.k'],
  ['श्रीमान्', 'JhekU'],
  ['महत्त्वपूर्ण', 'egÙoiw.kZ'],
  ['विश्व', "fo'o"],
  ['कर्त्तव्य', 'dÙkZO;'], // rajbhasha.net: drZ~rO;
  ['दुःख', 'nq%[k'],
  ['रुपये', '#i;s'],
  ['रूप', ':i'],
  ['प्रत्येक', 'çR;sd'],
  ['आर्द्र', 'vkæZ'], // rajbhasha.net: vknZz
  ['निर्णय', 'fu.kZ;'],
  ['हिंदी', 'fganh'],
  ['उन्होंने', 'mUgksaus'],
  ['स्वास्थ्य', 'LokLF;'],
  ['संस्कृति', 'laL—fr'],
  ['ड्राइवर', 'Mªkboj'],
  ['अंग्रेज़ी', 'vaxzst+h'], // rajbhasha.net: vaxzsth
  ['पढ़ाई', 'i<+kbZ'],
  ['छात्र', 'Nk='],
  ['उद्भव', 'mn~Hko'],
  ['लड्डू', 'yìw'],
  ['गड्ढा', 'xïk'],
  ['चिट्ठी', 'fpëh'],
  ['ह्रास', 'ºzkl'],
  ['वाङ्मय', 'ok³~e;'],
  ['कर्म।', 'deZA'],
  ['१२३', 'ƒ„…'],
];

describe('hand-checked words', () => {
  it.each(WORDS)('%s → %s', (unicode, kruti) => {
    expect(unicodeToKruti(unicode)).toBe(kruti);
  });
  it.each(WORDS)('%s ← %s', (unicode, kruti) => {
    expect(krutiToUnicode(kruti)).toBe(unicode);
  });
});

describe('Kruti Dev text written by other tools and typists', () => {
  const cases: Array<[string, string]> = [
    // rajbhasha.net's own spellings
    ['/keksaZ', 'धर्मों'],
    ['vknZz', 'आर्द्र'],
    ['in~e', 'पद्म'],
    // glyphs with ि, ी or a reph built in
    ['dhÆr', 'कीर्ति'],
    ['Çd', 'किं'],
    ["Ã'oj", 'ईश्वर'],
    ['b±', 'ईं'],
    ['dÊ', 'र्की'],
    // conjunct glyphs only Alt codes reach
    ['óh', 'स्त्री'],
    ['iôk', 'पक्का'],
    ['çlé', 'प्रसन्न'],
    ['möo', 'उद्भव'],
    ['iù', 'पद्म'],
    ['Ñik', 'कृपा'],
    ['dz', 'क्र'],
    ['iz', 'प्र'],
    ['Rr', 'त्त'],
    ['fpg~u', 'चिह्न'],
    // variant matras and keyboard spellings of vowels
    ['vkWa[k', 'आँख'],
    ['dkWyst', 'कॉलेज'],
    ['v‚Qhl', 'ऑफीस'],
    ['das', 'कें'],
    ['dZZ', 'र्क'],
    // punctuation and digits
    ['¼d½', '(क)'],
    ['dA', 'क।'],
    ['AA', '॥'],
    ['% 5', ': 5'],
    ['ƒå', '१०'],
    ['ßgkWÞ', '“हॉ”'],
    ['dey\nHkkjr', 'कमल\nभारत'],
  ];
  it.each(cases)('%s → %s', (kruti, unicode) => {
    expect(krutiToUnicode(kruti)).toBe(unicode);
  });
});

describe('keyboard part equals the site\'s Kruti Dev layout', () => {
  const keyStrings = [
    'Hkkjr', 'fdlku', "f'k{kk", 'fiz;', 'dk;Z', 'dhfrZ', 'Kku', 'Jh', '}kjk', 'lqfo/kk,Wa', 'vkWa[k',
    'gSA', 'i=', 'd`f"k', 'x`gLFk', 'lM+d', 'fQ+Ye', '_f"k', 'fo|ky;', 'cq)', 'nq%[k', '#i;s',
    'fpg~u', 'o`f)', 'deksZa', "Hkkjr ,d fo'kky ns'k gSA",
  ];
  it.each(keyStrings)('%s', (keys) => {
    expect(krutiToUnicode(keys)).toBe(typeSequence('krutidev', keys));
  });
});

describe('round trip over every Hindi passage (hindiPassages/*.json and the shared set)', () => {
  const dir = path.resolve(__dirname, '../../../../backend/data/hindiPassages');
  const passages: string[] = [];
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    const items = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')) as Array<{ content?: string }>;
    for (const item of items) {
      if (item.content && /[ऀ-ॿ]/.test(item.content)) passages.push(item.content);
    }
  }
  // The 10 shared passages seeded from backend/data/hindiTypingPassages.js.
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const shared = require('../../../../backend/data/hindiTypingPassages').HINDI_PASSAGES as Array<{ content: string }>;
  shared.forEach((item) => passages.push(item.content));
  const words = Array.from(new Set(passages.join(' ').split(/\s+/).filter(Boolean)));

  it('finds the passages', () => {
    expect(passages.length).toBeGreaterThanOrEqual(200);
    expect(words.length).toBeGreaterThan(3000);
  });

  it('round-trips every distinct word', () => {
    const failed = words.filter((w) => krutiToUnicode(unicodeToKruti(w)) !== w.normalize('NFC'));
    expect(failed).toEqual([]);
  });

  it('round-trips every whole passage', () => {
    const failed = passages.filter((p) => krutiToUnicode(unicodeToKruti(p)) !== p.normalize('NFC'));
    expect(failed.length).toBe(0);
  });

  it('writes only Kruti Dev glyph characters for the passages', () => {
    const out = unicodeToKruti(passages.join('\n'));
    expect(out).not.toMatch(/[ऀ-ॿ-]/);
  });
});

describe('text without Hindi', () => {
  it('keeps digits, spaces and new lines', () => {
    expect(unicodeToKruti('12 \n 34')).toBe('12 \n 34');
    expect(krutiToUnicode('12 \n 34')).toBe('12 \n 34');
  });
  it('lists characters the font cannot show', () => {
    expect(krutiUnsupportedChars('SSC परीक्षा 100%')).toEqual(['S', 'C', '%']);
    expect(krutiUnsupportedChars('भारत, १२३।')).toEqual([]);
  });
  it('returns an empty string for empty input', () => {
    expect(unicodeToKruti('')).toBe('');
    expect(krutiToUnicode('')).toBe('');
  });
});
