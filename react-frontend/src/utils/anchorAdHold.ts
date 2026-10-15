import { RefObject, useEffect, useState } from 'react';

// AdSense anchor ads (the thin bar at the screen edge) on pages with a typing
// test (owner, 15 Oct 2026): never while the test is on screen, running or
// showing its report; once the visitor has scrolled past the test, the bar
// may show. index.css hides the anchor with display:none while
// body.th-anchor-hold is set, so an anchor that has not been filled yet is
// not filled there (AdSense does not fill a box with no size).

export const ANCHOR_HOLD_CLASS = 'th-anchor-hold';

export const anchorHeld = (state: { running: boolean; reportOpen: boolean; testOnScreen: boolean }): boolean =>
  state.running || state.reportOpen || state.testOnScreen;

export const useAnchorAdHold = (testRef: RefObject<Element | null>, running: boolean, reportOpen: boolean): void => {
  // Assume the test is on screen until the observer says otherwise: test
  // pages open with the test at the top.
  const [testOnScreen, setTestOnScreen] = useState(true);

  useEffect(() => {
    const el = testRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => setTestOnScreen(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, [testRef]);

  const held = anchorHeld({ running, reportOpen, testOnScreen });
  useEffect(() => {
    document.body.classList.toggle(ANCHOR_HOLD_CLASS, held);
  }, [held]);

  // Leaving the page (or the engine unmounting) releases the hold.
  useEffect(() => () => document.body.classList.remove(ANCHOR_HOLD_CLASS), []);
};
