const {
  SITE,
  adjacentArticles,
  articleAuthorName,
  articleDescription,
  articleFaqs,
  articleLead,
  blogCategoryName,
  blogCategoryLook,
  buildBlogSchema,
  formatArticleDate,
  formatDate,
  pickRelatedArticles,
  practiceLinksFor,
  prepareArticleHeadings,
  readMinutes,
  articleCover,
  decodeEscapedArticle,
  isReplacedCoverImage,
  splitTitleHighlight,
  visibleUpdateTime,
  publishedTime
} = require('../../react-frontend/src/data/blogArticleExtras');
const { sanitizeArticleHtml } = require('./blogContentSanitizer');
const { withPublicBootstrap } = require('../../react-frontend/src/utils/publicPageBootstrap');

const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const VIDEO_HOSTS = /^https:\/\/(www\.)?(youtube\.com\/embed\/|youtube-nocookie\.com\/embed\/|player\.vimeo\.com\/video\/)/;

const stripUnsafeArticleHtml = (html) => String(html || '')
  .replace(/<script\b[\s\S]*?<\/script>/gi, '')
  .replace(/<style\b[\s\S]*?<\/style>/gi, '')
  .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>|<iframe\b[^>]*\/?>/gi, (frame) => {
    const src = (frame.match(/\ssrc\s*=\s*["']([^"']+)["']/i) || [])[1] || '';
    return VIDEO_HOSTS.test(src) ? frame : '';
  })
  .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
  .replace(/javascript:/gi, '');

