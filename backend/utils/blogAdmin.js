/**
 * Validation and normalisation for blog posts written in the admin Blog
 * Manager. Pure functions (no database) so they can be unit tested; the
 * routes in routes/blogs.js supply the lookups.
 */
const { sanitizeArticleHtml } = require('./blogContentSanitizer');

const LIMITS = {
  title: 150,
  slug: 120,
  metaTitle: 120,
  metaDescription: 320,
  summary: 320,
  imageAlt: 160,
  focusKeyword: 80,
  author: 80,
  tag: 40,
  tags: 15,
  faqs: 12,
  faqQuestion: 200,
  faqAnswer: 1500,
  relatedPosts: 6,
  content: 500000
};

const STATUSES = ['draft', 'published', 'archived'];

// Paths under /blog/ or /api/blogs/ that a slug must never shadow.
const RESERVED_SLUGS = new Set([
  'preview', 'admin', 'categories', 'sitemap-xml', 'sitemap', 'slug', 'analytics',
  'bulk-actions', 'upload-image', 'new', 'edit', 'page', 'category', 'tag', 'feed', 'rss'
]);

const DEFAULT_CATEGORY_IDS = [
  'typing-tips', 'speed-accuracy', 'learn-typing', 'practice-drills', 'test-exam-guide', 'motivation-challenges'
];

/**
 * The global input sanitizer (middleware/inputSanitizer.js) rewrites every "<" in a JSON body as "&lt;".
 * Plain-text fields are restored and any tags removed, so "a < b" stays text.
 */
const plainText = (value, max) => {
  if (value === undefined || value === null) return '';
  return String(value)
    .replace(/&lt;/g, '<')
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
};

const toSlug = (value) => String(value || '')
  .replace(/&lt;/g, '')
  .toLowerCase()
  .normalize('NFKD')
  .replace(/[̀-ͯ]/g, '')
  .trim()
  .replace(/[^a-z0-9\s_-]/g, '')
  .replace(/[\s_]+/g, '-')
  .replace(/-+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, LIMITS.slug)
  .replace(/-+$/g, '');

/** Error text for a slug, or '' when it is usable. */
const slugProblem = (slug) => {
  if (!slug) return 'URL slug is empty after removing unsupported characters.';
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return 'URL slug may contain only a-z, 0-9 and single hyphens.';
  if (RESERVED_SLUGS.has(slug)) return `"${slug}" is reserved by the site. Choose another URL slug.`;
  // A 24-hex slug would be read as a Mongo id by the public lookup.
  if (/^[a-f0-9]{24}$/.test(slug)) return 'URL slug cannot be a 24-character id.';
  return '';
};

/** Slug for a title that produced nothing usable (e.g. a Hindi-only title). */
const fallbackSlug = (now = Date.now()) => `post-${now.toString(36)}`;

