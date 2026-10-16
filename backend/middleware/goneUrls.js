/**
 * URLs that existed once and were removed on purpose answer 410 Gone, so
 * search engines drop them sooner than they drop a 404. The list is explicit:
 * any other missing page keeps its normal 404 from agentHandler.
 *
 * - /_next/*: assets from the site's earlier Next.js build.
 * - /hi: the old Hindi locale root.
 * - Blog posts and products deleted by the owner.
 *
 * A blog post or product that is published again under the same slug wins:
 * the lookup below lets live records through to the normal page handler.
 */
const GONE_EXACT = new Set([
  '/hi',
  '/blog/typing-speed-plateau-how-to-break-through-40-60-wpm-barrier',
  '/blog/backspace-and-error-calculation-govt-exams',
  '/blog/10-proven-typing-tips-to-increase-your-typing-speed-from-30-wpm-to-70-wpm',
  '/products/zebronics-transformer-gaming-mouse-pad',
  '/products/logitech-g213-prodigy-keyboard',
  '/products/zebronics-zeb-km2100-multimedia-keyboard',
  '/products/zebronics-companion-wired-multimedia-keyboard',
  '/products/dell-ms116-wired-mouse-1000-dpi-scrolling-wheel-2-buttons-x-usb-optical-led-tracking-plug-and-play-scrolling-wheel-black',
  '/products/meesho-desk-cable-organizer-kit',
  '/products/zebronics-zeb-comfort-wired-optical-mouse',
  '/products/keychron-k2-wireless-mechanical-keyboard'
]);

const isGonePath = (pathname) => {
  const clean = String(pathname || '').replace(/\/+$/, '') || '/';
  return clean === '/_next' || clean.startsWith('/_next/') || GONE_EXACT.has(clean);
};

const GONE_BODY = '# 410 Gone\n\nThis page was removed from TypingHub and will not come back.\n\n'
  + '- Home: https://typinghub.in/\n- Sitemap: https://typinghub.in/sitemap.xml\n';

const createGoneUrls = (isKnownRoute = (p) => require('./agentHandler').isKnownRoute(p)) => async (req, res, next) => {
  if (!['GET', 'HEAD'].includes(req.method) || !isGonePath(req.path)) return next();
  try {
    if (!req.path.startsWith('/_next') && await isKnownRoute(req.path)) return next();
  } catch {
    // Lookup failed: let the page handler decide (it answers 503, not a permanent status).
    return next();
  }
  res.setHeader('X-Robots-Tag', 'noindex');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
  return res.status(410).send(GONE_BODY);
};

const goneUrls = createGoneUrls();

module.exports = { goneUrls, createGoneUrls, isGonePath, GONE_EXACT };
