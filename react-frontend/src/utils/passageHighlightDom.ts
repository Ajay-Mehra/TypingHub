import type { PassageHighlight } from '../typing/alignmentTypes';

export interface PassageWord {
  element: HTMLSpanElement;
  start: number;
  text: string;
  clusters?: Array<[number, number]>;
}

const highlightClass = {
  correct: 'correct-char',
  error: 'incorrect-char',
  none: '',
};

// Keep matras, signs and halant-linked consonants together so colouring
// individual letters never splits a Devanagari glyph across elements.
function clusterRanges(text: string): Array<[number, number]> {
  const ranges: Array<[number, number]> = [];
  let start = 0;
  for (let i = 1; i < text.length; i++) {
    const ch = text[i];
    const prev = text[i - 1];
    if (!/\p{M}/u.test(ch) && ch !== '\u200C' && ch !== '\u200D' &&
        prev !== '\u094D' && prev !== '\u200D') {
      ranges.push([start, i]);
      start = i;
    }
  }
  ranges.push([start, text.length]);
  return ranges;
}

function paintWholeWord(word: PassageWord, state: PassageHighlight) {
  const colour = highlightClass[state];
  const className = colour ? `word ${colour}` : 'word';
  if (word.element.className !== className) word.element.className = className;
  if (word.element.firstElementChild) word.element.textContent = word.text;
}

export function clearWordHighlight(word: PassageWord) {
  paintWholeWord(word, 'none');
}

export function paintWordHighlight(word: PassageWord, highlights: PassageHighlight[], previous: PassageHighlight[]) {
  const first = highlights[word.start] || 'none';
  let changed = false;
  let uniform = true;
  for (let i = word.start; i < word.start + word.text.length; i++) {
    const current = highlights[i] || 'none';
    if (current !== (previous[i] || 'none')) changed = true;
    if (current !== first) uniform = false;
  }
  if (!changed) return;

  // Completed words normally have one colour. Mixed words only need one
  // span per coloured run, so typing a whole passage stays compact.
  if (uniform) {
    paintWholeWord(word, first);
    return;
  }

  const fragment = document.createDocumentFragment();
  const clusters = word.clusters ??= clusterRanges(word.text);
  let runStart = 0;
  let runState: PassageHighlight = 'none';
  const appendRun = (end: number) => {
    if (end === runStart) return;
    const text = word.text.slice(runStart, end);
    if (runState === 'none') {
      fragment.append(text);
    } else {
      const span = document.createElement('span');
      span.className = `passage-char ${highlightClass[runState]}`;
      span.textContent = text;
      fragment.appendChild(span);
    }
  };

  for (const [start, end] of clusters) {
    // A cluster is red if any unit is wrong, and green when all units match.
    let state: PassageHighlight = highlights[word.start + start] || 'none';
    for (let i = start + 1; i < end && state !== 'error'; i++) {
      const next = highlights[word.start + i] || 'none';
      if (next === 'error') state = 'error';
      else if (next !== state) state = 'none';
    }
    if (state !== runState) {
      appendRun(start);
      runStart = start;
      runState = state;
    }
  }
  appendRun(word.text.length);
  if (word.element.className !== 'word') word.element.className = 'word';
  word.element.replaceChildren(fragment);
}
