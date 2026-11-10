import React from 'react';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { useTypingTest } from '../useTypingTest';
import { rssbPracticePreset } from '../../data/rssbPracticePreset';
import { rajasthanHighCourtPracticePreset } from '../../data/rajasthanHighCourtPracticePreset';

const base = {
  testName: 'Correction fixture', passageCategory: 'Fixture', timeLimit: 600,
  customPassage: 'Ordinary English practice text for a long typing attempt. '.repeat(40),
  qualificationCriteria: { minWpm: 28, minAccuracy: 85 },
};
type Config = Parameters<typeof useTypingTest>[0];
let current: ReturnType<typeof useTypingTest>;
function Fixture({ config }: { config: Config }) {
  current = useTypingTest(config);
  return <><button onClick={() => current.startTest()}>Start</button>
    <button onClick={() => current.restartTest()}>Restart</button>
    <textarea aria-label="Typing" ref={current.typingAreaRef} value={current.typedText}
      onChange={current.handleTypingChange} onKeyDown={current.handleKeyDown} /></>;
}
function setup(overrides: Partial<Config> = {}, restricted = true) {
  render(<Fixture config={{ ...base, ...(restricted ? rssbPracticePreset : {}), ...overrides }} />);
  fireEvent.click(screen.getByText('Start'));
  return screen.getByRole('textbox') as HTMLTextAreaElement;
}
function input(area: HTMLTextAreaElement, value: string, inputType = 'insertText', isComposing = false) {
  fireEvent.input(area, { target: { value }, inputType, isComposing });
}
afterEach(cleanup);

test('current-word corrections work; Space commits the word and Backspace cannot remove it', () => {
  const area = setup(); input(area, 'one two');
  area.setSelectionRange(7, 7);
  expect(fireEvent.keyDown(area, { key: 'Backspace', code: 'Backspace' })).toBe(true);
  input(area, 'one tw', 'deleteContentBackward'); expect(area.value).toBe('one tw');
  input(area, 'one '); area.setSelectionRange(4, 4);
  expect(fireEvent.keyDown(area, { key: 'Backspace', code: 'Backspace' })).toBe(false);
  expect(current.typedText).toBe('one ');
});

test.each(['deleteContentBackward', 'deleteWordBackward', 'historyUndo', 'insertReplacementText'])('%s cannot rewrite completed words without keydown', inputType => {
  const area = setup(); input(area, 'one two');
  input(area, 'changed two', inputType); expect(current.typedText).toBe('one two');
  input(area, 'on', inputType); expect(current.typedText).toBe('one two');
});

test('selection and Delete can correct the active word but not a previous word', () => {
  const area = setup(); input(area, 'one two');
  area.setSelectionRange(0, 3);
  expect(fireEvent.keyDown(area, { key: 'Delete', code: 'Delete' })).toBe(false);
  expect(fireEvent.keyDown(area, { key: 'x', code: 'KeyX' })).toBe(false);
  input(area, 'x two'); expect(current.typedText).toBe('one two');
  area.setSelectionRange(4, 7);
  expect(fireEvent.keyDown(area, { key: 'Delete', code: 'Delete' })).toBe(true);
  input(area, 'one ', 'deleteContentForward'); expect(current.typedText).toBe('one ');
});

test('Enter commits a separator and phone newlines follow the same word lock', () => {
  const area = setup(); input(area, 'one'); area.setSelectionRange(3, 3);
  fireEvent.keyDown(area, { key: 'Enter', code: 'Enter' }); expect(current.typedText).toBe('one ');
  input(area, 'one two\n'); expect(current.typedText).toBe('one two ');
  input(area, 'one two', 'deleteContentBackward'); expect(current.typedText).toBe('one two ');
});

test('Hindi IME may compose the current word but cannot revise a committed prefix', () => {
  const area = setup({ defaultLanguage: 'hindi', hindiLayout: 'remington', customPassage: 'एक नया अभ्यास पाठ है। '.repeat(50) });
  input(area, 'एक न', 'insertCompositionText', true);
  input(area, 'एक नया', 'insertCompositionText', true); expect(current.typedText).toBe('एक नया');
  input(area, 'दो नया', 'insertCompositionText', true); expect(current.typedText).toBe('एक नया');
});

