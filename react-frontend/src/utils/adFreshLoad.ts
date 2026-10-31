// AdSense and in-app navigation (owner, 16 Oct 2026).
//
// Ads that Google placed on one page (the anchor bar above all, also side
// rails and Auto ads) stay on screen when the router swaps the page without a
// reload. AdSense policy does not allow hiding a placed or filled ad
// (display:none and the like; support.google.com/adsense/answer/1354736), so
// ad-free pages (AD_FREE in public/index.html: courses, dashboards...) start
// with a fresh page load instead. After the reload AdSense starts again with
// that page's own settings, so nothing is hidden and nothing from the
// previous page remains.
//
// Typing-test pages used to reload too, because an anchor bar from the
// previous page covered the test. Since 17 Oct 2026 anchor ads are off
// site-wide and Auto optimise (which re-enabled them as an experiment) is
// off, so a test page opens in-app without the reload and its flash. Side
// rails and vignettes that may carry over never cover the typing box.
//
// Side rail pages (owner, 18 Oct 2026): Auto ads choose side rails once, on
// the page where the script started. A visitor who lands on Home (no free
// gutter) and clicks through to one of these one-column pages never gets a
// rail, so on desktops wide enough for one (AdSense: 1200px+) they open with
// a fresh page load. Phones and narrow windows keep the in-app switch.
const SIDE_RAIL_PAGE = /(?!)/; // side rails disabled; live-typing-test uses standard container
const SIDE_RAIL_MIN_WIDTH = 1200;

// Every page that runs the typing engine. /exam-wise-test only lists tests.
// Keyword pages: the typing-test, paragraph and number pages have the engine;
// the calculators and converters do not (adFreshLoad.test.ts checks both).
const TYPING_TEST_PAGE =
  /^\/(?:live-exam\/[^/]+|create-test|typing-level-practice|typing-engine-practice|(?!exam-wise-test$)[a-z0-9-]+-test|[a-z0-9-]+-paragraph)$/;

export const normalizePath = (path: string): string => (path.length > 1 ? path.replace(/\/+$/, '') : path);

export const isTypingTestPage = (path: string): boolean => TYPING_TEST_PAGE.test(normalizePath(path));

type AdsWindow = Partial<Pick<Window, 'innerWidth'>> & {
  thAdsAllowed?: (path: string) => boolean;
  /** Path on which index.html started the AdSense script. */
  thAdsLoadedPath?: string;
};

/**
 * True when the AdSense script was started on another page and this page must
 * not keep that page's ads: an ad-free page. After a reload the script is not
 * loaded yet, so this cannot loop.
 */
export const needsFreshAdPage = (
  path: string,
  win: AdsWindow = window as AdsWindow,
  doc: Pick<Document, 'getElementById'> = document,
): boolean => {
  if (!doc.getElementById('th-google-adsense')) return false;
  const loadedAt = win.thAdsLoadedPath;
  if (typeof loadedAt === 'string' && normalizePath(loadedAt) === normalizePath(path)) return false;
  if (SIDE_RAIL_PAGE.test(normalizePath(path)) && (win.innerWidth || 0) >= SIDE_RAIL_MIN_WIDTH) return true;
  return typeof win.thAdsAllowed === 'function' && !win.thAdsAllowed(path);
};
