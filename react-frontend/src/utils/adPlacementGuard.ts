// Auto ads placement guard (owner's rules, 13 Oct 2026). AdSense Auto ads
// choose their own slots; this keeps them out of places that hurt the page:
// - inside a card grid or a row of cards (an ad would sit among the cards),
// - inside the typing engine or the result sheet,
// - in or above the site header, or directly above or below the typing test.
// Ads between sections, in article text and above the footer stay.
// A hidden container has no width, so AdSense does not fill it: nothing is
// shown or counted there. AdSense page/area exclusions do the coarse work;
// this catches what the preview misses on pages it never sampled.

const AUTO_AD = '.google-auto-placed';
const NEVER_INSIDE = '.typing-test-container, .typing-report-overlay, header, [role="dialog"]';
const TEST_ROOT = '.typing-test-container';

// A grid, or a flex row (cards side by side). A flex column is just a stack
// of sections, which is fine.
const isRowLayout = (node: Element, win: Window): boolean => {
  const style = win.getComputedStyle(node);
  if (style.display.includes('grid')) return true;
  return style.display.includes('flex') && !style.flexDirection.startsWith('column');
};

// A cell narrower than this share of its grid is a card; wider cells are the
// main column of a page layout (article beside a sidebar), where in-text ads
// are fine.
const CARD_SHARE = 0.55;
const MAX_DEPTH = 8;
const PHONE_MAX = 768;

const isCard = (node: Element) => /card/i.test(String(node.className || ''));
const isCardAmongCards = (node: Element, container: Element) =>
  isCard(node) && Array.from(container.children).filter(isCard).length >= 2;

/** True when an auto-placed ad container should not be shown here. */
export const shouldHideAutoAd = (el: Element, win: Window = window): boolean => {
  if (el.closest(NEVER_INSIDE)) return true;

  // The ad itself became a grid cell: it would sit among the cards.
  const parent = el.parentElement;
  if (parent && parent !== document.body && isRowLayout(parent, win)) return true;

  // The ad landed inside a card (a narrow cell of some grid or row above it).
  let node: Element | null = parent;
  for (let depth = 0; node && node !== document.body && depth < MAX_DEPTH; depth += 1) {
    const container: Element | null = node.parentElement;
    if (!container || container === document.body) break;
    if (isRowLayout(container, win)) {
      const cell = node.getBoundingClientRect().width;
      const whole = container.getBoundingClientRect().width;
      if (whole > 0 && cell / whole < CARD_SHARE) return true;
      // Phones stack card grids into one column, so width cannot tell a card
      // from a panel there; a cell named like a card among sibling cards can.
      if (win.innerWidth < PHONE_MAX && isCardAmongCards(node, container)) return true;
    }
    node = container;
  }

  // Directly above the test: the next element (or something inside it) is
  // the typing engine.
  const next = el.nextElementSibling;
  if (next && (next.matches(TEST_ROOT) || next.querySelector(TEST_ROOT))) return true;

  // Directly below the test either: nothing should move or flash next to the
  // passage while someone types (owner, 15 Oct: selection before earnings).
  const prev = el.previousElementSibling;
  if (prev && (prev.matches(TEST_ROOT) || prev.querySelector(TEST_ROOT))) return true;

  // Above the header.
  const header = document.querySelector('header');
  if (header && (el.compareDocumentPosition(header) & Node.DOCUMENT_POSITION_FOLLOWING)) return true;

  return false;
};

const hide = (el: HTMLElement) => {
  el.style.setProperty('display', 'none', 'important');
  el.setAttribute('data-th-ad-guard', 'hidden');
};

const check = (root: ParentNode) => {
  root.querySelectorAll<HTMLElement>(AUTO_AD).forEach((el) => {
    if (el.hasAttribute('data-th-ad-guard')) return;
    if (shouldHideAutoAd(el)) hide(el);
    else el.setAttribute('data-th-ad-guard', 'ok');
  });
};

let observer: MutationObserver | null = null;

/** Starts watching for auto-placed ads. Safe to call more than once. */
export const startAdPlacementGuard = (): void => {
  if (observer || typeof window === 'undefined' || typeof MutationObserver === 'undefined') return;
  try {
    check(document);
    observer = new MutationObserver((records) => {
      for (const r of records) {
        r.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          if (node.matches(AUTO_AD)) {
            if (shouldHideAutoAd(node)) hide(node);
            else node.setAttribute('data-th-ad-guard', 'ok');
          } else if (node.querySelector(AUTO_AD)) {
            check(node);
          }
        });
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  } catch {
    /* Ads must never break the page. */
  }
};

/** After a route change: a slot that was fine on one page may now sit in a
 *  grid (React reuses the DOM), so look again at everything. */
export const recheckAutoAds = (): void => {
  if (typeof document === 'undefined') return;
  try {
    document.querySelectorAll<HTMLElement>(`${AUTO_AD}[data-th-ad-guard="ok"]`).forEach((el) => {
      if (shouldHideAutoAd(el)) hide(el);
    });
  } catch {
    /* ignore */
  }
};