const htmlText = (html) => String(html || '')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/gi, ' ')
  .replace(/&[a-z#0-9]+;/gi, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const wordCount = (html) => {
  const text = htmlText(html);
  return text ? text.split(' ').length : 0;
};

const readTimeFor = (html) => Math.max(1, Math.ceil(wordCount(html) / 200));

/** Cover / OG image: an uploaded file, a site image, or an absolute http(s) URL. */
const cleanImageUrl = (value) => {
  const url = plainText(value, 600);
  if (!url) return '';
  if (/^https?:\/\/[^\s"'<>]+$/i.test(url)) return url;
  if (/^\/(uploads|images)\/[^\s"'<>]*$/.test(url) && !url.includes('..')) return url;
  return null; // invalid
};

const isObjectIdString = (value) => typeof value === 'string' && /^[a-f0-9]{24}$/i.test(value);

/**
 * Article HTML. Prefer the raw body captured before the input sanitizer; fall back to
 * reversing the input sanitizer's "<" encoding for callers that bypassed the capture.
 */
const articleHtml = (rawContent, cleanedContent) => {
  const source = typeof rawContent === 'string'
    ? rawContent
    : String(cleanedContent ?? '').replace(/&lt;/g, '<');
  return sanitizeArticleHtml(source);
};

/**
 * Validates an admin create/update body.
 *
 * @param {object} body          req.body (after the input sanitizer)
 * @param {object} options
 * @param {string} [options.rawContent]  body.content before the input sanitizer
 * @param {string[]} [options.categoryIds] categories that exist
 * @param {string} [options.selfId]      id of the post being edited
 * @param {object} [options.existing]    stored document when editing
 * @returns {{ errors: string[], fields: object, explicitSlug: string }}
 */
const validateBlogInput = (body = {}, options = {}) => {
  const errors = [];
  const fields = {};
  const existing = options.existing || null;

  fields.title = plainText(body.title, LIMITS.title + 1);
  if (!fields.title) errors.push('Title is required.');
  else if (fields.title.length > LIMITS.title) errors.push(`Title must be ${LIMITS.title} characters or fewer.`);

  if (typeof body.content !== 'string' && typeof options.rawContent !== 'string') {
    errors.push('Article content is required.');
  } else {
    const rawLength = String(options.rawContent ?? body.content).length;
    if (rawLength > LIMITS.content) errors.push('Article content is too long.');
    fields.content = articleHtml(options.rawContent, body.content);
    if (!htmlText(fields.content) && !/<(img|iframe)\b/i.test(fields.content)) {
      errors.push('Write some article content before saving.');
    }
  }

  const categoryIds = options.categoryIds && options.categoryIds.length ? options.categoryIds : DEFAULT_CATEGORY_IDS;
  const category = plainText(body.category, 64) || 'typing-tips';
  if (!categoryIds.includes(category)) errors.push(`Unknown category "${category}".`);
  fields.category = category;

  const status = body.status === undefined || body.status === '' ? 'published' : String(body.status);
  if (!STATUSES.includes(status)) errors.push('Status must be draft, published or archived.');
  fields.status = status;

  // Tags: array or comma string, de-duplicated case-insensitively.
  const rawTags = Array.isArray(body.tags) ? body.tags : (typeof body.tags === 'string' ? body.tags.split(',') : []);
  const seenTags = new Set();
  fields.tags = [];
  for (const tag of rawTags) {
    const clean = plainText(tag, LIMITS.tag);
    if (!clean || seenTags.has(clean.toLowerCase())) continue;
    seenTags.add(clean.toLowerCase());
    fields.tags.push(clean);
  }
  if (fields.tags.length > LIMITS.tags) errors.push(`Use at most ${LIMITS.tags} tags.`);

  fields.author = plainText(body.author, LIMITS.author) || 'TypingHub';
  fields.featured = body.featured === true || body.featured === 'true';

  for (const key of ['metaTitle', 'metaDescription', 'summary', 'imageAlt', 'focusKeyword']) {
    const value = plainText(body[key], LIMITS[key] + 1);
    if (value.length > LIMITS[key]) errors.push(`${key} must be ${LIMITS[key]} characters or fewer.`);
    fields[key] = value.slice(0, LIMITS[key]);
  }

  for (const key of ['image', 'ogImage']) {
    const url = cleanImageUrl(body[key]);
    if (url === null) errors.push(`${key === 'image' ? 'Cover image' : 'Social share image'} must be an uploaded image or an http(s) URL.`);
    fields[key] = url || null;
  }
  // An OG image equal to the cover is the old auto-fill; store "use cover".
  if (fields.ogImage && fields.ogImage === fields.image) fields.ogImage = null;

  if (body.publishedAt === undefined) {
    // Leave the stored value alone.
  } else if (body.publishedAt === null || body.publishedAt === '') {
    fields.publishedAt = null;
  } else {
    const date = new Date(body.publishedAt);
    if (Number.isNaN(date.getTime())) errors.push('Publish date is not a valid date.');
    else fields.publishedAt = date;
  }

  // FAQ items (optional), plain text for FAQPage schema.
  if (body.faqs !== undefined) {
    if (!Array.isArray(body.faqs)) {
      errors.push('FAQs must be a list.');
    } else {
      fields.faqs = [];
      body.faqs.forEach((item, index) => {
        const question = plainText(item && item.question, LIMITS.faqQuestion + 1);
        const answer = plainText(item && item.answer, LIMITS.faqAnswer + 1);
        if (!question && !answer) return;
        if (!question || !answer) errors.push(`FAQ ${index + 1} needs both a question and an answer.`);
        if (question.length > LIMITS.faqQuestion) errors.push(`FAQ ${index + 1} question is too long.`);
        if (answer.length > LIMITS.faqAnswer) errors.push(`FAQ ${index + 1} answer is too long.`);
        fields.faqs.push({ question: question.slice(0, LIMITS.faqQuestion), answer: answer.slice(0, LIMITS.faqAnswer) });
      });
      if (fields.faqs.length > LIMITS.faqs) errors.push(`Use at most ${LIMITS.faqs} FAQ items.`);
    }
  }

  // Related posts (optional, manual pick).
  if (body.relatedPosts !== undefined) {
    if (!Array.isArray(body.relatedPosts)) {
      errors.push('Related posts must be a list.');
    } else {
      const ids = [];
      for (const raw of body.relatedPosts) {
        const id = String(raw && typeof raw === 'object' ? raw._id : raw || '');
        if (!isObjectIdString(id)) { errors.push('Related posts contain an invalid id.'); break; }
        if (options.selfId && id === String(options.selfId)) continue;
        if (!ids.includes(id)) ids.push(id);
      }
      if (ids.length > LIMITS.relatedPosts) errors.push(`Pick at most ${LIMITS.relatedPosts} related posts.`);
      fields.relatedPosts = ids;
    }
  }

  // Read time: recomputed unless the admin typed a different number.
  const requested = Number(body.readTime);
  const computed = fields.content ? readTimeFor(fields.content) : 0;
  const untouched = !requested || (existing && requested === Number(existing.readTime || 0) && existing.content !== fields.content);
  if (!untouched && (!Number.isFinite(requested) || requested < 1 || requested > 180)) {
    errors.push('Read time must be between 1 and 180 minutes.');
  }
  fields.readTime = untouched ? computed : Math.round(requested);

  // Slug: explicit value is validated; otherwise derive from the title.
  let explicitSlug = '';
  if (typeof body.slug === 'string' && body.slug.trim()) {
    explicitSlug = toSlug(body.slug);
    const problem = slugProblem(explicitSlug);
    if (problem) errors.push(problem);
  }

  return { errors, fields, explicitSlug };
};

/** Fields whose change means the article itself changed (dateModified). */
const CONTENT_FIELDS = ['title', 'content', 'summary', 'faqs', 'image', 'imageAlt', 'metaTitle', 'metaDescription'];

const sameValue = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

const contentChanged = (existing, fields) => CONTENT_FIELDS.some((key) => {
  if (!(key in fields)) return false;
  const before = existing ? existing[key] : undefined;
  const plainBefore = before && typeof before.toObject === 'function' ? before.toObject() : before;
  const normalise = (v) => (Array.isArray(v) ? v.map((f) => ({ question: f.question, answer: f.answer })) : (v || ''));
  return key === 'faqs' ? !sameValue(normalise(plainBefore), normalise(fields[key])) : !sameValue(plainBefore || '', fields[key] || '');
});

module.exports = {
  LIMITS,
  RESERVED_SLUGS,
  DEFAULT_CATEGORY_IDS,
  plainText,
  toSlug,
  slugProblem,
  fallbackSlug,
  htmlText,
  wordCount,
  readTimeFor,
  cleanImageUrl,
  articleHtml,
  validateBlogInput,
  contentChanged
};

/**
 * Express middleware, mounted before the input sanitizer: keeps the untouched article
 * HTML of an admin blog create/update on req.rawBlogContent. The input sanitizer turns
 * every "<" into "&lt;", which stored the article as escaped text that the
 * request-time crawler snapshot then printed literally. The route still
 * authenticates the admin and runs sanitizeArticleHtml on this value.
 */
const captureRawBlogContent = (req, res, next) => {
  const isWrite = (req.method === 'POST' && /^\/api\/blogs\/?$/.test(req.path))
    || (req.method === 'PUT' && /^\/api\/blogs\/[a-f0-9]{24}\/?$/i.test(req.path));
  if (isWrite && req.body && typeof req.body.content === 'string') {
    Object.defineProperty(req, 'rawBlogContent', { value: req.body.content, enumerable: false });
  }
  next();
};

module.exports.captureRawBlogContent = captureRawBlogContent;
