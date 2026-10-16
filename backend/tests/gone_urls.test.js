/**
 * 410 Gone for the explicit list of removed URLs; everything else keeps 404.
 */
const { createGoneUrls, isGonePath } = require('../middleware/goneUrls');

const call = async (mw, path, method = 'GET') => {
  const res = {
    statusCode: 200, headers: {}, body: null,
    setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
    status(c) { this.statusCode = c; return this; },
    send(b) { this.body = b; return this; }
  };
  let passed = false;
  await mw({ method, path }, res, () => { passed = true; });
  return { res, passed };
};

async function runGoneUrlTests(assert) {
  assert(isGonePath('/hi') && isGonePath('/hi/'), '/hi is gone');
  assert(isGonePath('/_next/static/media/22a5144ee8d83bca-s.p.woff2'), 'Old Next.js assets are gone');
  assert(isGonePath('/blog/backspace-and-error-calculation-govt-exams'), 'Deleted blog post is gone');
  assert(isGonePath('/products/logitech-g213-prodigy-keyboard'), 'Deleted product is gone');
  assert(!isGonePath('/hindi-typing-test') && !isGonePath('/hi-there'), 'Only exact /hi is gone');
  assert(!isGonePath('/blog/some-other-post') && !isGonePath('/products/new-keyboard'), 'Other missing posts/products keep 404');

  const offline = createGoneUrls(async () => false);
  let r = await call(offline, '/hi');
  assert(r.res.statusCode === 410 && !r.passed, '/hi answers 410');
  assert(r.res.headers['x-robots-tag'] === 'noindex', '410 carries noindex');
  r = await call(offline, '/_next/static/chunks/main.js', 'HEAD');
  assert(r.res.statusCode === 410, 'HEAD on old asset answers 410');
  r = await call(offline, '/hi', 'POST');
  assert(r.passed, 'Non-GET requests pass through');
  r = await call(offline, '/typing-test');
  assert(r.passed, 'Live pages pass through');

  const republished = createGoneUrls(async () => true);
  r = await call(republished, '/blog/backspace-and-error-calculation-govt-exams');
  assert(r.passed, 'A post published again under the old slug is served normally');

  const failing = createGoneUrls(async () => { throw new Error('db down'); });
  r = await call(failing, '/products/logitech-g213-prodigy-keyboard');
  assert(r.passed, 'Lookup failure falls through (page handler answers 503)');
  console.log('Gone URL tests passed');
}

module.exports = { runGoneUrlTests };

if (require.main === module) {
  runGoneUrlTests(require('assert')).catch((e) => { console.error(e); process.exit(1); });
}
