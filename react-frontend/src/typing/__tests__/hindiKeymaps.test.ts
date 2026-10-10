import { applyHindiKey, isDevanagariText, typeSequence } from '../hindiKeymaps';

describe('Remington (GAIL), typewriter order', () => {
  const cases: Array<[string, string]> = [
    ['dey', 'कमल'],
    ['Hkkjr', 'भारत'],
    ['ljdkj', 'सरकार'],
    ['vkt', 'आज'],
    ['vkSj', 'और'],
    ['esa', 'में'],
    ['gS', 'है'],
    ['Hkh', 'भी'],
    ['dksbZ', 'कोई'],
    // ि before its consonant
    ['fdlku', 'किसान'],
    ['fgUnh', 'हिन्दी'],
    ['fLFkfr', 'स्थिति'],
    ["f'k{kk", 'शिक्षा'],
    ['fiz;', 'प्रिय'],
    // reph after its syllable
    ['dk;Z', 'कार्य'],
    ['/keZ', 'धर्म'],
    ['deksZa', 'कर्मों'],
    ['dhfrZ', 'कीर्ति'],
    // conjunct keys and punctuation
    ['Kku', 'ज्ञान'],
    ['Jh', 'श्री'],
    ['(', 'त्र'],
    ['jk"V!', 'राष्ट।'],
    ['!!', '॥'],
  ];

  it.each(cases)('%s → %s', (keys, expected) => {
    expect(typeSequence('remington', keys)).toBe(expected);
  });

  it('turns a half letter into the full letter with ा', () => {
    expect(typeSequence('remington', '[k')).toBe('ख');
    expect(typeSequence('remington', '.k')).toBe('ण');
  });

  // ॅ then ं makes ँ; after ए and आ the ॅ has already made ऍ and ऑ.
  it.each([
    [',Wa', 'एँ'],
    [',aW', 'एँ'],
    ['vkWa', 'आँ'],
    ['vkWa[k', 'आँख'],
    ['lqfo/kk,Wa', 'सुविधाएँ'],
    ['xkWao', 'गाँव'],
    [',W', 'ऍ'],
    ['vkWuykbu', 'ऑनलाइन'],
  ])('chandrabindu: %s → %s', (keys, expected) => {
    expect(typeSequence('remington', keys)).toBe(expected);
  });

  // A halant or nukta typed after the consonant goes in front of a ि placed
  // before it, and a halant keeps ि waiting for the next consonant.
  it.each([
    ['fpfg+ur', 'चिह्नित'],
    ['o=fn+/k', 'वृद्धि'],
    ['dsafn+jr', 'केंद्रित'],
    ['fT`k', 'ज़ि'],
    ['T`k', 'ज़'],
    ['fQ`Ye', 'फ़िल्म'],
    ['fLFkfr', 'स्थिति'],
  ])('typewriter ि with halant or nukta: %s → %s', (keys, expected) => {
    expect(typeSequence('remington', keys)).toBe(expected);
  });

  it('keeps ि pending after an explicit halant', () => {
    const state = { text: 'चिहि', caret: 4, pendingI: false };
    expect(applyHindiKey('remington', state, 'Equal', true)).toEqual({ text: 'चिह्ि', caret: 5, pendingI: true });
  });
});

describe('Inscript, phonetic order', () => {
  const cases: Array<[string, string]> = [
    ['kfmev', 'किसान'],
    ['Yejl', 'भारत'],
    ['ufvdor', 'हिन्दी'],
    ['kejd/', 'कार्य'],
    ['%ev', 'ज्ञान'],
    ['>', '।'],
  ];

  it.each(cases)('%s → %s', (keys, expected) => {
    expect(typeSequence('inscript', keys)).toBe(expected);
  });
});

describe('applyHindiKey', () => {
  it('leaves unmapped keys and the system layout to the browser', () => {
    const state = { text: '', caret: 0, pendingI: false };
    expect(applyHindiKey('remington', state, 'Enter', false)).toBeNull();
    expect(applyHindiKey('system', state, 'KeyD', false)).toBeNull();
  });

  it('inserts at the caret, not only at the end', () => {
    const state = { text: 'कल', caret: 1, pendingI: false };
    expect(applyHindiKey('remington', state, 'KeyE', false)).toEqual({ text: 'कमल', caret: 2, pendingI: false });
  });
});

describe('isDevanagariText', () => {
  it('tells Hindi passages from English ones', () => {
    expect(isDevanagariText('भारत एक देश है।')).toBe(true);
    expect(isDevanagariText('India is a country.')).toBe(false);
  });
});
