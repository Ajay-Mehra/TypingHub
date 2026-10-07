import { KeyboardEvent as ReactKeyboardEvent, RefObject, useEffect } from 'react';

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  '[tabindex]:not([tabindex="-1"])'
].join(',');

/**
 * Keyboard behaviour every modern dialog has:
 * - the cursor starts in the first field when it opens;
 * - Tab and Shift+Tab stay inside the dialog instead of wandering into the
 *   page behind the overlay;
 * - when it closes, focus goes back to whatever opened it.
 */
export const useDialogFocus = (containerRef: RefObject<HTMLElement | null>, isOpen: boolean) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const opener = document.activeElement as HTMLElement | null;

    const visible = (el: HTMLElement) => el.getClientRects().length > 0;
    const focusables = () => {
      const node = containerRef.current;
      return node ? Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(visible) : [];
    };

    // Effects run after the dialog is in the DOM, so focus can move now; no
    // animation frame (frames are paused in background tabs).
    const node = containerRef.current;
    if (node && !node.contains(document.activeElement)) {
      const firstField = node.querySelector<HTMLElement>('input:not([disabled]):not([type="hidden"])');
      (firstField || focusables()[0])?.focus();
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const list = focusables();
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      const active = document.activeElement;
      const inside = containerRef.current?.contains(active);
      if (e.shiftKey && (active === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (opener && document.contains(opener)) opener.focus();
    };
  }, [containerRef, isOpen]);
};

/** True while Caps Lock is on, read from a key event on a password field. */
export const capsLockFrom = (e: ReactKeyboardEvent<HTMLInputElement>) =>
  typeof e.getModifierState === 'function' && e.getModifierState('CapsLock');