const plainText = (html) => String(html || '')
  .replace(/<[^>]+>/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const isSafeBlogSlug = (slug) => (
  typeof slug === 'string'
  && slug.length > 0
  && slug.length <= 200
  && slug !== 'preview'
  && !slug.includes('/')
  && !slug.includes('\\')
  && !slug.includes('..')
);

/** Every publicly listed post (published, not trashed, not scheduled for later). */
const publishedBlogsFilter = () => ({
  status: 'published',
  trashed: { $ne: true },
  $and: [{ $or: [{ publishedAt: null }, { publishedAt: { $lte: new Date() } }] }]
});

const publishedBlogFilter = (slug) => {
  const identifier = /^[a-f0-9]{24}$/i.test(slug)
    ? { $or: [{ slug }, { _id: slug }] }
    : { slug };
  return { ...identifier, ...publishedBlogsFilter() };
};

/** Fields the related list and previous/next links need (no article bodies). */
const CATALOG_FIELDS = 'slug title category tags image readTime publishedAt createdAt metaDescription summary';
const PUBLIC_ARTICLE_FIELDS = (`_id ${CATALOG_FIELDS} content views likes author metaTitle ogImage updatedAt imageAlt faqs relatedPosts contentUpdatedAt`).split(' ');
const publicFields = (record, fields) => Object.fromEntries(fields.filter(key => record[key] !== undefined).map(key => [key, record[key]]));

const blogArticleRoute = (slug) => `blog/${slug}`;

const articleSeo = (blog) => {
  const title = String(blog.metaTitle || blog.title || 'TypingHub Blog').trim();
  const description = articleDescription(blog) || title;
  return { title, description };
};

const absoluteUrl = (value) => {
  const url = String(value || '').trim();
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  return url.startsWith('/') ? `${SITE}${url}` : '';
};

const buildArticleSchema = (blog, faqs) => JSON.stringify(buildBlogSchema(blog, faqs))
  // "<" cannot close the script element once escaped.
  .replace(/</g, '\\u003c');

// Author type overrides the React page also strips: the article CSS owns
// font, size, line height and text colour. Backgrounds (callout boxes) stay.
// A box with its own background keeps its text colour (children inherit it
// through the article CSS), so a dark callout never ends up with dark text.
const cleanInlineStyle = (style) => (/background/i.test(style) ? style : style.replace(/(?:^|;)\s*color\s*:\s*[^;]+;?/gi, ';'))
  .replace(/white-space\s*:\s*[^;]+;?/gi, '')
  .replace(/font-family\s*:\s*[^;]+;?/gi, '')
  .replace(/font-size\s*:\s*[^;]+;?/gi, '')
  .replace(/line-height\s*:\s*[^;]+;?/gi, '')
  .replace(/^[\s;]+|[\s;]+$/g, '')
  .replace(/;;+/g, ';')
  .trim();

const normaliseLegacyMarkup = (html) => html
  .replace(/\sstyle\s*=\s*"([^"]*)"/gi, (match, style) => {
    const cleaned = cleanInlineStyle(style);
    return cleaned ? ` style="${cleaned}"` : '';
  })
  // Empty paragraphs (editor spacing) collapse, as on the React page.
  .replace(/<p(?:\s[^>]*)?>(?:\s|&nbsp;|&#160;|<br\s*\/?>)*<\/p>/gi, '');

/** Same body preparation as the React page (anchors, tables, images, links). */
const prepareArticleBody = (blog) => {
  const { html, toc } = prepareArticleHeadings(normaliseLegacyMarkup(sanitizeArticleHtml(stripUnsafeArticleHtml(decodeEscapedArticle(blog.content)))), blog.title);
  const body = html
    .replace(/<table\b[\s\S]*?<\/table>/gi, (table) => `<div class="ib-table-scroll">${table}</div>`)
    .replace(/<img\b(?![^>]*\bloading=)/gi, '<img loading="lazy" decoding="async"')
    // The stock photo a branded cover replaced stays in storage but is hidden.
    .replace(/<img\b[^>]*>/gi, (img) => {
      const src = (img.match(/\ssrc\s*=\s*"([^"]*)"/i) || [])[1] || '';
      return isReplacedCoverImage(blog, src) ? img.replace(/^<img/i, '<img hidden class="ib-replaced-cover"') : img;
    })
    .replace(/(<a\b[^>]*\bhref=")https?:\/\/(?:www\.)?typinghub\.in(?=[/"?#])\/?/gi, '$1/');
  const faqInfo = articleFaqs(blog, html);
  return { body, toc, faqs: faqInfo.faqs, separateFaqs: faqInfo.separate };
};

const link = (href, inner, attrs = '') => `<a href="${escapeHtml(href)}"${attrs}>${inner}</a>`;

const cardsSection = (id, heading, sub, badge, cards) => (
  `<section class="ib-card ib-section" aria-labelledby="${id}">`
  + `<div class="ib-section-head"><div><h2 id="${id}">${escapeHtml(heading)}</h2><p>${escapeHtml(sub)}</p></div>`
  + `<span class="ib-count-badge">${escapeHtml(badge)}</span></div>`
  + `<div class="ib-card-grid">${cards.join('')}</div></section>`
);

const buildBlogArticleMarkup = (blog, options = {}) => {
  const catalog = Array.isArray(options.catalog) ? options.catalog : [];
  const { body, toc, faqs, separateFaqs } = options.prepared || prepareArticleBody(blog);
  const seo = articleSeo(blog);
  const categoryName = blogCategoryName(blog.category);
  const categoryHref = `/blog?category=${encodeURIComponent(blog.category || 'all')}`;
  const minutes = readMinutes(blog);
  const time = publishedTime(blog);
  const [titleMain, titleHighlight] = splitTitleHighlight(blog.title || 'TypingHub Blog');
  const title = titleHighlight
    ? `${escapeHtml(titleMain)}<span class="ib-title-hl">${escapeHtml(titleHighlight)}</span>`
    : escapeHtml(titleMain);
  const cover = articleCover(blog);
  const coverSrc = cover.branded ? cover.display : absoluteUrl(cover.display);
  const sections = toc.filter((t) => t.level === 2).length;
  const updated = visibleUpdateTime(blog);

  const chips = [
    `<li class="ib-chip">By ${escapeHtml(articleAuthorName(blog))}</li>`,
    time ? `<li class="ib-chip"><time datetime="${new Date(time).toISOString()}">Published ${escapeHtml(formatArticleDate(blog))}</time></li>` : '',
    updated ? `<li class="ib-chip"><time datetime="${new Date(updated).toISOString()}">Updated ${escapeHtml(formatDate(updated))}</time></li>` : '',
    `<li>${link(categoryHref, escapeHtml(categoryName), ' class="ib-chip"')}</li>`,
    sections > 2 ? `<li class="ib-chip">${sections} sections</li>` : ''
  ].join('');

  const hero = (
    `<section class="ib-card ib-hero" aria-labelledby="ib-title">`
    + `<div class="ib-hero-top"><nav class="ib-breadcrumb" aria-label="Breadcrumb"><ol>`
    + `<li>${link('/', 'Home')}</li><li>${link('/blog', 'Blog')}</li><li>${link(categoryHref, escapeHtml(categoryName))}</li>`
    + `</ol></nav><span class="ib-status-pill"><span class="ib-status-dot" aria-hidden="true"></span>Free guide · ${minutes} min read</span></div>`
    + `<div class="ib-hero-main"><div class="ib-hero-text">`
    + `<h1 id="ib-title" class="ib-title">${title}</h1>`
    + `<p class="ib-lead">${escapeHtml(articleLead(blog))}</p>`
    + `<ul class="ib-chips">${chips}</ul></div>`
    + `<figure class="ib-hero-figure">`
    + (coverSrc
      ? `<img class="blog-cover-img" src="${escapeHtml(coverSrc)}" alt="${escapeHtml(blog.title)}" width="${cover.width}" height="${cover.height}" fetchpriority="high">`
      : `<div class="blog-cover-css tone-blue" role="img" aria-label="${escapeHtml(blog.title)}"><span class="blog-cover-css-cat">${escapeHtml(categoryName)}</span><span class="blog-cover-css-title">${escapeHtml(blog.title)}</span><span class="blog-cover-css-brand">TypingHub</span></div>`)
    + `</figure>`
    + `</div></section>`
  );

  const tocBox = toc.length > 1
    ? `<details class="ib-toc"><summary><span class="ib-toc-label">In this article</span><span class="ib-count-badge">${sections || toc.length} sections</span></summary>`
      + `<ol class="ib-toc-list">${toc.map((t) => `<li class="level-${t.level}">${link(`#${t.id}`, escapeHtml(t.text))}</li>`).join('')}</ol></details>`
    : '';

  const tags = Array.isArray(blog.tags) && blog.tags.length
    ? `<div class="ib-tags"><span class="ib-tags-label">Topics:</span>${blog.tags.map((tag) => link(`/blog?search=${encodeURIComponent(tag)}`, `#${escapeHtml(tag)}`, ' class="ib-tag"')).join('')}</div>`
    : '';

  const faqSection = separateFaqs && faqs.length
    ? `<section class="ib-card ib-section ib-faq" aria-labelledby="ib-faq-title"><div class="ib-section-head"><div><h2 id="ib-faq-title">Frequently asked questions</h2>`
      + `<p>Short answers to what candidates ask about this topic.</p></div><span class="ib-count-badge">${faqs.length} questions</span></div>`
      + `<dl class="ib-faq-list">${faqs.map((f) => `<div class="ib-faq-item"><dt>${escapeHtml(f.question)}</dt><dd>${escapeHtml(f.answer)}</dd></div>`).join('')}</dl></section>`
    : '';

  const practice = practiceLinksFor(blog, 4);
  const practiceSection = practice.length
    ? cardsSection('ib-practice-title', 'Practise what you just read', 'Free tests on TypingHub that match this guide.', `${practice.length} free tests`,
      practice.map((p) => link(p.route, `<h3 class="ib-exam-title">${escapeHtml(p.label)}</h3><p class="ib-exam-desc">${escapeHtml(p.desc)}</p><span class="ib-exam-start">Start Free Test</span>`, ' class="ib-exam-card"')))
    : '';

  const related = pickRelatedArticles(blog, catalog, 4);
  const relatedCover = (r) => {
    const c = articleCover(r);
    const src = c.branded ? c.display : absoluteUrl(c.display);
    return src
      ? `<img class="blog-cover-img" src="${escapeHtml(src)}" alt="" width="${c.width}" height="${c.height}" loading="lazy" decoding="async">`
      : `<span class="blog-cover-css tone-${blogCategoryLook(r.category).tone}"><span class="blog-cover-css-title">${escapeHtml(r.title)}</span></span>`;
  };
  // Same card as "Featured Exam Articles" on /blog.
  const relatedSection = related.length
    ? `<section class="ib-card ib-section" aria-labelledby="ib-related-title"><div class="ib-section-head"><div><h2 id="ib-related-title">Related articles</h2>`
      + `<p>${escapeHtml(`More from ${categoryName} and guides on the same exams.`)}</p></div>${link(categoryHref, escapeHtml(`View ${categoryName}`), ' class="ib-count-badge"')}</div>`
      + `<div class="ib-related-row">${related.map((r) => link(`/blog/${r.slug}`,
        `<span class="featured-blog-img">${relatedCover(r)}</span><div class="featured-blog-info">`
        + `<span class="featured-cat-badge">${escapeHtml(String(r.category || '').replace('-', ' ').toUpperCase())}</span>`
        + `<h3 class="featured-blog-title">${escapeHtml(r.title)}</h3><div class="featured-blog-meta"><span>${readMinutes(r)} min read</span></div></div>`,
        ' class="featured-blog-card"')).join('')}</div></section>`
    : '';

  const { previous, next } = adjacentArticles(blog, catalog);
  const prevNext = previous || next
    ? `<nav class="ib-prevnext" aria-label="More guides">`
      + (previous ? link(`/blog/${previous.slug}`, `<span class="ib-step-label">Previous guide</span><span class="ib-step-title">${escapeHtml(previous.title)}</span>`, ' class="ib-step-card" rel="prev"') : '<span></span>')
      + (next ? link(`/blog/${next.slug}`, `<span class="ib-step-label">Next guide</span><span class="ib-step-title">${escapeHtml(next.title)}</span>`, ' class="ib-step-card is-next" rel="next"') : '<span></span>')
      + `</nav>`
    : '';

  return (
    `<main id="blog-page" class="main-content individual-blog-page">`
    + `<div class="ib-strip"><div class="ib-strip-inner">${link('/blog', '<div><span>TypingHub Blog</span><strong>Exam guides &amp; typing practice</strong></div>', ' class="ib-strip-badge"')}</div></div>`
    + `<div class="ib-wrap">${hero}`
    + `<article id="individual-blog-page" class="ib-card ib-article" aria-labelledby="ib-title">`
    + `${tocBox}<div class="ind-article-body">${body}</div>${tags}</article>`
    + faqSection + practiceSection + relatedSection + prevNext
    + `<section class="ib-support-strip" aria-labelledby="ib-support-heading"><div class="ib-support-copy"><span class="ib-support-eyebrow">TypingHub on Telegram</span>`
    + `<h2 id="ib-support-heading">Get new guides and live test alerts</h2><p>One channel for new articles and daily live typing test announcements.</p></div>`
    + `<div class="ib-support-actions"><a href="https://t.me/TypingHubOfficial" class="ib-btn ib-btn--primary" rel="noopener noreferrer">Join Telegram</a></div></section>`
    + `</div></main>`
  );
};

const replaceMeta = (html, attribute, name, value) => {
  const tag = `<meta data-rh="true" ${attribute}="${name}" content="${escapeHtml(value)}">`;
  const pattern = new RegExp(`<meta\\b(?=[^>]*\\b${attribute}="${name}")[^>]*>`, 'i');
  return pattern.test(html) ? html.replace(pattern, () => tag) : html;
};

/**
 * Writes the article into a built HTML shell for crawlers: title, metadata,
 * canonical, one JSON-LD graph in <head>, and the same article structure
 * (headings, internal links, related posts) the React page renders.
 * options.catalog: published posts (CATALOG_FIELDS) for related/prev/next.
 */
const applyBlogArticleSnapshot = (html, blog, options = {}) => {
  if (!html || !blog || !blog.slug) return html;
  const emptyRoot = /<div id="root"><\/div>/;
  const existingBody = /<!--typinghub-blog:start-->[\s\S]*?<!--typinghub-blog:end-->/;
  if (!emptyRoot.test(html) && !existingBody.test(html)) return html;

  const route = blogArticleRoute(blog.slug);
  if (existingBody.test(html) && !html.includes(`data-prerendered="${escapeHtml(route)}"`)) return html;
  const seo = articleSeo(blog);
  const url = `${SITE}/${route}`;
  const cover = articleCover(blog);
  const image = cover.social;
  const prepared = prepareArticleBody(blog);

  let next = html.replace(/<title>.*?<\/title>/i, () => `<title>${escapeHtml(seo.title)} - TypingHub Blog</title>`);
  next = replaceMeta(next, 'name', 'description', seo.description);
  next = replaceMeta(next, 'property', 'og:type', 'article');
  next = replaceMeta(next, 'property', 'og:title', seo.title);
  next = replaceMeta(next, 'property', 'og:description', seo.description);
  next = replaceMeta(next, 'property', 'og:url', url);
  next = replaceMeta(next, 'name', 'twitter:title', seo.title);
  next = replaceMeta(next, 'name', 'twitter:description', seo.description);
  next = replaceMeta(next, 'name', 'twitter:url', url);
  next = replaceMeta(next, 'property', 'og:image', image);
  next = replaceMeta(next, 'name', 'twitter:image', image);
  // Branded covers are 1200x630, like the shell's default. Any other image
  // has unknown dimensions, so the fixed width/height tags are dropped.
  if (!cover.branded) {
    next = next.replace(/<meta\b(?=[^>]*\bproperty="og:image:(?:width|height)")[^>]*>/gi, '');
  }
  // A legacy /blog/<id> URL names the slug URL as canonical.
  next = next.replace(/<link\b(?=[^>]*\brel="canonical")[^>]*>/gi,
    () => `<link data-rh="true" rel="canonical" href="${escapeHtml(url)}">`);
  // In <head>, because React replaces #root after load and Google reads the
  // rendered page. Replacing a previous copy keeps one schema per article.
  const schemaTag = `<script type="application/ld+json" data-blog-schema>${buildArticleSchema(blog, prepared.faqs)}</script>`;
  next = next.replace(/<script type="application\/ld\+json" data-blog-schema>[\s\S]*?<\/script>/g, '');
  next = next.replace('</head>', () => `${schemaTag}</head>`);
  // Discover the actual LCP cover in the first response, including uploads.
  next = next.replace(/<link\b[^>]*data-blog-cover-preload[^>]*>/g, '');
  const coverSrc = cover.branded ? cover.display : absoluteUrl(cover.display);
  if (coverSrc) next = next.replace('</head>', () => `<link rel="preload" as="image" href="${escapeHtml(coverSrc)}" fetchpriority="high" data-blog-cover-preload></head>`);
  next = withPublicBootstrap(next, 'th-blog-bootstrap', {
    generatedAt: Date.now(),
    blog: { ...publicFields(blog, PUBLIC_ARTICLE_FIELDS), content: sanitizeArticleHtml(blog.content || '') },
    catalog: (options.catalog || []).map(item => publicFields(item, ['_id', ...CATALOG_FIELDS.split(' ')]))
  });
  const body = `<!--typinghub-blog:start-->${buildBlogArticleMarkup(blog, { ...options, prepared })}<!--typinghub-blog:end-->`;
  if (existingBody.test(next)) return next.replace(existingBody, () => body);
  return next.replace(
    emptyRoot,
    () => `<div id="root" data-prerendered="${escapeHtml(route)}">${body}</div>`
  );
};

module.exports = {
  applyBlogArticleSnapshot,
  articleSeo,
  blogArticleRoute,
  isSafeBlogSlug,
  publishedBlogFilter,
  publishedBlogsFilter,
  CATALOG_FIELDS,
  plainText
};
