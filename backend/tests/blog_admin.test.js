/**
 * Admin blog flow: HTML sanitising, input validation, raw-content capture
 * ahead of the input sanitizer, create/update route behaviour, public related posts
 * and old-slug redirects.
 *
 * Pure unit tests. Mongoose statics and Document#save are stubbed, so no
 * database connection is opened.
 */
// routes/blogs requires config.js, which insists on these fields. CI and a
// repo-root run have no backend/.env, so give placeholders (only when unset);
// nothing here connects anywhere.
for (const [key, value] of Object.entries({
  PORT: '0',
  MONGO_URI: 'mongodb://127.0.0.1:1/blog-admin-test-unused',
  ACCESS_TOKEN_SECRET: 'test-access-secret',
  REFRESH_TOKEN_SECRET: 'test-refresh-secret',
  JWT_SECRET: 'test-jwt-secret',
  DEFAULT_ADMIN_EMAIL: 'admin@test.local',
  DEFAULT_ADMIN_PASSWORD: 'test-password',
  FRONTEND_URL: 'https://typinghub.in'
})) {
  if (!process.env[key]) process.env[key] = value;
}
const { sanitizeArticleHtml } = require('../utils/blogContentSanitizer');
const {
  validateBlogInput, contentChanged, toSlug, slugProblem, captureRawBlogContent, plainText, readTimeFor
} = require('../utils/blogAdmin');
const { createBlogSlugRedirects } = require('../middleware/blogSlugRedirects');
const Blog = require('../models/Blog');
const BlogCategory = require('../models/BlogCategory');

const ID_A = '64b7f0c2a1b2c3d4e5f60711';
const ID_B = '64b7f0c2a1b2c3d4e5f60722';
const ID_C = '64b7f0c2a1b2c3d4e5f60733';

const makeRes = () => {
  const res = { statusCode: 200, body: null, redirectedTo: null };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (payload) => { res.body = payload; return res; };
  res.redirect = (code, url) => { res.statusCode = code; res.redirectedTo = url; return res; };
  res.on = () => res;
  return res;
};

const lean = (value) => ({ select: () => ({ lean: async () => value }), lean: async () => value });

const routeHandler = (router, method, routePath) => {
  const layer = router.stack.find((l) => l.route && l.route.path === routePath && l.route.methods[method]);
  const stack = layer.route.stack;
  return stack[stack.length - 1].handle;
};

const STUBS = [
  [Blog, ['findOne', 'findById', 'find', 'exists', 'countDocuments']],
  [BlogCategory, ['find']]
];
const originalSave = Blog.prototype.save;
const clearStubs = () => {
  for (const [model, names] of STUBS) for (const name of names) delete model[name];
  Blog.prototype.save = originalSave;
};

