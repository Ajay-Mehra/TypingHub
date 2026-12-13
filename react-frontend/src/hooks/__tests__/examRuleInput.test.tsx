import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { useTypingTest } from '../useTypingTest';
import { applyReviewedExamRules, REVIEWED_EXAM_BANKS } from '../../data/examRuntimeRules';
import { CSIR_JSA_PRACTICE_TARGETS } from '../../utils/csirJsaPractice';

type Config = Parameters<typeof useTypingTest>[0];
let current: ReturnType<typeof useTypingTest>;
function Fixture({ config }: { config: Config }) {
  current = useTypingTest(config);
  return <><button onClick={current.startTest}>Start</button><button onClick={current.restartTest}>Restart</button>
    <textarea aria-label="Typing" ref={current.typingAreaRef} value={current.typedText}
      onChange={current.handleTypingChange} onKeyDown={current.handleKeyDown} /></>;
}
function setup(category: string, extra: Partial<Config> = {}) {
  const rules = applyReviewedExamRules({ passageCategory: category });
  render(<Fixture config={{ testName: 'Input fixture', timeLimit: 600,
    qualificationCriteria: { minWpm: 35, minAccuracy: 95 }, ...rules,
    customPassage: 'One small reference for an input behavior test. '.repeat(40), ...extra }} />);
  fireEvent.click(screen.getByText('Start'));
  return screen.getByRole('textbox') as HTMLTextAreaElement;
}
function input(area: HTMLTextAreaElement, value: string, inputType = 'insertText') {
  fireEvent.input(area, { target: { value }, inputType });
}
afterEach(cleanup);