test.each(['krutidev', 'remington', 'inscript'] as const)('%s emulation cannot edit behind the committed boundary', hindiLayout => {
  const area = setup({ defaultLanguage: 'hindi', hindiLayout, customPassage: 'एक नया अभ्यास पाठ है। '.repeat(50) });
  input(area, 'एक दो'); area.setSelectionRange(0, 0);
  fireEvent.keyDown(area, { key: 'a', code: 'KeyA' }); expect(current.typedText).toBe('एक दो');
  area.setSelectionRange(5, 5);
  fireEvent.keyDown(area, { key: 'a', code: 'KeyA' });
  expect(current.typedText.startsWith('एक ')).toBe(true); expect(current.typedText).not.toBe('एक दो');
});

test('reset clears the lock and a fixed policy cannot be switched off', () => {
  const area = setup(); input(area, 'one two ');
  current.handleBackspaceSettingChange({ target: { value: 'disabled' } } as React.ChangeEvent<HTMLSelectElement>);
  expect(current.backspaceEnabled).toBe(true);
  fireEvent.click(screen.getByText('Restart')); fireEvent.click(screen.getByText('Start'));
  input(area, 'new'); expect(current.typedText).toBe('new');
});

test('other exams retain unrestricted Backspace, including after a space', () => {
  const area = setup({}, false); input(area, 'one '); area.setSelectionRange(4, 4);
  expect(fireEvent.keyDown(area, { key: 'Backspace', code: 'Backspace' })).toBe(true);
  input(area, 'one', 'deleteContentBackward'); expect(current.typedText).toBe('one');
});

test('fully disabled correction still rejects Delete and software deletions', () => {
  const area = setup({ disableBackspace: true }, false); input(area, 'one two'); area.setSelectionRange(4, 5);
  expect(fireEvent.keyDown(area, { key: 'Delete', code: 'Delete' })).toBe(false);
  input(area, 'one wo', 'deleteContentForward'); expect(current.typedText).toBe('one two');
});

test('a rejected cross-boundary deletion does not inflate correction counts', async () => {
  const area = setup(); input(area, 'one two'); area.setSelectionRange(7, 7);
  fireEvent.keyDown(area, { key: 'Backspace', code: 'Backspace' });
  input(area, 'on', 'deleteContentBackward');
  input(area, 'one twox');
  await waitFor(() => expect(current.typingStats.backspaces).toBe(0));
  input(area, 'one two', 'deleteContentBackward');
  await waitFor(() => expect(current.typingStats.backspaces).toBe(1));
});

test('fully disabled correction cannot replace a selection through Enter', () => {
  const area = setup({ disableBackspace: true }); input(area, 'one two'); area.setSelectionRange(4, 7);
  fireEvent.keyDown(area, { key: 'Enter', code: 'Enter' });
  expect(current.typedText).toBe('one two');
});

test('Rajasthan HC blocks Delete and Enter while allowing current-word Backspace', () => {
  const area = setup(rajasthanHighCourtPracticePreset);
  input(area, 'one two'); area.setSelectionRange(4, 5);
  expect(fireEvent.keyDown(area, { key: 'Delete', code: 'Delete' })).toBe(false);
  input(area, 'one wo', 'deleteContentForward'); expect(current.typedText).toBe('one two');
  fireEvent.keyDown(area, { key: 'Enter', code: 'Enter' }); expect(current.typedText).toBe('one two');
  input(area, 'one two\n', 'insertParagraph'); expect(current.typedText).toBe('one two');
  area.setSelectionRange(7, 7);
  expect(fireEvent.keyDown(area, { key: 'Backspace', code: 'Backspace' })).toBe(true);
  input(area, 'one tw', 'deleteContentBackward'); expect(current.typedText).toBe('one tw');
  area.setSelectionRange(0, 0); fireEvent.keyDown(area, { key: 'x', code: 'KeyX' });
  expect(current.typedText).toBe('one tw');
});

test('Rajasthan HC scores a second pass as retyping, not unrelated extra words', async () => {
  const passage = 'Calm days bring clear thoughts and patient work.';
  const words = passage.split(' ');
  const area = setup({ ...rajasthanHighCourtPracticePreset, customPassage: passage });
  let typed = '';
  // Real typing commits small spans; the existing bulk-input guard remains on.
  for (const word of [...words, ...words]) { typed += word + ' '; input(area, typed); }
  await waitFor(() => expect(current.typingStats.correctWords).toBe(words.length * 2));
  expect(current.typingStats.incorrectWords).toBe(0);
});
