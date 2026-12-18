/**
 * Article helpers shared by the public blog page (React) and the crawler
 * snapshot (backend/utils/blogCrawlerHtml.js, prerender and agentHandler).
 * Both sides must produce the same heading anchors, FAQ list, practice links,
 * related posts and schema, so this file is plain CommonJS with no DOM.
 *
 * Practice links only point at real routes. Exam copy comes from
 * examUniqueCopy.js; do not invent exam rules or outcomes here.
 */
const { examUniqueCopy } = require('./examUniqueCopy');
const coverSlugs = require('./blogCovers.json');

const SITE = 'https://typinghub.in';
const PUBLISHER_LOGO = `${SITE}/images/Main_LOGO.webp`;

const BLOG_CATEGORY_NAMES = {
  'typing-tips': 'Typing Tips & Tricks',
  'speed-accuracy': 'Speed & Accuracy',
  'learn-typing': 'Learn Typing',
  'practice-drills': 'Practice & Drills',
  'test-exam-guide': 'Test & Exam Guide',
  'motivation-challenges': 'Motivation & Challenges'
};

const blogCategoryName = (id) => {
  const key = String(id || '').trim();
  if (!key) return 'Articles';
  if (BLOG_CATEGORY_NAMES[key]) return BLOG_CATEGORY_NAMES[key];
  return key.split('-').filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
};

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'", '#039': "'" };

const decodeEntities = (value) => String(value || '')
  .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+\d*);/gi, (match, code) => {
    const key = code.toLowerCase();
    if (ENTITIES[key] !== undefined) return ENTITIES[key];
    if (key.startsWith('#x')) return String.fromCodePoint(parseInt(key.slice(2), 16) || 32);
    if (key.startsWith('#')) return String.fromCodePoint(parseInt(key.slice(1), 10) || 32);
    return match;
  });

const ESCAPED_TAG = /&lt;\/?(?:p|h[1-6]|div|ul|ol|li|table|thead|tbody|tr|td|th|strong|b|em|i|a|br|blockquote|figure|figcaption|img|span|code|pre)\b/i;
const REAL_BLOCK_TAG = /<(?:p|h[1-6]|div|ul|ol|li|table|blockquote|figure)\b/i;

/**
 * Posts saved through the old admin were stored HTML-escaped ("&lt;p&gt;").
 * Those are decoded once so the markup renders; normal HTML that merely
 * mentions "&lt;" in its text is left alone.
 */
const decodeEscapedArticle = (html) => {
  const source = String(html || '');
  if (!ESCAPED_TAG.test(source) || REAL_BLOCK_TAG.test(source)) return source;
  return source
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/gi, '&');
};

/** Visible text of an HTML fragment (tags removed, entities decoded, spaces collapsed). */
const htmlToText = (html) => decodeEntities(String(html || '').replace(/<[^>]+>/g, ' '))
  .replace(/\s+/g, ' ')
  .trim();

const slugifyHeading = (text) => String(text || '')
  .toLowerCase()
  .replace(/&/g, ' and ')
  .replace(/[^a-z0-9\s-]/g, '')
  .trim()
  .replace(/[\s_]+/g, '-')
  .replace(/-+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 64)
  .replace(/-+$/g, '');

/** Returns a function giving a stable, unique id per heading text. */
const headingIdFactory = () => {
  const used = new Map();
  return (text) => {
    const base = slugifyHeading(text) || 'section';
    const count = used.get(base) || 0;
    used.set(base, count + 1);
    return count ? `${base}-${count + 1}` : base;
  };
};

const sameText = (a, b) => htmlToText(a).toLowerCase() === String(b || '').trim().toLowerCase();

/**
 * Normalises article headings for both renderers:
 * - an h1/h2 that repeats the post title is dropped (the page already has it),
 * - remaining h1s become h2 so the page keeps a single h1,
 * - every h2/h3 gets a slug id (used by the table of contents).
 * Returns { html, toc } where toc = [{ id, text, level }].
 */
