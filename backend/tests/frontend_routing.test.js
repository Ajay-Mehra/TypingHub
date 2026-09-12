// Offline regression checks: no server.js import, database connection, or writes
// to production data. Run with: node backend/tests/frontend_routing.test.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { canonicalPath, frontendRedirects, createFrontendAssets } = require('../middleware/frontendRedirects');
const { isKnownRoute, getFrontendHtml, agentReadinessMiddleware } = require('../middleware/agentHandler');
const Blog = require('../models/Blog');
const Product = require('../models/Card');

async function main() {
  const targets = {
    '/home/': '/', '/index.html': '/', '/ssc-chsl-test/': '/ssc-chsl-test',
    '/typing-course/': '/typing-course', '/type-gear/': '/typegear',
    '/blogs/example/': '/blog/example', '/courses': '/typing-course',
    '/product/keyboard': '/products/keyboard',
    '/typegear/product/keyboard/': '/products/keyboard',
    '/upsssc-ja-test': '/upsssc-junior-assistant-test'
  };
  for (const [source, target] of Object.entries(targets)) {
    assert.equal(canonicalPath(source), target);
    assert.equal(canonicalPath(target), target, `Redirect must stop at ${target}`);
    let redirected;
    frontendRedirects({ method: 'GET', path: source, originalUrl: `${source}?ref=test` },
      { redirect: (status, url) => { redirected = [status, url]; } }, () => {});
    assert.deepEqual(redirected, [301, `${target}?ref=test`]);
  }
  for (const [method, pathname] of [['POST', '/home/'], ['GET', '/api/blogs/'], ['HEAD', '/static/css/'], ['GET', '//example.org/']]) {
    let passed = false;
    frontendRedirects({ method, path: pathname, originalUrl: pathname },
      { redirect: () => assert.fail('Must not redirect API, assets, mutations or external paths') }, () => { passed = true; });
    assert.ok(passed);
  }

  const sitemap = fs.readFileSync(path.resolve(__dirname, '../../react-frontend/public/sitemap.xml'), 'utf8');
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  assert.equal(new Set(urls).size, urls.length, 'Sitemap URLs must be unique');
  assert.ok(!urls.some(url => url.includes('/admin')), 'Private admin page is not an indexable sitemap entry');
  const originalProductExists = Product.exists;
  const listedProducts = new Set(urls.filter(url => url.includes('/products/')).map(url => new URL(url).pathname.split('/').pop()));
  try {
    Product.exists = async query => {
      assert.equal(query.isActive, true);
      assert.deepEqual(query.status, { $ne: 'rejected' });
      return listedProducts.has(query.slug);
    };
    for (const url of urls) {
      const pathname = new URL(url).pathname;
      assert.equal(canonicalPath(pathname), pathname, `${url} must not redirect`);
      assert.ok(await isKnownRoute(pathname), `${url} must be recognized by the server`);
    }
    assert.equal(await isKnownRoute('/products/missing-product'), false);
    assert.equal(await isKnownRoute('/courses/missing-course'), false);
    assert.equal(await isKnownRoute('/courses/ssc-cgl/extra'), false);
    assert.equal(await isKnownRoute('/cart'), false);
    assert.equal(await isKnownRoute('/api-docs'), true);
  } finally { Product.exists = originalProductExists; }

  const originalExists = Blog.exists;
  try {
    Blog.exists = async query => {
      assert.equal(query.status, 'published');
      assert.deepEqual(query.trashed, { $ne: true });
      assert.ok(query.$and, 'Scheduled posts must be excluded');
      return query.slug === 'published-article';
    };
    assert.equal(await isKnownRoute('/blog/published-article'), true);
    assert.equal(await isKnownRoute('/blog/missing-article'), false);
    assert.equal(await isKnownRoute('/blog/published-article/extra'), false);
    Blog.exists = async () => { throw new Error('Temporary database outage'); };
    const headers = {};
    let responseStatus;
    const response = {
      setHeader: (name, value) => { headers[name] = value; },
      status: code => { responseStatus = code; return response; },
      send: () => response
    };
    await agentReadinessMiddleware({ path: '/blog/published-article', headers: { accept: 'text/html' } }, response, () => assert.fail('Outage must return 503'));
    assert.equal(responseStatus, 503);
    assert.equal(headers['Retry-After'], '60');
    assert.equal(headers['X-Robots-Tag'], undefined, 'Temporary errors must not mark a valid article noindex');
  } finally { Blog.exists = originalExists; }

  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'typinghub-routing-'));
  try {
    const shell = '<html><head><link rel="canonical" href="https://typinghub.in/"></head><body><div id="root"></div></body></html>';
    fs.writeFileSync(path.join(fixture, 'index.html'), shell.replace('<div id="root"></div>', '<div id="root" data-prerendered="home">Homepage</div>'));
    fs.writeFileSync(path.join(fixture, 'spa-shell.html'), shell);
    fs.mkdirSync(path.join(fixture, 'typegear'));
    fs.writeFileSync(path.join(fixture, 'typegear/index.html'), shell.replace('<head>', '<head><title>TypeGear</title>'));
    fs.mkdirSync(path.join(fixture, 'about-us'));
    fs.writeFileSync(
      path.join(fixture, 'about-us/index.html'),
      shell.replace('<div id="root"></div>', '<div id="root" data-prerendered="about-us">About copy</div>')
    );
    assert.match(getFrontendHtml('/', fixture), /data-prerendered="home"/);
    assert.match(getFrontendHtml('/about-us', fixture), /data-prerendered="about-us"/);
    assert.ok(!getFrontendHtml('/about-us', fixture).includes('data-prerendered="home"'));
    for (const route of ['/typegear', '/typing-test', '/blog/published-article']) {
      const html = getFrontendHtml(route, fixture);
      assert.ok(!html.includes('data-prerendered="home"'), `${route} must not hydrate homepage HTML`);
      assert.ok(html.includes(`href="https://typinghub.in${route}"`));
      assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
    }
    assert.match(getFrontendHtml('/typegear', fixture), /<title>TypeGear<\/title>/);
  } finally {
    // Only remove the unique fixture directory this test just created.
    assert.equal(path.dirname(path.resolve(fixture)), path.resolve(os.tmpdir()));
    assert.ok(path.basename(fixture).startsWith('typinghub-routing-'));
    fs.rmSync(fixture, { recursive: true, force: true });
  }
  console.log(`Frontend routing checks passed (${urls.length} sitemap URLs, redirects, blog lookup, HTML isolation).`);

  // Exercise the actual middleware over loopback against the production build.
  // This catches express.static's implicit directory redirects before the SPA handler.
  const buildDir = path.resolve(__dirname, '../../react-frontend/build');
  assert.ok(fs.existsSync(path.join(buildDir, 'spa-shell.html')), 'Run the production build before HTTP checks');
  const app = require('express')();
  app.use(frontendRedirects);
  app.use(createFrontendAssets(buildDir));
  app.use(agentReadinessMiddleware);
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  try {
    for (const route of ['/typegear', '/ssc-chsl-test', '/typing-course', '/upsssc-junior-assistant-test', '/certificate-verification', '/blog', '/api-docs']) {
      const response = await fetch(`${origin}${route}`, { redirect: 'manual', headers: { Accept: 'text/html' } });
      assert.equal(response.status, 200, `${route} must return 200 without a directory redirect`);
      const html = await response.text();
      assert.ok(!html.includes('data-prerendered="home"'), `${route} must not contain the homepage snapshot`);
      assert.ok(html.includes(`href="https://typinghub.in${route}"`));
      const slash = await fetch(`${origin}${route}/?ref=test`, { redirect: 'manual' });
      assert.equal(slash.status, 301);
      assert.equal(slash.headers.get('location'), `${route}?ref=test`);
      await slash.text();
    }
    const crawlerPages = {
      '/about-us': ['data-prerendered="about-us"', 'Empowering India', 'exam-pattern mocks'],
      '/contact-us': ['data-prerendered="contact-us"', 'Contact Us', 'support@typinghub.in'],
      '/privacy-policy': ['data-prerendered="privacy-policy"', 'Privacy Policy', 'Google AdSense'],
      '/terms-of-service': ['data-prerendered="terms-of-service"', 'Terms of Service', 'practice engines'],
      '/faq': ['data-prerendered="faq"', 'Frequently Asked Questions', 'What is TypingHub.in'],
      '/ssc-cgl-test': ['data-prerendered="ssc-cgl-test"', 'SSC CGL DEST', '2000 key depressions'],
      '/ssc-chsl-test': ['data-prerendered="ssc-chsl-test"', 'SSC CHSL Typing Test', '10,500 KDPH'],
      '/rrb-ntpc-test': ['data-prerendered="rrb-ntpc-test"', 'RRB NTPC Typing Test', 'CBTST'],
      '/typing-test': ['data-prerendered="typing-test"', 'Free Typing Test for Government Exams', 'Net WPM subtracts'],
      '/exam-wise-test': ['data-prerendered="exam-wise-test"', 'Government Exam Typing Tests', 'SSC CGL DEST'],
      '/typing-course': ['data-prerendered="typing-course"', 'Government Exam Typing Course', '30-level complete course'],
      '/courses/complete-typing-course': ['data-prerendered="courses/complete-typing-course"', 'Master Touch Typing', '30-level touch typing'],
      '/courses/ssc-cgl': ['data-prerendered="courses/ssc-cgl"', 'SSC CGL DEST', '2000 key depressions'],
      '/courses/ssc-chsl': ['data-prerendered="courses/ssc-chsl"', 'SSC CHSL Typing Test', '10,500 KDPH'],
      '/courses/rrb-ntpc': ['data-prerendered="courses/rrb-ntpc"', 'RRB NTPC Typing Test', 'CBTST'],
      '/blog': ['data-prerendered="blog"', 'Typing Tips, Exam Guides', 'SSC CGL DEST']
    };
    for (const [route, needles] of Object.entries(crawlerPages)) {
      const response = await fetch(`${origin}${route}`, { redirect: 'manual', headers: { Accept: 'text/html' } });
      assert.equal(response.status, 200, `${route} must return 200 without a directory redirect`);
      const html = await response.text();
      assert.ok(!html.includes('data-prerendered="home"'), `${route} must not contain the homepage snapshot`);
      for (const needle of needles) {
        assert.ok(html.includes(needle), `${route} must include crawler text: ${needle}`);
      }
      assert.ok(!html.includes('50,000'), `${route} must not revive unverifiable user counts`);
    }
    for (const route of ['/missing-page', '/spa-shell.html']) {
      const response = await fetch(`${origin}${route}`, { headers: { Accept: 'text/html' } });
      assert.equal(response.status, 404);
      assert.equal(response.headers.get('x-robots-tag'), 'noindex');
      assert.ok(!(await response.text()).includes('data-prerendered="home"'));
    }
    const homepage = await fetch(origin);
    assert.equal(homepage.status, 200);
    const html = await homepage.text();
    assert.match(html, /data-prerendered="home"/);
    const css = html.match(/href="(\/static\/css\/main\.[^"]+\.css)"/);
    assert.ok(css, 'External stylesheet fallback must remain present');
    const stylesheet = await fetch(`${origin}${css[1]}`);
    assert.equal(stylesheet.status, 200);
    assert.match(stylesheet.headers.get('content-type'), /text\/css/);
    await stylesheet.text();
    console.log('Production HTTP checks passed: canonical routes, redirects, true 404s, homepage and stylesheet.');
  } finally {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
