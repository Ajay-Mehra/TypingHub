import { applyHindiKey, typeSequence } from '../hindiKeymaps';

// Kruti Dev 010 / DevLys 010 keystrokes, typed in typewriter order, give Unicode.
describe('Kruti Dev keys, typewriter order', () => {
  const cases: Array<[string, string]> = [
    // keys shared with Remington GAIL
    ['Hkkjr', 'भारत'],
    ['fdlku', 'किसान'],
    ["f'k{kk", 'शिक्षा'],
    ['fiz;', 'प्रिय'],
    ['dk;Z', 'कार्य'],
    ['dhfrZ', 'कीर्ति'],
    ['Kku', 'ज्ञान'],
    ['Jh', 'श्री'],
    ['}kjk', 'द्वारा'],
    ['lqfo/kk,Wa', 'सुविधाएँ'],
    ['vkWa[k', 'आँख'],
    // keys where Kruti Dev differs from GAIL
    ['gSA', 'है।'],
    ['AA', '॥'],
    ['i=', 'पत्र'],
    ['d`f"k', 'कृषि'],
    ['x`gLFk', 'गृहस्थ'],
    ['lM+d', 'सड़क'],
    ['fQ+Ye', 'फ़िल्म'],
    ['_f"k', 'ऋषि'],
    ['fo|ky;', 'विद्यालय'],
    ['cq)', 'बुद्ध'],
    ['nq%[k', 'दुःख'],
    ['#i;s', 'रुपये'],
    ['fpg~u', 'चिह्न'],
    ['fpfg~ur', 'चिह्नित'],
    ['o`f)', 'वृद्धि'],
    ['dsafn~jr', 'केंद्रित'],
    ['Hkkjr ,d fo\'kky ns\'k gSA', 'भारत एक विशाल देश है।'],
    ['&', '-'],
    ['-', '.'],
    ['(', ';'],
  ];

  it.each(cases)('%s → %s', (keys, expected) => {
    expect(typeSequence('krutidev', keys)).toBe(expected);
  });

  it('puts the danda on Shift+A, not on Shift+1 as GAIL does', () => {
    const state = { text: 'है', caret: 2, pendingI: false };
    expect(applyHindiKey('krutidev', state, 'KeyA', true)?.text).toBe('है।');
    expect(applyHindiKey('remington', state, 'KeyA', true)?.text).toBe('हैा');
    expect(applyHindiKey('krutidev', state, 'Digit1', true)?.text).toBe('है!');
  });

  it('has no key for ( and ), which Kruti Dev types with Alt codes', () => {
    const keys = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i));
    expect(keys.filter((k) => /[()]/.test(typeSequence('krutidev', k)))).toEqual([]);
    expect(typeSequence('krutidev', '\\|')).toBe('?द्य');
  });
});
