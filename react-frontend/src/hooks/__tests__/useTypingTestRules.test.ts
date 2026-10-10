/// <reference types="jest" />
import { act, renderHook } from '@testing-library/react';
import type React from 'react';
import { useTypingTest } from '../useTypingTest';

// The hook's editing options: off by default (the existing behaviour), and
// enforced on the change path when an exam preset sets them.
const base = {
  testName: 'Rules',
  timeLimit: 600,
  passageCategory: 'Unused',
  customPassage: 'one two three',
  qualificationCriteria: { minWpm: 30, minAccuracy: 90 },
};

const change = (value: string, inputType = 'insertText') =>
  ({ target: { value }, nativeEvent: { inputType, isComposing: false } } as unknown as React.ChangeEvent<HTMLTextAreaElement>);

const keyDown = (key: string, extra: Record<string, unknown> = {}) => {
  const event = { key, code: '', shiftKey: false, ctrlKey: false, metaKey: false, altKey: false, keyCode: 0, nativeEvent: {}, preventDefault: jest.fn(), ...extra };
  return event as unknown as React.KeyboardEvent<HTMLTextAreaElement> & { preventDefault: jest.Mock };
};

const typeAll = (result: { current: ReturnType<typeof useTypingTest> }, text: string) => {
  for (let i = 1; i <= text.length; i++) {
    act(() => { result.current.handleTypingChange(change(text.slice(0, i))); });
  }
};

const started = (config: Partial<Parameters<typeof useTypingTest>[0]> = {}) => {
  const hook = renderHook(() => useTypingTest({ ...base, ...config }));
  act(() => { hook.result.current.startTest(); });
  return hook;
};

describe('useTypingTest editing options', () => {
  beforeAll(() => {
    // jsdom has no layout; the hook paints highlights in a frame.
    window.requestAnimationFrame = (cb: FrameRequestCallback) => { cb(0); return 0; };
  });

  test('by default an earlier word can still be corrected and nothing is capped', () => {
    const { result } = started();
    typeAll(result, 'onx two');
    act(() => { result.current.handleTypingChange(change('one two', 'insertReplacementText')); });
    expect(result.current.typedText).toBe('one two');
    typeAll(result, 'one two three four');
    expect(result.current.typedText).toBe('one two three four');
  });

  test("backspaceScope 'word' refuses changes to closed words", () => {
    const { result } = started({ backspaceScope: 'word' });
    typeAll(result, 'onx tw');
    act(() => { result.current.handleTypingChange(change('onx t', 'deleteContentBackward')); });
    expect(result.current.typedText).toBe('onx t');
    act(() => { result.current.handleTypingChange(change('onx ', 'deleteContentBackward')); });
    act(() => { result.current.handleTypingChange(change('onx', 'deleteContentBackward')); });
    expect(result.current.typedText).toBe('onx ');
    act(() => { result.current.handleTypingChange(change('one ', 'insertReplacementText')); });
    expect(result.current.typedText).toBe('onx ');
  });

  test("backspaceScope 'word' blocks Delete and a Backspace over the closing space", () => {
    const { result } = started({ backspaceScope: 'word' });
    typeAll(result, 'one ');
    const area = document.createElement('textarea');
    area.value = 'one ';
    area.setSelectionRange(4, 4);
    (result.current.typingAreaRef as React.MutableRefObject<HTMLTextAreaElement | null>).current = area;
    const back = keyDown('Backspace');
    act(() => { result.current.handleKeyDown(back); });
    expect(back.preventDefault).toHaveBeenCalled();
    const del = keyDown('Delete');
    act(() => { result.current.handleKeyDown(del); });
    expect(del.preventDefault).toHaveBeenCalled();
    area.value = 'one tw';
    area.setSelectionRange(6, 6);
    const inside = keyDown('Backspace');
    act(() => { result.current.handleKeyDown(inside); });
    expect(inside.preventDefault).not.toHaveBeenCalled();
  });

  test('capAtPassageEnd stops input after the last passage word', () => {
    const { result } = started({ capAtPassageEnd: true });
    typeAll(result, 'one two three four');
    expect(result.current.typedText).toBe('one two three ');
  });

  test('arrow keys are blocked unless the exam allows them', () => {
    const blocked = started();
    const left = keyDown('ArrowLeft');
    act(() => { blocked.result.current.handleKeyDown(left); });
    expect(left.preventDefault).toHaveBeenCalled();
    const allowed = started({ allowArrowKeys: true });
    const right = keyDown('ArrowRight');
    act(() => { allowed.result.current.handleKeyDown(right); });
    expect(right.preventDefault).not.toHaveBeenCalled();
  });

  test('passagesReady and getPassageContent report the normalised passage', () => {
    const { result } = started();
    expect(result.current.passagesReady).toBe(true);
    expect(result.current.getPassageContent()).toBe('one two three');
  });
});
