// Offline regression checks: no server.js import, database connection, or writes
// to production data. Run with: node backend/tests/frontend_routing.test.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { canonicalPath, frontendRedirects, createFrontendAssets } = require('../middleware/frontendRedirects');
const { isKnownRoute, getFrontendHtml, createAgentReadinessMiddleware } = require('../middleware/agentHandler');
const { applyBlogArticleSnapshot } = require('../utils/blogCrawlerHtml');
const { applyExamPageSnapshot } = require('../utils/examCrawlerHtml');
const { applyProductSnapshot } = require('../utils/productCrawlerHtml');
const Blog = require('../models/Blog');
const Product = require('../models/Card');

async function main() {
  const buildDir = path.resolve(__dirname, '../../react-frontend', process.env.BUILD_PATH || 'build');
  const agentReadinessMiddleware = createAgentReadinessMiddleware(buildDir);
  const targets = {
    '/home/': '/', '/index.html': '/', '/ssc-chsl-test/': '/ssc-chsl-test',
    '/typing-course/': '/typing-course', '/type-gear/': '/typegear',
    '/blogs/example/': '/blog/example', '/courses': '/typing-course',
    '/product/keyboard': '/products/keyboard',
    '/typegear/product/keyboard/': '/products/keyboard',
    '/upsssc-ja-test': '/upsssc-junior-assistant-test',
    '/junior-court-assistant-test': '/supreme-court-jca-test'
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
  assert.ok(!urls.includes('https://typinghub.in/junior-court-assistant-test'), 'The retired JCA page redirects to /supreme-court-jca-test and must not be in the sitemap');
  assert.ok(!urls.includes('https://typinghub.in/competition-test'), 'The participant-only runner requires router state and must not be submitted for indexing');
  const originalProductExists = Product.exists;
  const listedProducts = new Set(urls.filter(url => url.includes('/products/')).map(url => new URL(url).pathname.split('/').pop()));
  try {
    Product.exists = async query => {
      assert.equal(query.isActive, true);
      assert.deepEqual(query.status, { $nin: ['pending', 'rejected'] });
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
    assert.equal(await isKnownRoute('/partners'), true);
    assert.equal(await isKnownRoute('/affiliate/dashboard'), true);
    assert.equal(await isKnownRoute('/admin/affiliate-business'), true);
    assert.equal(await isKnownRoute('/request-a-course'), true);
    assert.equal(await isKnownRoute('/affiliate/unknown-page'), false);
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

  const articleShell = [
    '<html><head><title>Home</title>',
    '<meta name="description" content="x">',
    '<meta property="og:title" content="x">',
    '<meta property="og:description" content="x">',
    '<meta property="og:url" content="x">',
    '<meta name="twitter:title" content="x">',
    '<meta name="twitter:description" content="x">',
    '</head><body><div id="root"></div></body></html>'
  ].join('');
  const articleHtml = applyBlogArticleSnapshot(articleShell, {
    slug: 'routing-test-article',
    title: 'Routing <Test> Article',
    content: '<p>Visible article body.</p><script>alert(1)</script><p onclick="evil()">More</p>',
    summary: 'Routing test summary'
  });
  assert.match(articleHtml, /data-prerendered="blog\/routing-test-article"/);
  assert.match(articleHtml, /id="individual-blog-page"/);
  assert.match(articleHtml, /Routing &lt;Test&gt; Article/);
  assert.match(articleHtml, /Visible article body/);
  assert.ok(!articleHtml.includes('<script>'));
  assert.ok(!articleHtml.includes('onclick='));
  assert.equal(
    applyBlogArticleSnapshot(articleHtml, { slug: 'other', title: 'x', content: 'y' }),
    articleHtml,
    'A different article must not replace this route snapshot'
  );
  const revisedArticle = applyBlogArticleSnapshot(articleHtml, {
    slug: 'routing-test-article', title: 'Revised article', metaDescription: 'Price $& text', content: '<p>Current published explanation with $& literal text.</p>'
  });
  assert.match(revisedArticle, /Current published explanation with \$& literal text/);
  assert.ok(revisedArticle.includes('name="description" content="Price $&amp; text"'));
  assert.ok(!revisedArticle.includes('Visible article body'), 'Published corrections replace the stale built article');
  assert.equal((revisedArticle.match(/id="individual-blog-page"/g) || []).length, 1);

  // Crawler article structure mirrors the React page: one h1, heading anchors,
  // practice links to real exam routes, related posts, FAQ schema only for
  // FAQs visible in the body, and the slug URL as canonical.
  const richArticle = applyBlogArticleSnapshot(articleShell.replace('<title>Home</title>', '<title>Home</title><link data-rh="true" rel="canonical" href="https://typinghub.in/blog/64b7f0c2a1b2c3d4e5f60718">'), {
    slug: 'ssc-cgl-dest-guide', title: 'SSC CGL DEST Guide: Rules and Mistakes', category: 'test-exam-guide',
    tags: ['SSC CGL'], publishedAt: '2026-08-01T06:55:00.000Z',
    content: '<h1>Overview</h1><p>See <a href="https://typinghub.in/ssc-cgl-test">the test</a>.</p><table><tr><td>a</td></tr></table>'
      + '<h2>Common questions</h2><h3>Is Backspace allowed?</h3><p>Check the notice for your post.</p>'
  }, { catalog: [
    { slug: 'ssc-cgl-dest-guide', title: 'SSC CGL DEST Guide: Rules and Mistakes', category: 'test-exam-guide', publishedAt: '2026-08-01T06:55:00.000Z' },
    { slug: 'older-guide', title: 'Older guide', category: 'test-exam-guide', publishedAt: '2026-07-01T00:00:00.000Z' },
    { slug: 'other-topic', title: 'Other topic', category: 'learn-typing', publishedAt: '2026-09-01T00:00:00.000Z' }
  ] });
  assert.equal((richArticle.match(/<h1[\s>]/g) || []).length, 1, 'Article HTML keeps a single h1');
  assert.match(richArticle, /<h2 id="overview">Overview<\/h2>/);
  assert.match(richArticle, /<h3 id="is-backspace-allowed">/);
  assert.match(richArticle, /href="\/ssc-cgl-test"/, 'Site links become relative and the CGL test is linked');
  assert.match(richArticle, /class="ib-table-scroll"><table/);
  assert.match(richArticle, /href="\/blog\/older-guide"[^>]*rel="prev"/);
  assert.match(richArticle, /href="\/blog\/other-topic"[^>]*rel="next"/);
  assert.match(richArticle, /"@type":"FAQPage"/);
  assert.match(richArticle, /"@type":"BreadcrumbList"/);
  assert.match(richArticle, /"dateModified":"2026-08-01T06:55:00.000Z"/);
  assert.match(richArticle, /<link data-rh="true" rel="canonical" href="https:\/\/typinghub.in\/blog\/ssc-cgl-dest-guide">/);
  assert.ok(!applyBlogArticleSnapshot(articleShell, { slug: 'no-faq', title: 'x', content: '<h2>Notes</h2><h3>Why?</h3><p>Because it is.</p>' }).includes('FAQPage'),
    'FAQPage needs a visible FAQ section');
  const adminFaqArticle = applyBlogArticleSnapshot(articleShell, {
    slug: 'admin-faq', title: 'Admin FAQ article', summary: 'Standfirst from the admin.', content: '<p>Body.</p>',
    publishedAt: '2026-08-01T00:00:00.000Z', contentUpdatedAt: '2026-09-10T00:00:00.000Z',
    faqs: [{ question: 'Is it free?', answer: 'Yes, the practice tests are free.' }]
  });
  assert.match(adminFaqArticle, /<dt>Is it free\?<\/dt><dd>Yes, the practice tests are free.<\/dd>/, 'Admin FAQs are visible on the page');
  assert.match(adminFaqArticle, /"@type":"FAQPage"/);
  assert.match(adminFaqArticle, /"dateModified":"2026-09-10T00:00:00.000Z"/);
  assert.match(adminFaqArticle, /class="ib-lead">Standfirst from the admin.</);

  const examHtml = applyExamPageSnapshot(articleShell, '/mp-cpct-test');
  assert.match(examHtml, /data-prerendered="mp-cpct-test"/);
  assert.match(examHtml, /MP CPCT Typing Test/);
  assert.match(examHtml, /7 years/);
  assert.ok(!examHtml.includes('2000 key depressions'), 'CPCT copy must not reuse CGL DEST text');
  const cpctHindiHtml = applyExamPageSnapshot(articleShell, '/cpct-hindi-typing-test');
  assert.match(cpctHindiHtml, /data-prerendered="cpct-hindi-typing-test"/);
  assert.match(cpctHindiHtml, /MP CPCT Hindi Typing Test/);
  assert.match(cpctHindiHtml, /Remington GAIL/);
  assert.equal(
    applyExamPageSnapshot(examHtml, '/ssc-cgl-test'),
    examHtml,
    'Existing exam snapshots must not be rewritten'
  );
  const jcaHtml = applyExamPageSnapshot(articleShell, '/supreme-court-jca-test');
  assert.match(jcaHtml, /data-prerendered="supreme-court-jca-test"/);
  assert.match(jcaHtml, /F\.6\/2026-SC\(RC\)/);
  assert.ok(!jcaHtml.includes('/junior-court-assistant-test'), 'SCI JCA copy must not link the retired JCA page');

  const productHtml = applyProductSnapshot(articleShell, {
    slug: 'test-keyboard', title: 'Keyboard <Test> $&',
    description: '<script>alert(1)</script> Actual product description.',
    features: ['Quiet keys', '<img src=x onerror=alert(1)>'],
    specs: { Layout: 'QWERTY', privateObject: { email: 'not-public' } },
    discountedPrice: 499, currency: 'INR'
  });
  assert.match(productHtml, /data-prerendered="products\/test-keyboard"/);
  assert.match(productHtml, /Keyboard &lt;Test&gt; \$&amp;/);
  assert.match(productHtml, /Listed price: INR 499.00/);
  assert.match(productHtml, /Quiet keys/);
  assert.match(productHtml, /<dd>QWERTY<\/dd>/);
  assert.ok(!productHtml.includes('<script>') && !productHtml.includes('<img src=x'));
  assert.ok(!productHtml.includes('not-public'));
  assert.equal(applyProductSnapshot(productHtml, { slug: 'other', title: 'Other' }), productHtml);
  assert.ok(!applyProductSnapshot(articleShell, { slug: 'x', title: 'x' }).includes('Listed price:'), 'Missing prices must not become zero-price offers');

  const originalProductFindOne = Product.findOne;
  try {
    Product.exists = async () => true;
    Product.findOne = query => ({ lean: async () => {
      assert.equal(query.isActive, true);
      assert.deepEqual(query.status, { $nin: ['pending', 'rejected'] });
      return { slug: query.slug, title: 'Live catalog keyboard', description: 'Current catalog details' };
    }});
    const headers = {};
    let status, body;
    const response = {
      setHeader: (key, value) => { headers[key] = value; },
      status: code => { status = code; return response; },
      send: value => { body = value; return response; }
    };
    const request = { path: '/products/routing-test-keyboard', headers: { accept: 'text/html' } };
    await agentReadinessMiddleware(request, response, () => assert.fail('Product must have HTML'));
    assert.equal(status, 200);
    assert.match(body, /Live catalog keyboard/);
    assert.match(body, /Current catalog details/);
    assert.match(body, /href="https:\/\/typinghub.in\/products\/routing-test-keyboard"/);
    Product.findOne = () => ({ lean: async () => { throw new Error('Temporary lookup outage'); } });
    await agentReadinessMiddleware(request, response, () => assert.fail('Outage must return 503'));
    assert.equal(status, 503);
    assert.equal(headers['Retry-After'], '60');
    assert.equal(headers['X-Robots-Tag'], undefined);
    Product.findOne = () => ({ lean: async () => null });
    await agentReadinessMiddleware(request, response, () => assert.fail('Missing lookup must not create a soft 404'));
    assert.equal(status, 503);
  } finally {
    Product.exists = originalProductExists;
    Product.findOne = originalProductFindOne;
  }

  const originalFindOne = Blog.findOne;
  try {
    Blog.exists = async query => query.slug === 'routing-test-article';
    Blog.findOne = query => ({
      lean: async () => (query.slug === 'routing-test-article' ? {
        slug: 'routing-test-article',
        title: 'Routing Test Article',
        content: '<p>Crawler-visible article body for routing tests.</p>',
        metaTitle: 'Routing Test Article',
        metaDescription: 'Routing test description'
      } : null)
    });
    const injectedHeaders = {};
    let injectedStatus;
    let injectedBody = '';
    const injected = {
      setHeader: (name, value) => { injectedHeaders[name] = value; },
      status: code => { injectedStatus = code; return injected; },
      send: value => { injectedBody = value; return injected; }
    };
    await agentReadinessMiddleware(
      { path: '/blog/routing-test-article', headers: { accept: 'text/html' } },
      injected,
      () => assert.fail('Published article must be served')
    );
    assert.equal(injectedStatus, 200);
    assert.match(injectedBody, /data-prerendered="blog\/routing-test-article"/);
    assert.match(injectedBody, /Crawler-visible article body for routing tests/);
    assert.ok(!injectedBody.includes('data-prerendered="home"'));
    assert.match(injectedBody, /href="https:\/\/typinghub.in\/blog\/routing-test-article"/);

    Blog.findOne = () => ({ lean: async () => { throw new Error('Temporary database outage'); } });
    const lookupHeaders = {};
    let lookupStatus;
    const lookup = {
      setHeader: (name, value) => { lookupHeaders[name] = value; },
      status: code => { lookupStatus = code; return lookup; },
      send: () => lookup
    };
    await agentReadinessMiddleware(
      { path: '/blog/routing-test-article', headers: { accept: 'text/html' } },
      lookup,
      () => assert.fail('Lookup outage after exists must return 503')
    );
    assert.equal(lookupStatus, 503);
    assert.equal(lookupHeaders['Retry-After'], '60');
    assert.equal(lookupHeaders['X-Robots-Tag'], undefined, 'Temporary errors must not mark a valid article noindex');
  } finally {
    Blog.exists = originalExists;
    Blog.findOne = originalFindOne;
  }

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
    fs.mkdirSync(path.join(fixture, 'blog', 'already-prerendered-article'), { recursive: true });
    fs.writeFileSync(
      path.join(fixture, 'blog/already-prerendered-article/index.html'),
      shell.replace('<div id="root"></div>', '<div id="root" data-prerendered="blog/already-prerendered-article"><h1>Saved article</h1></div>')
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
    assert.match(getFrontendHtml('/blog/already-prerendered-article', fixture), /data-prerendered="blog\/already-prerendered-article"/);
    assert.ok(!getFrontendHtml('/blog/already-prerendered-article', fixture).includes('data-prerendered="home"'));
  } finally {
    // Only remove the unique fixture directory this test just created.
    assert.equal(path.dirname(path.resolve(fixture)), path.resolve(os.tmpdir()));
    assert.ok(path.basename(fixture).startsWith('typinghub-routing-'));
    fs.rmSync(fixture, { recursive: true, force: true });
  }
  console.log(`Frontend routing checks passed (${urls.length} sitemap URLs, redirects, blog lookup, HTML isolation).`);

  // Exercise the actual middleware over loopback against the production build.
  // This catches express.static's implicit directory redirects before the SPA handler.
  assert.ok(fs.existsSync(path.join(buildDir, 'spa-shell.html')), 'Run the production build before HTTP checks');
  const app = require('express')();
  app.use(frontendRedirects);
  app.use(createFrontendAssets(buildDir));
  app.use(agentReadinessMiddleware);
  // This routing fixture has no DB. Bank integrity and live HTML replacement
  // are exercised by separate isolated Mongo publication tests.
  const Passage = require('../models/Passage');
  const GeneralPublication = require('../models/GeneralPracticePublication');
  const NormalPublication = require('../models/NormalPracticePublication');
  const bankReads = { find: Passage.find, general: GeneralPublication.findById, normal: NormalPublication.findById };
  const Course = require('../models/Course');
  const CourseCoupon = require('../models/CourseCoupon');
  const catalogReads = { courses: Course.find, coupons: CourseCoupon.find };
  const emptyCatalog = () => ({ select(){return this;}, sort(){return this;}, lean: async () => [] });
  Course.find = CourseCoupon.find = emptyCatalog;
  require('../utils/cache').invalidatePattern(/^courses:/);
  Passage.find = () => ({ sort(){return this;}, lean: async () => [] });
  GeneralPublication.findById = NormalPublication.findById = () => ({ lean: async () => null });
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
      '/competition-results': ['data-prerendered="competition-results"', 'How to read your competition result'],
      '/typing-certificate-test': ['data-prerendered="typing-certificate-test"', 'How the Certificate Test Works'],
      '/courses/kvs-nvs': ['data-prerendered="courses/kvs-nvs"', 'independent preparation course'],
      '/courses/allahabad-high-court': ['data-prerendered="courses/allahabad-high-court"', 'independent preparation course'],
      '/courses/banking-exam': ['data-prerendered="courses/banking-exam"', 'independent preparation course'],
      '/about-us': ['data-prerendered="about-us"', 'Independent Typing Practice', 'exam-pattern mocks'],
      '/contact-us': ['data-prerendered="contact-us"', 'Contact Us', 'support@typinghub.in'],
      '/support': ['data-prerendered="support"', 'Support TypingHub', 'Tests stay free'],
      '/privacy-policy': ['data-prerendered="privacy-policy"', 'Privacy Policy', 'Google AdSense'],
      '/terms-of-service': ['data-prerendered="terms-of-service"', 'Terms of Service', 'practice engines'],
      '/faq': ['data-prerendered="faq"', 'Frequently Asked Questions', 'What is TypingHub.in'],
      '/ssc-cgl-test': ['data-prerendered="ssc-cgl-test"', 'SSC CGL DEST', '2000 key depressions'],
      '/ssc-chsl-test': ['data-prerendered="ssc-chsl-test"', 'SSC CHSL Typing Test', '10,500 KDPH'],
      '/rrb-ntpc-test': ['data-prerendered="rrb-ntpc-test"', 'RRB NTPC Typing Test', 'CBTST'],
      '/typing-test': ['data-prerendered="typing-test"', 'Free Online Typing Test', 'Net WPM subtracts'],
      '/hindi-typing-test': ['data-prerendered="hindi-typing-test"', 'Hindi Typing Test', 'Mangal font only'],
      '/exam-wise-test': ['data-prerendered="exam-wise-test"', 'Government Exam Typing Tests', 'SSC CGL DEST'],
      '/typing-course': ['data-prerendered="typing-course"', 'Government Exam Typing Courses', '30-level interactive typing lessons'],
      '/courses/complete-typing-course': ['data-prerendered="courses/complete-typing-course"', 'Complete Typing Course', 'Zero to exam-ready'],
      '/courses/ssc-cgl': ['data-prerendered="courses/ssc-cgl"', 'SSC CGL DEST', '2000 key depressions'],
      '/courses/ssc-chsl': ['data-prerendered="courses/ssc-chsl"', 'SSC CHSL Typing Test', '10,500 KDPH'],
      '/courses/rrb-ntpc': ['data-prerendered="courses/rrb-ntpc"', 'RRB NTPC Typing Test', 'CBTST'],
      '/blog': ['data-prerendered="blog"', 'Exam Guides & Speed Hacks', 'TypingHub Knowledge Hub'],
      '/create-test': ['data-prerendered="create-test"', 'href="/custom-typing-test"'],
      '/mp-cpct-test': ['data-prerendered="mp-cpct-test"', 'CPCT Typing Test', '7 years']
    };
    // Keyword landing pages: their own prerendered snapshot and content line.
    const { keywordPages } = require('../../react-frontend/src/data/keywordPages');
    for (const page of keywordPages) {
      crawlerPages[`/${page.slug}`] = [`data-prerendered="${page.slug}"`, page.snippet];
    }
    for (const [route, needles] of Object.entries(crawlerPages)) {
      const response = await fetch(`${origin}${route}`, { redirect: 'manual', headers: { Accept: 'text/html' } });
      assert.equal(response.status, 200, `${route} must return 200 without a directory redirect`);
      const html = await response.text();
      assert.ok(!html.includes('data-prerendered="home"'), `${route} must not contain the homepage snapshot`);
      for (const needle of needles) {
        assert.ok(html.includes(needle), `${route} must include crawler text: ${needle}`);
      }
      // The typing passage in a test page's snapshot is exam text, not a site claim.
      const siteCopy = html
        .replace(/<p\b[^>]*\bclass="sample-text(?:\s[^"]*)?"[^>]*>[\s\S]*?<\/p>/g, '')
        // The public bootstrap repeats exam text, including legitimate
        // financial amounts in number drills; it is not a marketing claim.
        .replace(/<script\b(?=[^>]*\bid="th-initial-passages")[^>]*>[\s\S]*?<\/script>/g, '');
      assert.ok(!siteCopy.includes('50,000'), `${route} must not revive unverifiable user counts`);
      assert.match(html, /<link\b[^>]*href="\/static\/css\/main\.[^"]+\.css"/, `${route} keeps the main stylesheet`);
      if (!['/about-us', '/contact-us', '/support', '/privacy-policy', '/terms-of-service', '/faq'].includes(route)) {
        assert.ok(html.includes('data-route-asset'), `${route} must discover its lazy CSS/chunks before JavaScript`);
      }
    }
    const liveExists = Blog.exists;
    const liveFindOne = Blog.findOne;
    const liveFind = Blog.find;
    try {
      Blog.exists = async query => query.slug === 'routing-test-article' || liveExists.call(Blog, query);
      Blog.findOne = query => {
        if (query.slug === 'routing-test-article') {
          return {
            lean: async () => ({
              slug: 'routing-test-article',
              title: 'Routing Test Article',
              content: '<p>Crawler-visible article body for routing tests.</p>',
              metaTitle: 'Routing Test Article',
              metaDescription: 'Routing test description'
            })
          };
        }
        return liveFindOne.call(Blog, query);
      };
      const article = await fetch(`${origin}/blog/routing-test-article`, {
        redirect: 'manual',
        headers: { Accept: 'text/html' }
      });
      assert.equal(article.status, 200, '/blog/routing-test-article must return 200 without a directory redirect');
      const articleHtml = await article.text();
      assert.ok(articleHtml.includes('data-prerendered="blog/routing-test-article"'));
      assert.ok(articleHtml.includes('Crawler-visible article body for routing tests'));
      assert.ok(!articleHtml.includes('data-prerendered="home"'));
      const blogDir = path.join(buildDir, 'blog');
      const prerenderedArticles = fs.existsSync(blogDir)
        ? fs.readdirSync(blogDir, { withFileTypes: true })
          .filter(entry => entry.isDirectory())
          .map(entry => entry.name)
          .filter(name => {
            const file = path.join(blogDir, name, 'index.html');
            return fs.existsSync(file)
              && fs.readFileSync(file, 'utf8').includes(`data-prerendered="blog/${name}"`);
          })
        : [];

      Blog.exists = async query => query.slug === 'routing-test-article'
        || prerenderedArticles.includes(query.slug)
        || liveExists.call(Blog, query);

      Blog.find = () => ({ sort: () => ({ limit: () => ({ lean: async () => [] }) }) });
      if (prerenderedArticles.length) {
        const route = `/blog/${prerenderedArticles[0]}`;
        Blog.findOne = () => ({ lean: async () => ({
          slug: prerenderedArticles[0], title: 'Fresh Published Article',
          content: '<p>Latest published body replaces the built snapshot.</p>'
        }) });
        const snapshot = await fetch(`${origin}${route}`, { headers: { Accept: 'text/html' } });
        assert.equal(snapshot.status, 200);
        const snapshotHtml = await snapshot.text();
        assert.ok(snapshotHtml.includes(`data-prerendered="blog/${prerenderedArticles[0]}"`));
        assert.ok(snapshotHtml.includes('id="individual-blog-page"'));
        assert.ok(snapshotHtml.includes('Latest published body replaces the built snapshot.'));
        assert.ok(snapshotHtml.includes('data-route-asset'), 'Refreshed articles retain initial CSS and chunk hints');
        assert.ok(!snapshotHtml.includes('data-prerendered="home"'));
        Blog.findOne = () => ({ lean: async () => { throw new Error('Offline transient lookup fixture'); } });
        const transient = await fetch(`${origin}${route}`, { headers: { Accept: 'text/html' } });
        assert.equal(transient.status, 503, 'A refresh lookup failure must not become a permanent 404');
        assert.equal(transient.headers.get('retry-after'), '60');
        await transient.text();
      }
    } finally {
      Blog.exists = liveExists;
      Blog.findOne = liveFindOne;
      Blog.find = liveFind;
    }
    const preview = await fetch(`${origin}/blog/preview`, { headers: { Accept: 'text/html' } });
    assert.equal(preview.status, 200);
    assert.match(preview.headers.get('x-robots-tag') || '', /noindex/);
    assert.ok(!(await preview.text()).includes('data-prerendered="blog/'));
    const runner = await fetch(`${origin}/competition-test`, { headers: { Accept: 'text/html' } });
    assert.equal(runner.status, 200, 'Existing participants must retain their test route');
    assert.match(runner.headers.get('x-robots-tag') || '', /noindex/);
    await runner.text();
    // Complete Typing Course app pages: every track's levels and the practice page are private.
    for (const route of [
      '/courses/complete-typing-course/level/5',
      '/courses/complete-typing-course/hindi-remington/level/3',
      '/courses/complete-typing-course/hindi-inscript/level/16',
      '/courses/complete-typing-course/practice/english',
      '/courses/complete-typing-course/practice/hindi-inscript',
    ]) {
      const page = await fetch(`${origin}${route}`, { headers: { Accept: 'text/html' } });
      assert.equal(page.status, 200, `${route} is a course app page`);
      assert.match(page.headers.get('x-robots-tag') || '', /noindex/, `${route} stays out of the index`);
      await page.text();
    }
    for (const route of ['/courses/complete-typing-course/hindi/level/3', '/courses/complete-typing-course/practice/french']) {
      const page = await fetch(`${origin}${route}`, { headers: { Accept: 'text/html' } });
      assert.equal(page.status, 404, `${route} is not a course page`);
      await page.text();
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
    Passage.find = bankReads.find;
    GeneralPublication.findById = bankReads.general;
    NormalPublication.findById = bankReads.normal;
    Course.find = catalogReads.courses;
    CourseCoupon.find = catalogReads.coupons;
    require('../utils/cache').invalidatePattern(/^courses:/);
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