const prepareArticleHeadings = (html, title) => {
  const nextId = headingIdFactory();
  const toc = [];
  const out = String(html || '').replace(/<h([1-3])\b([^>]*)>([\s\S]*?)<\/h\1>/gi, (match, lvl, attrs, inner) => {
    const level = Number(lvl);
    const text = htmlToText(inner);
    if (level <= 2 && title && sameText(inner, title)) return '';
    if (!text) return match;
    const tag = level === 1 ? 2 : level;
    const id = nextId(text);
    const cleanAttrs = String(attrs || '').replace(/\s+id\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    toc.push({ id, text, level: tag });
    return `<h${tag} id="${id}"${cleanAttrs}>${inner}</h${tag}>`;
  });
  return { html: out, toc };
};

const FAQ_HEADING = /\b(faqs?|frequently asked|common (?:preparation |exam |typing )?questions|questions (?:and|&) answers)\b/i;

/**
 * FAQ items that are already visible in the article: an h2 named like an FAQ
 * section, followed by h3 questions (ending in "?") and their answer text.
 * Used for FAQPage schema only, so the schema always matches the page.
 */
const extractArticleFaqs = (html) => {
  const source = String(html || '');
  const heads = [];
  const re = /<h([2-3])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
  let m;
  while ((m = re.exec(source))) {
    heads.push({ level: Number(m[1]), text: htmlToText(m[2]), start: m.index, end: re.lastIndex });
  }
  const faqs = [];
  heads.forEach((head, i) => {
    if (head.level !== 2 || !FAQ_HEADING.test(head.text)) return;
    for (let j = i + 1; j < heads.length && heads[j].level === 3; j += 1) {
      const q = heads[j];
      if (!/\?\s*$/.test(q.text)) continue;
      const stop = heads[j + 1] ? heads[j + 1].start : source.length;
      // Stop at the next block that is not part of an answer (e.g. a closing CTA box).
      const answerHtml = source.slice(q.end, stop);
      const answer = htmlToText(answerHtml);
      if (answer.length >= 12) faqs.push({ question: q.text, answer: answer.slice(0, 1200) });
    }
  });
  return faqs.slice(0, 12);
};

const GENERAL_PRACTICE = {
  '/typing-test': {
    label: 'Free Typing Test',
    desc: 'English and Hindi (Kruti Dev, Mangal). Pick 1 to 15 minutes and get gross and net WPM, accuracy and an error report.',
    tone: 'blue'
  },
  '/exam-wise-test': {
    label: 'Government Exam Typing Tests',
    desc: 'Free exam-pattern tests for SSC CGL DEST, SSC CHSL, RRB NTPC, Supreme Court JCA, High Court and Police exams.',
    tone: 'green'
  },
  '/live-typing-test': {
    label: 'Live Typing Test',
    desc: 'A free timed test opens every day in a fixed IST window for exams whose typing test is coming up.',
    tone: 'orange'
  },
  '/typing-certificate-test': {
    label: 'Typing Certificate Test',
    desc: 'Take three timed assessments and record your practice speed and accuracy with a free, verifiable certificate.',
    tone: 'purple'
  }
};

/** Category colour family and topic icon key (icons are mapped in the UI). */
const BLOG_CATEGORY_LOOK = {
  'typing-tips': { tone: 'blue', icon: 'keyboard' },
  'speed-accuracy': { tone: 'orange', icon: 'bolt' },
  'learn-typing': { tone: 'green', icon: 'graduation' },
  'practice-drills': { tone: 'purple', icon: 'bullseye' },
  'test-exam-guide': { tone: 'navy', icon: 'clipboard' },
  'motivation-challenges': { tone: 'rose', icon: 'fire' }
};

const blogCategoryLook = (id) => BLOG_CATEGORY_LOOK[String(id || '')] || BLOG_CATEGORY_LOOK['typing-tips'];

// Ordered: the first rules are the most specific. Matched against the title,
// slug and tags only — article bodies mention many exams in passing.
const EXAM_RULES = [
  ['ssc-cgl-test', /\bcgl\b|\bdest\b/i],
  ['ssc-chsl-test', /\bchsl\b|\bldc\b|\bjsa\b|\bdeo\b/i],
  ['rrb-ntpc-test', /\bntpc\b|\brrb\b|railway/i],
  ['delhi-police-hcm-test', /delhi[\s-]police|\bhcm\b/i],
  ['epfo-ssa-test', /\bepfo\b/i],
  ['supreme-court-jca-test', /supreme[\s-]court|\bjca\b/i],
  ['allahabad-high-court-test', /allahabad/i],
  ['delhi-high-court-test', /delhi[\s-]high[\s-]court/i],
  ['patna-high-court-test', /patna/i],
  ['rajasthan-high-court-test', /rajasthan[\s-]high/i],
  ['bombay-high-court-test', /bombay/i],
  ['mp-high-court-test', /\bmp[\s-]high[\s-]court/i],
  ['punjab-haryana-high-court-test', /punjab.{0,6}haryana/i],
  ['mp-cpct-test', /\bcpct\b/i],
  ['up-police-test', /\bup[\s-]police/i],
  ['bihar-police-test', /bihar[\s-]police/i],
  ['kvs-nvs-test', /\bkvs\b|\bnvs\b/i],
  ['aiims-crc-test', /\baiims\b/i],
  ['district-court-test', /district[\s-]court/i]
];

const articleSignal = (blog) => [
  blog && blog.title,
  blog && blog.slug && String(blog.slug).replace(/-/g, ' '),
  ...((blog && Array.isArray(blog.tags)) ? blog.tags.map((t) => String(t).replace(/-/g, ' ')) : [])
].filter(Boolean).join(' | ');

const examRoutesFor = (blog) => {
  const text = articleSignal(blog);
  return EXAM_RULES.filter(([, re]) => re.test(text)).map(([route]) => `/${route}`);
};

/**
 * Up to `max` practice destinations for an article: exam tests it is about
 * first, then the general tools that fit its category.
 */
const practiceLinksFor = (blog, max = 4) => {
  const routes = examRoutesFor(blog);
  const text = articleSignal(blog);
  const category = String((blog && blog.category) || '');
  if (/\bhigh[\s-]court|court exam|legal typing/i.test(text) && !routes.length) routes.push('/exam-wise-test');
  if (category === 'test-exam-guide') routes.push('/exam-wise-test');
  routes.push('/typing-test');
  if (/hindi|kruti|mangal|inscript|remington/i.test(text)) routes.unshift('/typing-test');
  routes.push('/live-typing-test', '/exam-wise-test', '/typing-certificate-test');
  const seen = new Set();
  const links = [];
  routes.forEach((route) => {
    if (seen.has(route) || links.length >= max) return;
    seen.add(route);
    const general = GENERAL_PRACTICE[route];
    if (general) {
      links.push({ route, label: general.label, desc: general.desc, tone: general.tone, exam: false });
      return;
    }
    const copy = examUniqueCopy[route.slice(1)];
    if (!copy) return;
    links.push({ route, label: copy.heading, desc: copy.description, tone: 'purple', exam: true });
  });
  return links;
};

const publishedTime = (blog) => {
  const time = new Date((blog && (blog.publishedAt || blog.createdAt)) || '').getTime();
  return Number.isNaN(time) ? 0 : time;
};

const tagSet = (blog) => new Set(((blog && blog.tags) || []).map((t) => String(t).toLowerCase().replace(/[\s_]+/g, '-')));

/** Same category first, then shared tags or exams, newest breaking ties. */
const pickRelatedArticles = (current, catalog, max = 3) => {
  if (!current || !Array.isArray(catalog)) return [];
  const key = (b) => String((b && (b.slug || b._id)) || '');
  const currentKey = key(current);
  const tags = tagSet(current);
  const exams = new Set(examRoutesFor(current));
  // Posts the editor picked in the admin (relatedPosts ids) come first, in order.
  const pinned = (Array.isArray(current.relatedPosts) ? current.relatedPosts : []).map((id) => String(id));
  return catalog
    .filter((b) => b && b.slug && b.title && key(b) !== currentKey)
    .map((b) => {
      const pin = pinned.indexOf(String(b._id || ''));
      if (pin !== -1) return { b, score: 1000 - pin };
      let score = b.category && b.category === current.category ? 10 : 0;
      tagSet(b).forEach((t) => { if (tags.has(t)) score += 3; });
      examRoutesFor(b).forEach((r) => { if (exams.has(r)) score += 4; });
      return { b, score };
    })
    .sort((x, y) => (y.score - x.score) || (publishedTime(y.b) - publishedTime(x.b)))
    .slice(0, max)
    .map((x) => x.b);
};

/** Chronological neighbours: `previous` is the older post, `next` the newer one. */
const adjacentArticles = (current, catalog) => {
  if (!current || !Array.isArray(catalog)) return { previous: null, next: null };
  const list = catalog.filter((b) => b && b.slug && b.title)
    .slice()
    .sort((a, b) => (publishedTime(a) - publishedTime(b)) || String(a.slug).localeCompare(String(b.slug)));
  const index = list.findIndex((b) => b.slug === current.slug);
  if (index === -1) return { previous: null, next: null };
  return { previous: list[index - 1] || null, next: list[index + 1] || null };
};

const absoluteUrl = (value) => {
  const url = String(value || '').trim();
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  return url.startsWith('/') ? `${SITE}${url}` : '';
};

const COVER_SLUGS = new Set(Array.isArray(coverSlugs) ? coverSlugs : []);
const FALLBACK_SOCIAL_IMAGE = `${SITE}/logo512.png`;

/**
 * Cover image for a post. Branded covers in /images/blog-covers/ (listed in
 * blogCovers.json) override the stored image: .webp for display, .jpg for
 * og:image / schema because some social scrapers skip WebP. Otherwise the
 * admin-uploaded image is used; with neither, `display` is empty and the UI
 * draws a CSS cover, and social cards fall back to the site logo.
 */
const articleCover = (blog) => {
  const slug = String((blog && blog.slug) || '');
  const title = String((blog && blog.title) || '');
  if (slug && COVER_SLUGS.has(slug)) {
    return {
      display: `/images/blog-covers/${slug}.webp`,
      alt: title,
      social: `${SITE}/images/blog-covers/${slug}.jpg`,
      branded: true,
      width: 1200,
      height: 630
    };
  }
  const own = String((blog && blog.image) || '').trim();
  // An uploaded image description only applies when that image is shown.
  const alt = (own && String(blog.imageAlt || '').trim()) || title;
  const social = absoluteUrl((blog && blog.ogImage) || own) || FALLBACK_SOCIAL_IMAGE;
  return { display: own, alt, social, branded: false, width: 1200, height: 630 };
};

/**
 * True for an in-body image that repeats the post's old featured image
 * (the stock photo the branded cover replaced). Such images are hidden, not
 * deleted, so the stored article is untouched.
 */
const isReplacedCoverImage = (blog, src) => {
  const old = String((blog && blog.image) || '').trim();
  if (!old || !src || !COVER_SLUGS.has(String((blog && blog.slug) || ''))) return false;
  const strip = (u) => String(u).trim().replace(/&amp;/g, '&');
  return strip(src) === strip(old);
};

const articleDescription = (blog) => String(
  (blog && (blog.metaDescription || blog.summary)) || htmlToText(blog && blog.content).slice(0, 160) || (blog && blog.title) || ''
).trim();

/** Hero standfirst: the admin summary first, then the meta description. */
const articleLead = (blog) => String(
  (blog && (blog.summary || blog.metaDescription)) || htmlToText(blog && blog.content).slice(0, 160) || ''
).trim();

/**
 * When the article text last changed. contentUpdatedAt is set by the admin on
 * content edits; updatedAt is not used because views and likes move it.
 */
const modifiedTime = (blog) => {
  const published = publishedTime(blog);
  const changed = new Date((blog && blog.contentUpdatedAt) || '').getTime();
  return !Number.isNaN(changed) && changed > published ? changed : published;
};

/**
 * FAQ items for the page and FAQPage schema. Admin-entered FAQs (blog.faqs)
 * win and are rendered as their own visible section; otherwise FAQs already
 * written in the body (an FAQ h2 with h3 questions) are used as they are.
 */
const articleFaqs = (blog, preparedHtml) => {
  const own = (Array.isArray(blog && blog.faqs) ? blog.faqs : [])
    .map((f) => ({ question: htmlToText(f && f.question), answer: htmlToText(f && f.answer) }))
    .filter((f) => f.question && f.answer)
    .slice(0, 12);
  if (own.length) return { faqs: own, separate: true };
  return { faqs: extractArticleFaqs(preparedHtml), separate: false };
};

const articleAuthorName = (blog) => String((blog && blog.author) || '').trim() || 'TypingHub Editorial';

/**
 * BlogPosting + BreadcrumbList (+ FAQPage when the article shows FAQs).
 * dateModified is contentUpdatedAt when the admin recorded a later content
 * edit, else datePublished (updatedAt moves on every view and like).
 */
const buildBlogSchema = (blog, faqs) => {
  const url = `${SITE}/blog/${blog.slug}`;
  const author = articleAuthorName(blog);
  const time = publishedTime(blog);
  const image = articleCover(blog).social;
  const posting = {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: String(blog.title || '').trim().slice(0, 110),
    description: articleDescription(blog),
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    author: /typinghub/i.test(author)
      ? { '@type': 'Organization', name: author, url: SITE }
      : { '@type': 'Person', name: author },
    publisher: {
      '@type': 'Organization',
      '@id': `${SITE}/#organization`,
      name: 'TypingHub',
      url: SITE,
      logo: { '@type': 'ImageObject', url: PUBLISHER_LOGO }
    },
    inLanguage: 'en-IN',
    isPartOf: { '@type': 'Blog', name: 'TypingHub Blog', url: `${SITE}/blog` }
  };
  if (time) {
    posting.datePublished = new Date(time).toISOString();
    posting.dateModified = new Date(modifiedTime(blog)).toISOString();
  }
  if (image) posting.image = [image];
  if (blog.imageAlt && image) posting.image = [{ '@type': 'ImageObject', url: image, caption: String(blog.imageAlt) }];
  if (blog.category) posting.articleSection = blogCategoryName(blog.category);
  if (Array.isArray(blog.tags) && blog.tags.length) posting.keywords = blog.tags.join(', ');
  const words = htmlToText(blog.content).split(' ').filter(Boolean).length;
  if (words) posting.wordCount = words;

  const graph = [
    posting,
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE}/blog` },
        { '@type': 'ListItem', position: 3, name: blogCategoryName(blog.category), item: `${SITE}/blog?category=${encodeURIComponent(blog.category || 'all')}` },
        { '@type': 'ListItem', position: 4, name: String(blog.title || '').trim(), item: url }
      ]
    }
  ];
  if (Array.isArray(faqs) && faqs.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer }
      }))
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
};

/** Smaller Unsplash renditions; other hosts are returned unchanged. */
const resizedImageUrl = (src, width) => {
  const url = String(src || '');
  if (!/^https:\/\/images\.unsplash\.com\//i.test(url)) return url;
  if (/[?&]w=\d+/.test(url)) return url.replace(/([?&]w=)\d+/, `$1${width}`);
  return `${url}${url.includes('?') ? '&' : '?'}w=${width}`;
};

const formatDate = (time) => (time
  ? new Date(time).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })
  : '');

const formatArticleDate = (blog) => formatDate(publishedTime(blog));

/** "Updated" date worth showing: a content edit at least a day after publishing. */
const visibleUpdateTime = (blog) => {
  const modified = modifiedTime(blog);
  return modified - publishedTime(blog) >= 24 * 60 * 60 * 1000 ? modified : 0;
};

/**
 * Splits "Main title: the rest" (or an em/en dash) so the second part can
 * take the navy title highlight used on the trust pages. Returns [title, '']
 * when there is no clear split.
 */
const splitTitleHighlight = (title) => {
  const text = String(title || '').trim();
  const match = text.match(/^(.{8,}?)(:\s+|\s+[—–]\s+)(\S.{2,})$/);
  if (!match) return [text, ''];
  return [`${match[1]}${match[2]}`, match[3]];
};

const readMinutes = (blog) => {
  const stored = Number(blog && blog.readTime);
  if (stored > 0) return Math.round(stored);
  const words = htmlToText(blog && blog.content).split(' ').filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
};

module.exports = {
  SITE,
  BLOG_CATEGORY_NAMES,
  blogCategoryName,
  blogCategoryLook,
  htmlToText,
  decodeEscapedArticle,
  prepareArticleHeadings,
  extractArticleFaqs,
  practiceLinksFor,
  pickRelatedArticles,
  adjacentArticles,
  buildBlogSchema,
  articleDescription,
  articleCover,
  isReplacedCoverImage,
  articleLead,
  articleFaqs,
  articleAuthorName,
  modifiedTime,
  visibleUpdateTime,
  formatDate,
  resizedImageUrl,
  formatArticleDate,
  readMinutes,
  splitTitleHighlight,
  publishedTime
};
