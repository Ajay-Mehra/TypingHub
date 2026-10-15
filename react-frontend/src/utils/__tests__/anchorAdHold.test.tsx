import React, { useRef } from 'react';
import { act, render } from '@testing-library/react';
import { anchorHeld, useAnchorAdHold, ANCHOR_HOLD_CLASS } from '../anchorAdHold';

test('the anchor waits while the test is on screen, running or showing its report', () => {
  expect(anchorHeld({ running: false, reportOpen: false, testOnScreen: true })).toBe(true);
  expect(anchorHeld({ running: true, reportOpen: false, testOnScreen: false })).toBe(true);
  expect(anchorHeld({ running: false, reportOpen: true, testOnScreen: false })).toBe(true);
  expect(anchorHeld({ running: false, reportOpen: false, testOnScreen: false })).toBe(false);
});

describe('useAnchorAdHold', () => {
  let callback: (entries: Array<{ isIntersecting: boolean }>) => void = () => {};
  const original = (window as any).IntersectionObserver;
  beforeEach(() => {
    (window as any).IntersectionObserver = class {
      constructor(cb: typeof callback) { callback = cb; }
      observe() {}
      disconnect() {}
    };
  });
  afterEach(() => { (window as any).IntersectionObserver = original; });

  const Engine = ({ running }: { running: boolean }) => {
    const ref = useRef<HTMLDivElement>(null);
    useAnchorAdHold(ref, running, false);
    return <div ref={ref} className="typing-test-container" />;
  };

  test('released only after scrolling past an idle test, and on unmount', () => {
    const { rerender, unmount } = render(<Engine running={false} />);
    expect(document.body.classList.contains(ANCHOR_HOLD_CLASS)).toBe(true);
    act(() => callback([{ isIntersecting: false }]));
    expect(document.body.classList.contains(ANCHOR_HOLD_CLASS)).toBe(false);
    rerender(<Engine running={true} />);
    expect(document.body.classList.contains(ANCHOR_HOLD_CLASS)).toBe(true);
    unmount();
    expect(document.body.classList.contains(ANCHOR_HOLD_CLASS)).toBe(false);
  });
});