test.each(REVIEWED_EXAM_BANKS.map(pair => [...pair]))('free/paid own-bank rule parity: %s / %s', (free, paid) => {
  const a = applyReviewedExamRules({ passageCategory: free }), b = applyReviewedExamRules({ passageCategory: paid });
  const { passageCategory: ignoredA, ...freeRules } = a, { passageCategory: ignoredB, ...paidRules } = b;
  expect(freeRules).toEqual(paidRules); expect(a.strictPassageCategory).toBe(true);
});
test('unreviewed, custom and normal banks preserve their existing settings', () => {
  const normal = { passageCategory: 'Number Typing Test', disableBackspace: false };
  expect(applyReviewedExamRules(normal)).toBe(normal);
  const custom = { passageCategory: 'SSC CHSL', customPassage: 'My private own exercise' };
  expect(applyReviewedExamRules(custom)).toBe(custom);
});
test.each(['SSC CHSL', 'SSC CGL'])('%s supports navigation, correcting an older word and paragraph keys', category => {
  const area = setup(category); input(area, 'one two '); area.setSelectionRange(4, 4);
  expect(fireEvent.keyDown(area, { key: 'ArrowLeft' })).toBe(true);
  expect(fireEvent.keyDown(area, { key: 'Home' })).toBe(true);
  input(area, 'ONE two ', 'insertReplacementText'); expect(area.value).toBe('ONE two ');
  area.setSelectionRange(area.value.length, area.value.length);
  fireEvent.keyDown(area, { key: 'Tab' }); expect(area.value).toBe('ONE two \t');
  area.setSelectionRange(area.value.length, area.value.length);
  fireEvent.keyDown(area, { key: 'Enter' }); expect(area.value).toBe('ONE two \t\n');
});
test('Delhi High Court practice permits Backspace after Space and old-word navigation', () => {
  const area = setup('Delhi High Court'); input(area, 'one '); area.setSelectionRange(4, 4);
  expect(fireEvent.keyDown(area, { key: 'Backspace' })).toBe(true);
  input(area, 'one', 'deleteContentBackward'); expect(area.value).toBe('one');
  expect(fireEvent.keyDown(area, { key: 'ArrowLeft' })).toBe(true);
});
test.each(['MP High Court', 'MP High Court Course'])('%s locks Remington and screen mode, permits only tail Backspace and caps 350 words', category => {
  const area = setup(category, { defaultLanguage: 'hindi', hindiMinWpm: 35, hindiLayout: 'remington',
    customPassage: 'एक अभ्यास के लिए वाक्य है। '.repeat(80) });
  expect(current.hindiLayout).toBe('remington');
  expect(current.examMode).toBe('Screen Typing');
  input(area, 'एक दो ');
  area.setSelectionRange(0, 2);
  for (const key of ['Delete', 'ArrowLeft', 'Home']) expect(fireEvent.keyDown(area, { key })).toBe(false);
  expect(fireEvent.keyDown(area, { key: 'Backspace', ctrlKey: true })).toBe(false);
  input(area, 'एक ', 'deleteWordBackward');
  input(area, 'नई दो ', 'insertReplacementText');
  expect(area.value).toBe('एक दो ');
  area.setSelectionRange(0, 2);
  expect(fireEvent.keyDown(area, { key: 'Backspace' })).toBe(true);
  expect(area.selectionStart).toBe(area.value.length);
  input(area, 'एक दो', 'deleteContentBackward');
  expect(area.value).toBe('एक दो');
  input(area, 'एक दो ');
  for (let i = 0; i < 58; i++) input(area, area.value + 'एक '.repeat(6));
  expect(area.value.trim().split(/\s+/u)).toHaveLength(350);
  input(area, area.value + 'अतिरिक्त');
  expect(area.value.trim().split(/\s+/u)).toHaveLength(350);
});
test('RRB cannot bypass no-editing by Delete, navigation, replacement or undo', () => {
  const area = setup('RRB NTPC'); input(area, 'one two'); area.setSelectionRange(0, 3);
  for (const key of ['Backspace', 'Delete', 'ArrowLeft', 'Home']) expect(fireEvent.keyDown(area, { key })).toBe(false);
  for (const inputType of ['deleteContentBackward', 'historyUndo', 'insertReplacementText']) {
    input(area, 'new two', inputType); expect(area.value).toBe('one two');
  }
});
test.each(['AP Court Typist', 'AP Court Typist Course'])('%s uses continuous paper typing with a 450-word cap', category => {
  const area = setup(category);
  expect(current.examMode).toBe('Paper Typing');
  for (const key of ['Backspace', 'Delete', 'ArrowLeft', 'Enter']) {
    expect(fireEvent.keyDown(area, { key })).toBe(false);
  }
  expect(fireEvent.keyDown(area, { key: 'v', ctrlKey: true })).toBe(false);
  for (let i = 1; i <= 75; i++) input(area, 'one '.repeat(i * 6));
  expect(area.value).toBe('one '.repeat(450));
  input(area, area.value + 'next');
  expect(area.value).toBe('one '.repeat(450));
});
test.each(['english', 'hindi'] as const)('UPSSSC %s two-word window never retreats after repeated deletion', language => {
  const area = setup('UPSSSC Junior Assistant', { defaultLanguage: language, hindiMinWpm: 25,
    ...(language === 'hindi' ? { customPassage: 'एक अपना अभ्यास है। '.repeat(50) } : {}) });
  const [one, two, three] = language === 'hindi' ? ['एक', 'दो', 'तीन'] : ['one', 'two', 'three'];
  input(area, `${one} ${two} ${three}`);
  input(area, `${one} ${two} `, 'deleteContentBackward');
  input(area, `${one} `, 'deleteWordBackward'); expect(area.value).toBe(`${one} `);
  // A moving boundary based only on the remaining text would now unlock one.
  input(area, '', 'historyUndo'); expect(area.value).toBe(`${one} `);
  area.setSelectionRange(0, one.length);
  expect(fireEvent.keyDown(area, { key: 'Delete' })).toBe(false);
  input(area, `other `, 'insertCompositionText'); expect(area.value).toBe(`${one} `);
  input(area, `${one} changed`); expect(area.value).toBe(`${one} changed`);
  fireEvent.click(screen.getByText('Restart')); fireEvent.click(screen.getByText('Start'));
  input(area, 'new'); expect(area.value).toBe('new');
});
test('UPSSSC previous-word replacement works while older committed words remain immutable', () => {
  const area = setup('UPSSSC Junior Assistant'); input(area, 'one two three');
  input(area, 'one TWO three', 'insertReplacementText'); expect(area.value).toBe('one TWO three');
  input(area, 'ONE TWO three', 'insertReplacementText'); expect(area.value).toBe('one TWO three');
});
test.each(CSIR_JSA_PRACTICE_TARGETS.filter(t => t.settings).map(t => [t.id, t.settings] as const))('%s implements its named lab keys and format', (_id, settings) => {
  const area = setup('CSIR JSA', settings); input(area, 'one two'); area.setSelectionRange(7, 7);
  expect(current.examMode).toBe(settings!.defaultExamMode);
  expect(fireEvent.keyDown(area, { key: 'Backspace' })).toBe(!settings!.disableBackspace);
  input(area, 'one tw', 'deleteContentBackward');
  expect(area.value).toBe(settings!.disableBackspace ? 'one two' : 'one tw');
  expect(settings!.evaluation?.profile).toMatchObject({ kind: 'allowance', allowancePct: _id.endsWith('-7') ? 7 : 5 });
});
