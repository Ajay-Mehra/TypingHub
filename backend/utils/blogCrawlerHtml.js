const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const stripUnsafeArticleHtml = (html) => String(html || '')
  .replace(/<script\b[\s\S]*?<\/script>/gi, '')
  .replace(/<style\b[\s\S]*?<\/style>/gi, '')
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

const publishedBlogFilter = (slug) => {
  const identifier = /^[a-f0-9]{24}$/i.test(slug)
    ? { $or: [{ slug }, { _id: slug }] }
    : { slug };
  return {
    ...identifier,
    status: 'published',
    trashed: { $ne: true },
    $and: [{ $or: [{ publishedAt: null }, { publishedAt: { $lte: new Date() } }] }]
  };
};

const blogArticleRoute = (slug) => `blog/${slug}`;

const articleSeo = (blog) => {
  const title = String(blog.metaTitle || blog.title || 'TypingHub Blog').trim();
  const description = String(
    blog.metaDescription || blog.summary || plainText(blog.content).slice(0, 160) || title
  ).trim();
  return { title, description };
};

const SITE = 'https://typinghub.in';

const articleAuthor = (blog) => String(blog.author || '').trim() || 'TypingHub Editorial';

/** Publication date: the scheduled publish time, else the creation time. */
const articlePublished = (blog) => {
  const date = new Date(blog.publishedAt || blog.createdAt || '');
  return Number.isNaN(date.getTime()) ? null : date;
};

const absoluteUrl = (value) => {
  const url = String(value || '').trim();
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  return url.startsWith('/') ? `${SITE}${url}` : '';
};

// updatedAt is deliberately not used: view and like counters bump it, so it
// does not mean the article text changed.
const buildArticleSchema = (blog) => {
  const seo = articleSeo(blog);
  const author = articleAuthor(blog);
  const published = articlePublished(blog);
  const url = `${SITE}/${blogArticleRoute(blog.slug)}`;
  const image = absoluteUrl(blog.ogImage) || absoluteUrl(blog.image);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: String(blog.title || seo.title).trim().slice(0, 110),
    description: seo.description,
    url,
    mainEntityOfPage: url,
    author: /typinghub/i.test(author)
      ? { '@type': 'Organization', name: author, url: SITE }
      : { '@type': 'Person', name: author },
    publisher: {
      '@type': 'Organization',
      '@id': `${SITE}/#organization`,
      name: 'TypingHub',
      logo: { '@type': 'ImageObject', url: `${SITE}/images/Main_LOGO.webp` }
    },
    inLanguage: 'en-IN'
  };
  if (published) schema.datePublished = published.toISOString();
  if (image) schema.image = image;
  if (blog.category) schema.articleSection = String(blog.category);
  if (Array.isArray(blog.tags) && blog.tags.length) schema.keywords = blog.tags.join(', ');
  // "<" cannot close the script element once escaped.
  return JSON.stringify(schema).replace(/</g, '\\u003c');
};

const buildBlogArticleMarkup = (blog) => {
  const title = escapeHtml(blog.title || 'TypingHub Blog');
  const body = stripUnsafeArticleHtml(blog.content);
  const published = articlePublished(blog);
  const byline = `By ${escapeHtml(articleAuthor(blog))}`
    + (published
      ? ` · <time datetime="${published.toISOString()}">${published.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })}</time>`
      : '');
  return (
    `<main class="main-content individual-blog-page">`
    + `<article id="individual-blog-page" class="ind-article-card">`
    + `<h1 class="ind-title">${title}</h1>`
    + `<p class="ind-article-byline">${byline}</p>`
    + `<div class="ind-article-body">${body}</div>`
    + `</article></main>`
  );
};

const replaceMeta = (html, attribute, name, value) => {
  const tag = `<meta data-rh="true" ${attribute}="${name}" content="${escapeHtml(value)}">`;
  const pattern = new RegExp(`<meta\\b(?=[^>]*\\b${attribute}="${name}")[^>]*>`, 'i');
  return pattern.test(html) ? html.replace(pattern, () => tag) : html;
};

const applyBlogArticleSnapshot = (html, blog) => {
  if (!html || !blog || !blog.slug) return html;
  const emptyRoot = /<div id="root"><\/div>/;
  const existingBody = /<!--typinghub-blog:start-->[\s\S]*?<!--typinghub-blog:end-->/;
  if (!emptyRoot.test(html) && !existingBody.test(html)) return html;

  const route = blogArticleRoute(blog.slug);
  if (existingBody.test(html) && !html.includes(`data-prerendered="${escapeHtml(route)}"`)) return html;
  const seo = articleSeo(blog);
  let next = html.replace(/<title>.*?<\/title>/i, () => `<title>${escapeHtml(seo.title)} - TypingHub Blog</title>`);
  next = replaceMeta(next, 'name', 'description', seo.description);
  next = replaceMeta(next, 'property', 'og:title', seo.title);
  next = replaceMeta(next, 'property', 'og:description', seo.description);
  next = replaceMeta(next, 'property', 'og:url', `https://typinghub.in/${route}`);
  next = replaceMeta(next, 'name', 'twitter:title', seo.title);
  next = replaceMeta(next, 'name', 'twitter:description', seo.description);
  // In <head>, because React replaces #root after load and Google reads the
  // rendered page. Replacing a previous copy keeps one schema per article.
  const schemaTag = `<script type="application/ld+json" data-blog-schema>${buildArticleSchema(blog)}</script>`;
  next = next.replace(/<script type="application\/ld\+json" data-blog-schema>[\s\S]*?<\/script>/g, '');
  next = next.replace('</head>', () => `${schemaTag}</head>`);
  const body = `<!--typinghub-blog:start-->${buildBlogArticleMarkup(blog)}<!--typinghub-blog:end-->`;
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
  plainText
};
