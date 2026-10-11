import { buildDrill, focusShare } from '../dynamicDrill';
import { keyIdForChar } from '../fingers';
import { strokesForText } from '../../components/course/courseContent';

const WORDS = [
  'glad', 'flash', 'half', 'dash', 'shall', 'sad', 'lad', 'ask', 'fall', 'hall', 'gash', 'jag', 'lag',
  'the', 'type', 'quite', 'write', 'zebra', 'quiz', 'Delhi', "don't", 'well-known', 'a', 'as', 'all',
];
const HOME = 'asdfghjkl;'.split('');

describe('buildDrill', () => {
  it('is deterministic for the same seed and changes with the seed', () => {
    const opts = { track: 'english' as const, focusKeys: ['g', 'h'], allowedKeys: HOME, words: WORDS, length: 30 };
    const a = buildDrill({ ...opts, seed: 7 });
    const b = buildDrill({ ...opts, seed: 7 });
    const c = buildDrill({ ...opts, seed: 8 });
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(a.split(' ')).toHaveLength(30);
  });

  it('uses only allowed keys and puts a focus key in at least half the words', () => {
    for (let seed = 0; seed < 25; seed += 1) {
      const text = buildDrill({ track: 'english', focusKeys: ['g'], allowedKeys: HOME, words: WORDS, seed, length: 24 });
      for (const ch of text) {
        const id = keyIdForChar(ch);
        expect(id === 'space' || HOME.includes(id as string)).toBe(true);
      }
      expect(focusShare(text, ['g'])).toBeGreaterThanOrEqual(0.5);
      expect(text).not.toMatch(/^ | $|  /);
    }
  });

  it("allows every tracked key with 'all' and skips characters no key types", () => {
    const text = buildDrill({ track: 'english', focusKeys: ['q'], allowedKeys: 'all', words: [...WORDS, 'café', 'naïve'], seed: 'x', length: 40 });
    expect(text).not.toMatch(/café|naïve/);
    expect(focusShare(text, ['q'])).toBeGreaterThanOrEqual(0.5);
  });

  it('returns an empty drill when nothing fits', () => {
    expect(buildDrill({ track: 'english', focusKeys: ['g'], allowedKeys: ['f', 'j'], words: WORDS, seed: 1, length: 10 })).toBe('');
  });

  it('works without focus keys and avoids the same word twice in a row', () => {
    const text = buildDrill({ track: 'english', focusKeys: [], allowedKeys: HOME, words: WORDS, seed: 3, length: 30 });
    const words = text.split(' ');
    expect(words).toHaveLength(30);
    for (let i = 1; i < words.length; i += 1) expect(words[i]).not.toBe(words[i - 1]);
  });

  it('judges Hindi words by the US keys that type them', () => {
    const keysOf = (w: string) => strokesForText(w, 'remington').flatMap((s) => s.keys);
    // d = क, j = र, k = ा, l = स, s = े, f = ि (Remington GAIL)
    const allowed = ['d', 'j', 'k', 'l', 's', 'f'];
    const text = buildDrill({ track: 'hindi-remington', focusKeys: ['l'], allowedKeys: allowed, words: ['कर', 'कार', 'सार', 'से', 'किरा', 'पानी', 'जल'], seed: 2, length: 20, keysOf });
    const words = text.split(' ');
    expect(words.every((w) => ['कर', 'कार', 'सार', 'से', 'किरा'].includes(w))).toBe(true);
    expect(focusShare(text, ['l'], keysOf)).toBeGreaterThanOrEqual(0.5);
  });
});
