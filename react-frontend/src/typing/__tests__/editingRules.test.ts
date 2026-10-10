/// <reference types="jest" />
import { closedWordsPrefix, countTypedWords, exceedsWordCap, keepsClosedWords } from '../editingRules';

describe('editing rules', () => {
  test('closed words are everything up to the last space', () => {
    expect(closedWordsPrefix('')).toBe('');
    expect(closedWordsPrefix('abc')).toBe('');
    expect(closedWordsPrefix('one two')).toBe('one ');
    expect(closedWordsPrefix('one two ')).toBe('one two ');
  });

  test('within-word Backspace keeps every closed word', () => {
    expect(keepsClosedWords('one tw', 'one t')).toBe(true); // inside the current word
    expect(keepsClosedWords('one t', 'one ')).toBe(true); // back to the word start
    expect(keepsClosedWords('one ', 'one')).toBe(false); // the space that closed "one"
    expect(keepsClosedWords('one two', 'onx two')).toBe(false); // an earlier word
    expect(keepsClosedWords('one two', 'one twoo')).toBe(true); // typing on
    expect(keepsClosedWords('abc', '')).toBe(true); // first word, nothing closed yet
  });

  test('typed words ignore repeated spaces', () => {
    expect(countTypedWords('')).toBe(0);
    expect(countTypedWords('  one   two ')).toBe(2);
  });

  test('the cap refuses only a word beyond the passage', () => {
    expect(exceedsWordCap('one two', 'one two ', 2)).toBe(false); // a trailing space is harmless
    expect(exceedsWordCap('one two ', 'one two x', 2)).toBe(true);
    expect(exceedsWordCap('one tw', 'one two', 2)).toBe(false); // finishing the last word
    expect(exceedsWordCap('one two three', 'one two thre', 2)).toBe(false); // deleting is always allowed
    expect(exceedsWordCap('', 'a', 0)).toBe(false); // no passage: no cap
  });
});
