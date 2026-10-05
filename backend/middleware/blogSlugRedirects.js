/**
 * Renaming a post's slug in the admin used to turn its old, already indexed
 * URL into a 404. The Blog model now keeps earlier slugs in previousSlugs;
 * this middleware answers /blog/<old-slug> with a 301 to the current slug.
 *
 * Only runs when no live post owns the requested slug, so a newer post that
 * reuses an old slug always wins. Lookup failures fall through to the normal
 * page handler (which owns 404/503 decisions).
 */
const { isSafeBlogSlug, publishedBlogFilter } = require('../utils/blogCrawlerHtml');

const liveFilter = () => ({
  status: 'published',
  trashed: { $ne: true },
  $or: [{ publishedAt: null }, { publishedAt: { $lte: new Date() } }]
});

const createBlogSlugRedirects = (getBlogModel = () => require('../models/Blog')) => async (req, res, next) => {
  if (!['GET', 'HEAD'].includes(req.method)) return next();
  const match = /^\/blog\/([^/]+)\/?$/.exec(req.path || '');
  if (!match) return next();
  let slug;
  try {
    slug = decodeURIComponent(match[1]).trim();
  } catch {
    return next();
  }
  if (!isSafeBlogSlug(slug) || !/^[a-z0-9-]+$/.test(slug)) return next();

  try {
    const Blog = getBlogModel();
    if (await Blog.exists(publishedBlogFilter(slug))) return next();
    const renamed = await Blog.findOne({ previousSlugs: slug, ...liveFilter() }).select('slug').lean();
    if (!renamed || !renamed.slug || renamed.slug === slug || !isSafeBlogSlug(renamed.slug)) return next();
    const queryIndex = (req.originalUrl || '').indexOf('?');
    const query = queryIndex >= 0 ? req.originalUrl.slice(queryIndex) : '';
    return res.redirect(301, `/blog/${encodeURIComponent(renamed.slug)}${query}`);
  } catch {
    return next();
  }
};

const blogSlugRedirects = createBlogSlugRedirects();

module.exports = { blogSlugRedirects, createBlogSlugRedirects };