function runSanitizerTests(assert) {
  const quill = '<h2>Heading</h2><p class="ql-align-center">Hello <strong>world</strong> &lt;tag&gt; &amp; more</p>'
    + '<ol><li data-list="bullet">One</li></ol><p><a href="/ssc-cgl-test" target="_blank">SSC CGL test</a></p>'
    + '<p><img src="/uploads/blog-images/blog-1.png" alt="Chart"></p>'
    + '<iframe class="ql-video" frameborder="0" allowfullscreen="true" src="https://www.youtube.com/embed/abc123"></iframe>'
    + '<table><tbody><tr><td data-row="r1" colspan="2">Cell</td></tr></tbody></table>';
  const clean = sanitizeArticleHtml(quill);
  assert(clean.includes('<h2>Heading</h2>') && clean.includes('<p class="ql-align-center">'), 'Sanitiser keeps Quill headings and alignment classes');
  assert(clean.includes('&lt;tag&gt; &amp; more'), 'Sanitiser keeps escaped text as text');
  assert(clean.includes('<li data-list="bullet">'), 'Sanitiser keeps Quill list data attributes');
  assert(clean.includes('href="/ssc-cgl-test"') && clean.includes('rel="noopener noreferrer"'), 'Internal links survive; target=_blank gains rel=noopener');
  assert(clean.includes('<img src="/uploads/blog-images/blog-1.png" alt="Chart">'), 'Uploaded inline images and alt text survive');
  assert(clean.includes('src="https://www.youtube.com/embed/abc123"') && clean.includes('</iframe>'), 'YouTube embeds survive');
  assert(clean.includes('<td data-row="r1" colspan="2">'), 'Table cells keep span and table-module attributes');

  const attacks = [
    '<script>alert(1)</script>',
    '<img src=x onerror=alert(1)>',
    '<a href="javascript:alert(1)">x</a>',
    '<a href="jav&#x61;script:alert(1)">x</a>',
    '<a href=" java\tscript:alert(1)">x</a>',
    '<iframe src="https://evil.example/embed"></iframe>',
    '<svg onload=alert(1)><circle/></svg>',
    '<p style="background:url(javascript:alert(1))">x</p>',
    '<img src="data:text/html;base64,PHNjcmlwdD4=">',
    '<object data="x.swf"></object>',
    '<p onclick="alert(1)">x</p>',
    '<<script>script>alert(1)<</script>/script>',
    '<a href="//evil.example">x</a>',
    '<!--<img src=x onerror=alert(1)>-->'
  ];
  for (const attack of attacks) {
    const out = sanitizeArticleHtml(attack);
    const dangerous = /<script|onerror|onload|onclick|javascript:|evil\.example|<svg|<object|data:text|url\(/i.test(out);
    assert(!dangerous, `Sanitiser neutralises ${attack.slice(0, 40)}`);
  }
  assert(sanitizeArticleHtml('<iframe src="https://evil.example/x"><p>inner</p></iframe><p>after</p>') === '<p>inner</p><p>after</p>', 'A dropped iframe does not leave a stray closing tag');
  assert(sanitizeArticleHtml('a < b') === 'a &lt; b', 'A bare "<" is escaped');
  assert(sanitizeArticleHtml(null) === '', 'Non-string content becomes empty');
}

function runValidationTests(assert) {
  const base = { title: 'How to type faster', content: '<p>Practice every day for twenty minutes.</p>', category: 'typing-tips' };
  let r = validateBlogInput(base);
  assert(r.errors.length === 0, 'Minimal valid post passes validation');
  assert(r.fields.status === 'published' && r.fields.author === 'TypingHub', 'Status and author default as before');
  assert(r.fields.readTime === 1, 'Read time is computed from the article words');

  assert(validateBlogInput({ ...base, title: '  ' }).errors.length > 0, 'Missing title is rejected');
  assert(validateBlogInput({ ...base, content: '<p>&nbsp;</p>' }).errors.length > 0, 'Empty article body is rejected');
  assert(validateBlogInput({ ...base, content: '<p><img src="/uploads/blog-images/a.png"></p>' }).errors.length === 0, 'An image-only body is allowed');
  assert(validateBlogInput({ ...base, category: 'nope' }).errors.some((e) => /category/i.test(e)), 'Unknown category is rejected');
  assert(validateBlogInput({ ...base, category: 'custom-cat' }, { categoryIds: ['typing-tips', 'custom-cat'] }).errors.length === 0, 'Admin-created categories are accepted');
  assert(validateBlogInput({ ...base, status: 'live' }).errors.length > 0, 'Unknown status is rejected');
  assert(validateBlogInput({ ...base, image: 'javascript:alert(1)' }).errors.length > 0, 'Unsafe cover image URL is rejected');
  assert(validateBlogInput({ ...base, image: '/uploads/blog-images/a.png' }).fields.image === '/uploads/blog-images/a.png', 'Uploaded cover path is accepted');
  assert(validateBlogInput({ ...base, image: '/uploads/a.png', ogImage: '/uploads/a.png' }).fields.ogImage === null, 'OG image equal to the cover is stored as "use cover"');
  assert(validateBlogInput({ ...base, publishedAt: 'not a date' }).errors.length > 0, 'Invalid publish date is rejected');
  assert(validateBlogInput({ ...base, publishedAt: '' }).fields.publishedAt === null, 'Empty publish date clears the schedule');
  assert(!('publishedAt' in validateBlogInput(base).fields), 'Omitted publish date leaves the stored value');

  r = validateBlogInput({ ...base, tags: ['SSC', 'ssc', ' typing ', ''] });
  assert(r.fields.tags.join(',') === 'SSC,typing', 'Tags are trimmed and de-duplicated');
  assert(validateBlogInput({ ...base, tags: 'a, b' }).fields.tags.length === 2, 'Comma-separated tags are accepted');

  // The input sanitizer encodes "<" in every JSON string.
  assert(plainText('Speed &lt; accuracy') === 'Speed < accuracy', 'Plain fields undo the xss-clean "<" encoding');
  assert(plainText('Hi <b>there</b>') === 'Hi there', 'Plain fields drop tags');
  r = validateBlogInput({ ...base, content: '&lt;p>Encoded &amp;lt;b&gt; text&lt;/p>' });
  assert(r.fields.content === '<p>Encoded &amp;lt;b&gt; text</p>', 'Fallback reverses the xss-clean encoding of the article');
  r = validateBlogInput({ ...base, content: '&lt;p>ignored&lt;/p>' }, { rawContent: '<p>Raw &lt;b&gt; text</p>' });
  assert(r.fields.content === '<p>Raw &lt;b&gt; text</p>', 'Captured raw article HTML is preferred and keeps literal "&lt;"');

  // Slugs.
  assert(toSlug('  SSC CGL: Typing Tips!! ') === 'ssc-cgl-typing-tips', 'Slug is normalised');
  assert(toSlug('Café Naïve') === 'cafe-naive', 'Accents are folded into the slug');
  assert(slugProblem('preview') !== '' && slugProblem('64b7f0c2a1b2c3d4e5f60711') !== '', 'Reserved and id-shaped slugs are refused');
  assert(validateBlogInput({ ...base, slug: 'हिंदी' }).errors.some((e) => /slug/i.test(e)), 'A slug that normalises to nothing is refused');
  assert(validateBlogInput({ ...base, slug: 'My Custom URL' }).explicitSlug === 'my-custom-url', 'Explicit slug is normalised');

  // FAQs and related posts.
  r = validateBlogInput({ ...base, faqs: [{ question: 'Is it free?', answer: 'Yes.' }, { question: '', answer: '' }] });
  assert(r.errors.length === 0 && r.fields.faqs.length === 1, 'Blank FAQ rows are dropped');
  assert(validateBlogInput({ ...base, faqs: [{ question: 'Only a question', answer: '' }] }).errors.length > 0, 'Half-filled FAQ row is rejected');
  r = validateBlogInput({ ...base, relatedPosts: [ID_A, ID_A, ID_B, ID_C] }, { selfId: ID_C });
  assert(r.fields.relatedPosts.join(',') === `${ID_A},${ID_B}`, 'Related posts are de-duplicated and exclude the post itself');
  assert(validateBlogInput({ ...base, relatedPosts: ['nope'] }).errors.length > 0, 'Invalid related id is rejected');

  // Read time on edit.
  const existing = { content: '<p>old</p>', readTime: 7 };
  const longText = `<p>${'word '.repeat(450)}</p>`;
  assert(validateBlogInput({ ...base, content: longText, readTime: 7 }, { existing }).fields.readTime === readTimeFor(longText), 'Untouched read time is recomputed when the article changes');
  assert(validateBlogInput({ ...base, content: '<p>old</p>', readTime: 9 }, { existing }).fields.readTime === 9, 'A manually changed read time is kept');

  // dateModified.
  const stored = { title: 'A', content: '<p>x</p>', summary: '', faqs: undefined, image: null, imageAlt: '', metaTitle: '', metaDescription: '' };
  assert(!contentChanged(stored, { title: 'A', content: '<p>x</p>', image: null, featured: true }), 'Featured / status changes do not move dateModified');
  assert(contentChanged(stored, { title: 'A', content: '<p>y</p>' }), 'An article text change moves dateModified');
  assert(contentChanged(stored, { faqs: [{ question: 'q', answer: 'a' }] }), 'Adding FAQs moves dateModified');
}

function runCaptureTests(assert) {
  const { clean } = require('../middleware/inputSanitizer');
  const body = { title: 'T', content: '<p>Hello <a href="/x">x</a></p>' };
  const req = { method: 'POST', path: '/api/blogs', body };
  captureRawBlogContent(req, null, () => {});
  req.body = clean(req.body);
  assert(req.body.content.startsWith('&lt;p>'), 'the input sanitizer still encodes the body (precondition)');
  assert(req.rawBlogContent === '<p>Hello <a href="/x">x</a></p>', 'Raw article HTML is captured before the input sanitizer');
  assert(!Object.keys(req).includes('rawBlogContent'), 'Captured content is not enumerable');

  const put = { method: 'PUT', path: `/api/blogs/${ID_A}`, body: { content: '<p>x</p>' } };
  captureRawBlogContent(put, null, () => {});
  assert(put.rawBlogContent === '<p>x</p>', 'Raw content is captured for updates');
  const other = { method: 'POST', path: `/api/blogs/${ID_A}/comments`, body: { content: '<p>x</p>' } };
  captureRawBlogContent(other, null, () => {});
  assert(other.rawBlogContent === undefined, 'Comments and other routes are not captured');
}

async function runRouteTests(assert) {
  const router = require('../routes/blogs');
  const create = routeHandler(router, 'post', '/');
  const update = routeHandler(router, 'put', '/:id');
  const bySlug = routeHandler(router, 'get', '/slug/:slug');
  const saved = [];

  try {
    clearStubs();
    BlogCategory.find = () => lean([{ id: 'typing-tips' }, { id: 'learn-typing' }]);
    Blog.findOne = () => lean(null);
    Blog.countDocuments = async (filter) => (filter._id.$in || []).length;
    Blog.prototype.save = async function save() { saved.push(this); return this; };

    let res = makeRes();
    await create({ body: { title: 'New post', content: '&lt;p>Body text&lt;/p>', category: 'learn-typing', faqs: [{ question: 'Q?', answer: 'A.' }] }, rawBlogContent: '<p>Body <script>x</script>text</p>' }, res);
    assert(res.statusCode === 201, 'Create returns 201');
    const created = saved[saved.length - 1];
    assert(created.content === '<p>Body text</p>', 'Create stores sanitised raw HTML, not xss-clean escaped text');
    assert(created.faqs.length === 1 && created.contentUpdatedAt instanceof Date, 'Create stores FAQs and dateModified');

    res = makeRes();
    await create({ body: { title: '', content: '<p>x</p>' } }, res);
    assert(res.statusCode === 400 && Array.isArray(res.body.errors), 'Create validation errors are a 400 with an errors list');

    Blog.findOne = () => lean({ _id: ID_B, title: 'Older post' });
    res = makeRes();
    await create({ body: { title: 'Dup', content: '<p>x</p>', slug: 'taken-slug' } }, res);
    assert(res.statusCode === 409 && /Older post/.test(res.body.message), 'An explicit slug used by another post is a 409 naming that post');

    // Update: slug rename and dateModified rules.
    const doc = new Blog({
      title: 'Old', content: '<p>Same</p>', category: 'typing-tips', slug: 'old-slug', status: 'published',
      readTime: 1, contentUpdatedAt: new Date('2026-01-01T00:00:00Z')
    });
    Blog.findById = async () => doc;
    Blog.findOne = () => lean(null);
    res = makeRes();
    await update({ params: { id: ID_A }, body: { title: 'Old', content: '<p>Same</p>', category: 'typing-tips', featured: true, readTime: 1 } }, res);
    assert(res.statusCode === 200 && doc.featured === true, 'Update applies non-content fields');
    assert(doc.contentUpdatedAt.toISOString() === '2026-01-01T00:00:00.000Z', 'Non-content edit keeps dateModified');

    res = makeRes();
    await update({ params: { id: ID_A }, body: { title: 'Old', content: '<p>Changed</p>', category: 'typing-tips', slug: 'new-slug', relatedPosts: [ID_B] } }, res);
    assert(doc.slug === 'new-slug' && doc.content === '<p>Changed</p>', 'Update applies the new slug and content');
    assert(doc.contentUpdatedAt > new Date('2026-01-02T00:00:00Z'), 'Content edit moves dateModified');
    assert(doc.relatedPosts.map(String).join() === ID_B, 'Update stores related posts');

    res = makeRes();
    await update({ params: { id: 'bad' }, body: {} }, res);
    assert(res.statusCode === 400, 'Update rejects a malformed id');

    // Public slug lookup: renamed slug and related posts.
    const live = { _id: ID_A, slug: 'new-slug', title: 'Live', status: 'published', trashed: false, publishedAt: null, comments: [], relatedPosts: [ID_C, ID_B], previousSlugs: ['old-slug'] };
    Blog.findOne = async (filter) => (filter.previousSlugs === 'old-slug' ? live : null);
    Blog.find = () => ({ select: () => ({ lean: async () => [{ _id: ID_B, title: 'B', slug: 'b' }] }) });
    res = makeRes();
    await bySlug({ params: { slug: 'old-slug' } }, res);
    assert(res.statusCode === 200 && res.body.slug === 'new-slug', 'Old slug resolves to the renamed live post');
    assert(res.body.previousSlugs === undefined, 'Public payload does not expose slug history');
    assert(res.body.related.length === 1 && res.body.related[0].slug === 'b', 'Public payload resolves only live related posts');

    Blog.findOne = async () => null;
    res = makeRes();
    await bySlug({ params: { slug: 'missing' } }, res);
    assert(res.statusCode === 404, 'Unknown slug is a 404');
  } finally {
    clearStubs();
  }
}

async function runRedirectTests(assert) {
  const fakeModel = (liveSlugs, renamed) => ({
    exists: async (filter) => liveSlugs.includes(filter.slug),
    findOne: (filter) => ({ select: () => ({ lean: async () => (renamed[filter.previousSlugs] || null) }) })
  });
  const run = async (model, reqPath, method = 'GET', originalUrl = reqPath) => {
    const mw = createBlogSlugRedirects(() => model);
    const res = makeRes();
    let nexted = false;
    await mw({ method, path: reqPath, originalUrl }, res, () => { nexted = true; });
    return { res, nexted };
  };
  const model = fakeModel(['current', 'reused'], { old: { slug: 'current' }, reused: { slug: 'current' } });
  let out = await run(model, '/blog/old', 'GET', '/blog/old?utm=x');
  assert(out.res.statusCode === 301 && out.res.redirectedTo === '/blog/current?utm=x', 'Old slug 301s to the current slug with the query');
  out = await run(model, '/blog/current');
  assert(out.nexted && !out.res.redirectedTo, 'A live slug is served normally');
  out = await run(model, '/blog/reused');
  assert(out.nexted, 'A live post that reuses an old slug wins over the redirect');
  out = await run(model, '/blog/unknown');
  assert(out.nexted, 'Unknown slug falls through to the 404 handler');
  out = await run(model, '/blog/old', 'POST');
  assert(out.nexted, 'Only GET/HEAD are redirected');
  out = await run({ exists: async () => { throw new Error('db down'); } }, '/blog/old');
  assert(out.nexted, 'Lookup errors fall through');
}

async function runBlogAdminTests(assert) {
  console.log('\n\x1b[33m%s\x1b[0m', '--- Blog Admin Unit Tests ---');
  runSanitizerTests(assert);
  runValidationTests(assert);
  runCaptureTests(assert);
  await runRouteTests(assert);
  await runRedirectTests(assert);
}

module.exports = { runBlogAdminTests };
