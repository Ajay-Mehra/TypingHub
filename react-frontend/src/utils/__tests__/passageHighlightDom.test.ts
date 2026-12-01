import { clearWordHighlight, paintWordHighlight, PassageWord } from '../passageHighlightDom';
import type { PassageHighlight } from '../../typing/alignmentTypes';

function makeWord(text: string, start = 0): PassageWord {
  const element = document.createElement('span');
  element.className = 'word';
  element.textContent = text;
  return { element, start, text };
}

it('paints only changed runs, preserves the word, and clears it on backspace or restart', () => {
  const word = makeWord('story', 2);
  const partial: PassageHighlight[] = ['none', 'none', 'correct', 'correct', 'error', 'none', 'none'];
  paintWordHighlight(word, partial, []);
  expect(word.element.textContent).toBe('story');
  expect(word.element.querySelector('.correct-char')?.textContent).toBe('st');
  expect(word.element.querySelector('.incorrect-char')?.textContent).toBe('o');
  expect(word.element.children.length).toBe(2);
  const firstRun = word.element.firstElementChild;
  paintWordHighlight(word, [...partial], partial);
  expect(word.element.firstElementChild).toBe(firstRun);

  const complete: PassageHighlight[] = ['none', 'none', 'correct', 'correct', 'correct', 'correct', 'correct'];
  paintWordHighlight(word, complete, partial);
  expect(word.element.className).toBe('word correct-char');
  expect(word.element.children.length).toBe(0);
  paintWordHighlight(word, partial, complete);
  expect(word.element.querySelector('.incorrect-char')?.textContent).toBe('o');

  clearWordHighlight(word);
  expect(word.element.className).toBe('word');
  expect(word.element.textContent).toBe('story');
  expect(word.element.children.length).toBe(0);
});

it('colours a Devanagari conjunct together when some code units are still untyped', () => {
  const word = makeWord('कक्षा');
  const partial: PassageHighlight[] = ['correct', 'correct', 'correct', 'none', 'none'];
  paintWordHighlight(word, partial, []);
  expect(word.element.querySelector('.correct-char')?.textContent).toBe('क');
  expect(word.element.lastChild?.textContent).toBe('क्षा');

  paintWordHighlight(word, ['correct', 'correct', 'correct', 'error', 'none'], partial);
  expect(word.element.querySelector('.incorrect-char')?.textContent).toBe('क्षा');
  expect(word.element.textContent).toBe('कक्षा');
});
