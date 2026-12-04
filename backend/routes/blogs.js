const express = require('express');
const mongoose = require('mongoose');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const Blog = require('../models/Blog');
const BlogView = require('../models/BlogView');
const BlogLike = require('../models/BlogLike');
const BlogCategory = require('../models/BlogCategory');
const { verifySuperAdmin, requireDepartment } = require('../middleware/authMiddleware');
const { DEPARTMENTS, hasDepartmentAccess, isSuperAdminDoc } = require('../constants/adminDepartments');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cache = require('../utils/cache');
const { publicError } = require('../utils/safeError');
const { validateBlogInput, contentChanged, DEFAULT_CATEGORY_IDS } = require('../utils/blogAdmin');
const { publishedBlogsFilter, CATALOG_FIELDS } = require('../utils/blogCrawlerHtml');

/**
 * Escapes a user-supplied string so it can be used as a literal inside a
 * MongoDB $regex. Passing raw input let a caller send a catastrophic pattern
 * like `(a+)+$` (pinning a database core on every document) or simply `(`,
 * which throws an invalid-regex error and 500s the endpoint.
 */
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const jwt = require('jsonwebtoken');
const config = require('../config');
const Admin = require('../models/Admin');

/**
 * Marks the request as administrative when a valid admin token is present.
 * Used to decide whether unpublished content may be listed; never grants
 * write access on its own.
 */
const detectAdmin = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return next();
  try {
    const decoded = jwt.verify(header.slice('Bearer '.length).trim(), config.ACCESS_TOKEN_SECRET);
    if (decoded.role !== 'super_admin' && decoded.role !== 'sub_admin') return next();
    const admin = await Admin.findById(decoded.id);
    if (admin && admin.isApproved && (admin.tokenVersion || 0) === (decoded.tokenVersion || 0)
      && hasDepartmentAccess(admin, [DEPARTMENTS.CONTENT_PRODUCTS])) {
      req.admin = admin;
    }
  } catch {
    // Anonymous.
  }
  return next();
};

// In-Memory cache invalidation helper middleware
const invalidateBlogsCache = (req, res, next) => {
  res.on('finish', () => {
    if (res.statusCode >= 200 && res.statusCode < 300) {
      cache.invalidatePattern(/^blogs:/);
    }
  });
  next();
};

// ─── Multer config for blog image uploads ────────────────────────────────────
const blogImageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '..', 'uploads', 'blog-images');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `blog-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
  }
});

const blogImageFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|webp/;
  const extOk = allowed.test(path.extname(file.originalname).toLowerCase());
  const mimeOk = allowed.test(file.mimetype);
  cb(extOk && mimeOk ? null : new Error('Only image files (jpg, png, gif, webp) are allowed'), extOk && mimeOk);
};

const contentDept = DEPARTMENTS.CONTENT_PRODUCTS;
const uploadBlogImage = multer({
  storage: blogImageStorage,
  fileFilter: blogImageFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB max
});

// ─── IMAGE UPLOAD (Admin only) ────────────────────────────────────────────────
// Multer errors (wrong type, file over 5 MB) used to fall through to the
// global error handler as a 500; report them as a clear 400 instead.
const singleBlogImage = (req, res, next) => uploadBlogImage.single('image')(req, res, (err) => {
  if (!err) return next();
  const message = err.code === 'LIMIT_FILE_SIZE'
    ? 'Image is larger than 5 MB.'
    : (err.message || 'Image upload failed');
  return res.status(400).json({ message });
});

router.post('/upload-image', requireDepartment(contentDept), singleBlogImage, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file uploaded' });
    }
    const url = `/uploads/blog-images/${req.file.filename}`;
    res.json({ url, filename: req.file.filename });
  } catch (err) {
    res.status(500).json({ message: publicError(err) });
  }
});

// Public related/navigation metadata only. Never download hundreds of article
// bodies just to build the related-post list on one article.
router.get('/catalog', async (req, res) => {
  try {
    const key = 'blogs:public-catalog';
    let blogs = cache.get(key);
    if (!blogs) {
      blogs = await Blog.find(publishedBlogsFilter(), CATALOG_FIELDS).sort({ createdAt: -1 }).limit(500).lean();
      cache.set(key, blogs, 300);
    }
    res.json({ blogs });
  } catch (err) {
    res.status(500).json({ message: publicError(err) });
  }
});

// ─── CATEGORIES (must come before /:id) ────────────────────────────────────────

// Get all blog categories (public)
router.get('/categories', async (req, res) => {
  try {
    const cacheKey = 'blogs:categories';
    const cachedCategories = cache.get(cacheKey);
    if (cachedCategories) {
      return res.json(cachedCategories);
    }

    const defaults = [
      { id: 'typing-tips', name: 'Typing Tips & Tricks', isDefault: true },
      { id: 'speed-accuracy', name: 'Speed & Accuracy', isDefault: true },
      { id: 'learn-typing', name: 'Learn Typing', isDefault: true },
      { id: 'practice-drills', name: 'Practice & Drills', isDefault: true },
      { id: 'test-exam-guide', name: 'Test & Exam Guide', isDefault: true },
      { id: 'motivation-challenges', name: 'Motivation & Challenges', isDefault: true }
    ];

    // Idempotent upsert instead of deleteMany + insertMany.
    //
    // The old version wiped every default category and re-inserted them on each
    // cache miss. Two concurrent requests could therefore (a) collide on the
    // unique id index and 500, or (b) observe the collection mid-delete and
    // cache an empty category list for an hour. A GET must not be destructive.
    await Promise.all(defaults.map((d) => BlogCategory.updateOne(
      { id: d.id },
      { $set: { name: d.name, isDefault: true } },
      { upsert: true }
    )));

    const categories = await BlogCategory.find().sort({ isDefault: -1, name: 1 }).lean();

    // Never cache an empty result — that would pin a broken listing for an hour.
    if (categories.length === 0) {
      return res.json(defaults);
    }
    cache.set(cacheKey, categories, 3600); // 1 hour cache
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: publicError(err) });
  }
});

// Create custom category (Admin only)
router.post('/categories', requireDepartment(contentDept), invalidateBlogsCache, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Category name is required' });

    const id = name.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/[\s_]+/g, '-').replace(/-+/g, '-').replace(/^-+|-+$/g, '');

    const existing = await BlogCategory.findOne({ id });
    if (existing) return res.status(400).json({ message: 'Category already exists' });

    const category = new BlogCategory({ id, name: name.trim() });
    await category.save();
    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({ message: publicError(err) });
  }
});

// Delete custom category (Admin only)
router.delete('/categories/:id', requireDepartment(contentDept), invalidateBlogsCache, async (req, res) => {
  try {
    const category = await BlogCategory.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });
    if (category.isDefault) return res.status(400).json({ message: 'Cannot delete default categories' });
    const inUse = await Blog.countDocuments({ category: category.id });
    if (inUse > 0) {
      return res.status(400).json({
        message: `Cannot delete: ${inUse} post(s) still use this category. Move those posts first.`
      });
    }
    await category.deleteOne();
    res.json({ message: 'Category deleted' });
  } catch (err) {
    res.status(500).json({ message: publicError(err) });
  }
});

// ─── SPECIFIC ROUTES (must come before /:id) ─────────────────────────────────

// Get published blogs (public) with pagination, filters, featured support
router.get('/', detectAdmin, async (req, res) => {
  try {
    const {
      page = 1, limit = 100, category, search, status, sort = 'latest', featured, includeTrash
    } = req.query;

    const isAdmin = Boolean(req.admin);

    // Cache key is derived from the NORMALISED parameters we actually use, and
    // is namespaced by audience. Building it from the raw query string let a
    // caller mint unlimited distinct entries, and would have let an admin
    // response be served to the public from cache.
    const normalisedSearch = typeof search === 'string' ? search.trim().slice(0, 80) : '';
    const cacheKey = 'blogs:list:' + JSON.stringify({
      a: isAdmin,
      p: page, l: limit, c: category, s: normalisedSearch,
      st: status, so: sort, f: featured, t: includeTrash
    });
    const cachedData = cache.get(cacheKey);
    if (cachedData) {
      return res.json(cachedData);
    }

    const filter = {};

    // Only an administrator may list trashed or unpublished posts. Previously
    // `?status=draft` or `?includeTrash=true` on this public endpoint returned
    // unpublished drafts, archived posts and the trash to anyone.
    if (isAdmin && includeTrash === 'true') {
      // Administrator explicitly asked for everything, including trash.
    } else if (isAdmin && status === 'trashed') {
      filter.trashed = true;
    } else {
      filter.trashed = { $ne: true };
    }

    if (!isAdmin) {
      filter.status = 'published';
      // Don't show scheduled blogs publicly
      filter.$or = [
        { publishedAt: null },
        { publishedAt: { $lte: new Date() } }
      ];
    } else if (status && status !== 'all' && status !== 'trashed') {
      filter.status = status;
    }

    if (category && category !== 'all') filter.category = String(category).slice(0, 64);
    if (featured === 'true') filter.featured = true;

    if (normalisedSearch) {
      const safeSearch = escapeRegex(normalisedSearch);
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { title: { $regex: safeSearch, $options: 'i' } },
          { content: { $regex: safeSearch, $options: 'i' } },
          { tags: { $regex: safeSearch, $options: 'i' } }
        ]
      });
    }

    let sortObj = { featured: -1, createdAt: -1 };
    if (sort === 'popular') sortObj = { likes: -1 };
    else if (sort === 'most-read') sortObj = { views: -1 };
    else if (sort === 'oldest') sortObj = { createdAt: 1 };

    const pageNum = Math.max(1, parseInt(page) || 1);
    // 1000 full blog documents in one response is a memory and bandwidth
    // problem; 100 is plenty for a listing.
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 100));
    const skip = (pageNum - 1) * limitNum;

    const [blogs, total] = await Promise.all([
      Blog.find(filter).sort(sortObj).skip(skip).limit(limitNum).lean(),
      Blog.countDocuments(filter)
    ]);

    const responseData = {
      blogs: isAdmin ? blogs : blogs.map(publicBlogView),
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      hasMore: pageNum * limitNum < total
    };

    cache.set(cacheKey, responseData, 120); // 2 mins TTL
    res.json(responseData);
  } catch (err) {
    res.status(500).json({ message: publicError(err) });
  }
});

// Get sitemap XML (public, for Google indexing)
router.get('/sitemap.xml', async (req, res) => {
  try {
    const cacheKey = 'blogs:sitemap';
    const cachedXml = cache.get(cacheKey);
    if (cachedXml) {
      res.set('Content-Type', 'application/xml');
      return res.send(cachedXml);
    }

    const baseUrl = process.env.FRONTEND_URL || 'https://typinghub.in';
    const blogs = await Blog.find({
      status: 'published',
      trashed: { $ne: true },
      $or: [{ publishedAt: null }, { publishedAt: { $lte: new Date() } }]
    }).select('slug contentUpdatedAt publishedAt updatedAt createdAt').lean();

    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

    const staticPages = [
      '/blog'
    ];
    staticPages.forEach(page => {
      xml += `  <url>\n    <loc>${baseUrl}${page}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${page === '/' ? '1.0' : '0.8'}</priority>\n  </url>\n`;
    });

    blogs.forEach(blog => {
      const slug = blog.slug || blog._id;
      // updatedAt moves on every view, like and comment; use the article's
      // own last edit so lastmod only changes when the text does.
      const lastmod = new Date(blog.contentUpdatedAt || blog.publishedAt || blog.createdAt || blog.updatedAt)
        .toISOString().split('T')[0];
      xml += `  <url>\n    <loc>${baseUrl}/blog/${slug}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>\n`;
    });

    xml += '</urlset>';
    
    // One hour: a scheduled post must not wait a day to enter the sitemap.
    cache.set(cacheKey, xml, 3600);
    
    res.set('Content-Type', 'application/xml');
    res.send(xml);
  } catch (err) {
    res.status(500).json({ message: 'Error generating sitemap' });
  }
});

// Admin catalogue (count + recent rows). Must stay before /:id so "admin" is
// not treated as a blog slug. Used by the Content & Products overview.
router.get('/admin', requireDepartment(contentDept), async (req, res) => {
  try {
    const [blogs, total] = await Promise.all([
      Blog.find({}).sort({ createdAt: -1 }).limit(100).select('title status trashed createdAt slug').lean(),
      Blog.countDocuments({})
    ]);
    res.json({ blogs, total });
  } catch (err) {
    res.status(500).json({ message: publicError(err) });
  }
});

// Blog analytics summary (Admin only) — BEFORE /:id
router.get('/analytics/summary', requireDepartment(contentDept), async (req, res) => {
  try {
    const [totalBlogs, publishedBlogs, draftBlogs, trashedBlogs, featuredBlogs] = await Promise.all([
      Blog.countDocuments({}),
      Blog.countDocuments({ status: 'published', trashed: { $ne: true } }),
      Blog.countDocuments({ status: 'draft' }),
      Blog.countDocuments({ trashed: true }),
      Blog.countDocuments({ featured: true, status: 'published', trashed: { $ne: true } })
    ]);

    const topBlogs = await Blog.find({ status: 'published', trashed: { $ne: true } })
      .sort({ views: -1 }).limit(5).select('title slug views likes');

    const totalViews = await Blog.aggregate([
      { $match: { status: 'published', trashed: { $ne: true } } },
      { $group: { _id: null, total: { $sum: '$views' } } }
    ]);
    const totalLikes = await Blog.aggregate([
      { $match: { status: 'published', trashed: { $ne: true } } },
      { $group: { _id: null, total: { $sum: '$likes' } } }
    ]);

    res.json({
      totalBlogs, publishedBlogs, draftBlogs, trashedBlogs, featuredBlogs,
      totalViews: totalViews[0]?.total || 0,
      totalLikes: totalLikes[0]?.total || 0,
      topBlogs
    });
  } catch (err) {
    res.status(500).json({ message: publicError(err) });
  }
});

// Bulk actions: trash, restore, delete permanently (Admin only) — BEFORE /:id
router.post('/bulk-actions', requireDepartment(contentDept), invalidateBlogsCache, async (req, res) => {
  try {
    const { blogIds, action } = req.body;
    if (!blogIds || !Array.isArray(blogIds) || blogIds.length === 0) {
      return res.status(400).json({ message: 'blogIds array is required' });
    }
    if (blogIds.length > 500 || !blogIds.every((id) => typeof id === 'string' && mongoose.Types.ObjectId.isValid(id))) {
      return res.status(400).json({ message: 'blogIds must be valid post ids' });
    }

    let result;
    switch (action) {
      case 'trash':
        result = await Blog.updateMany(
          { _id: { $in: blogIds } },
          { trashed: true, trashedAt: new Date() }
        );
        break;
      case 'restore':
        result = await Blog.updateMany(
          { _id: { $in: blogIds } },
          { trashed: false, trashedAt: null }
        );
        break;
      case 'delete':
        if (!isSuperAdminDoc(req.admin)) {
          return res.status(403).json({ message: 'Permanent bulk delete requires Super Admin. Submit a deletion request instead.' });
        }
        result = await Blog.deleteMany({ _id: { $in: blogIds } });
        await BlogView.deleteMany({ blogId: { $in: blogIds } });
        await BlogLike.deleteMany({ blogId: { $in: blogIds } });
        break;
      default:
        return res.status(400).json({ message: 'Invalid action. Use trash, restore, or delete' });
    }

    res.json({ message: `${action} completed`, modifiedCount: result.modifiedCount || result.deletedCount || 0 });
  } catch (err) {
    res.status(500).json({ message: publicError(err) });
  }
});

// Category ids that a post may use (defaults plus admin-created ones).
const knownCategoryIds = async () => {
  try {
    const rows = await BlogCategory.find({}, 'id').lean();
    return [...new Set([...DEFAULT_CATEGORY_IDS, ...rows.map((row) => row.id)])];
  } catch {
    return DEFAULT_CATEGORY_IDS;
  }
};

// An explicitly chosen slug must be free; auto-generated ones get a suffix.
const slugTakenBy = async (slug, selfId) => {
  const filter = { slug };
  if (selfId) filter._id = { $ne: selfId };
  return Blog.findOne(filter).select('title').lean();
};

// Related posts must point at existing posts.
const missingRelated = async (ids) => {
  if (!ids || ids.length === 0) return false;
  const found = await Blog.countDocuments({ _id: { $in: ids } });
  return found !== ids.length;
};

const sendValidation = (res, errors) => res.status(400).json({ message: errors[0], errors });

// Create new blog (Admin only) — BEFORE /:id
router.post('/', requireDepartment(contentDept), invalidateBlogsCache, async (req, res) => {
  try {
    const { errors, fields, explicitSlug } = validateBlogInput(req.body, {
      rawContent: req.rawBlogContent,
      categoryIds: await knownCategoryIds()
    });
    if (errors.length) return sendValidation(res, errors);

    if (explicitSlug) {
      const owner = await slugTakenBy(explicitSlug);
      if (owner) return res.status(409).json({ message: `The URL /blog/${explicitSlug} is already used by "${owner.title}".` });
    }
    if (await missingRelated(fields.relatedPosts)) {
      return sendValidation(res, ['A related post no longer exists.']);
    }

    const blog = new Blog({
      ...fields,
      publishedAt: fields.publishedAt || null,
      contentUpdatedAt: new Date(),
      slug: explicitSlug || undefined
    });

    const savedBlog = await blog.save();
    res.status(201).json(savedBlog);
  } catch (err) {
    if (err && err.code === 11000) return res.status(409).json({ message: 'That URL slug is already in use.' });
    res.status(500).json({ message: publicError(err) });
  }
});

/**
 * Strips moderation-only data before a blog document leaves the API.
 *
 * The public list and detail endpoints returned each blog whole, including its
 * `comments` array — so every UNAPPROVED comment and every commenter's EMAIL
 * ADDRESS was published to anyone who fetched the post. Administrators still
 * get the full array through their own authenticated views.
 */
const publicBlogView = (blog) => {
  if (!blog) return blog;
  const plain = typeof blog.toObject === 'function' ? blog.toObject() : { ...blog };
  plain.comments = (plain.comments || [])
    .filter((c) => c && c.approved)
    .map((c) => ({ _id: c._id, user: c.user, text: c.text, date: c.date }));
  delete plain.previousSlugs;
  return plain;
};

const publishedNowFilter = () => ({
  status: 'published',
  trashed: { $ne: true },
  $or: [{ publishedAt: null }, { publishedAt: { $lte: new Date() } }]
});

/**
 * Public article payload: approved comments only, plus `related` - the
 * manually picked related posts that are themselves live, in picked order.
 */
const publicArticle = async (blog) => {
  const view = publicBlogView(blog);
  const ids = (view.relatedPosts || []).map(String);
  view.related = [];
  if (ids.length) {
    try {
      const rows = await Blog.find({ _id: { $in: ids }, ...publishedNowFilter() })
        .select('title slug image imageAlt category readTime publishedAt createdAt summary')
        .lean();
      const byId = new Map(rows.map((row) => [String(row._id), row]));
      view.related = ids.map((id) => byId.get(id)).filter(Boolean);
    } catch {
      view.related = [];
    }
  }
  return view;
};

const isPubliclyListed = (blog) => {
  if (!blog || blog.trashed) return false;
  if (blog.status !== 'published') return false;
  if (blog.publishedAt && new Date(blog.publishedAt) > new Date()) return false;
  return true;
};

const notFoundBlog = (res) => res.status(404).json({ message: 'Blog not found' });

// Get blog by SLUG (public) — SEO-friendly route
router.get('/slug/:slug', async (req, res) => {
  try {
    let blog = await Blog.findOne({
      slug: req.params.slug,
      trashed: { $ne: true }
    });
    if (!blog) {
      blog = await findBlogByIdOrSlug(req.params.slug);
    }
    if (!blog || !isPubliclyListed(blog)) {
      // A renamed post: answer with the live article (its `slug` is the new
      // one) so in-app links to the old URL keep working.
      const renamed = await Blog.findOne({ previousSlugs: req.params.slug, ...publishedNowFilter() });
      if (!renamed) return notFoundBlog(res);
      blog = renamed;
    }
    res.json(await publicArticle(blog));
  } catch (err) {
    res.status(500).json({ message: publicError(err) });
  }
});

// ─── PARAMETERIZED ROUTES (/:id) ──────────────────────────────────────────────

// Safe helper to find blog by Mongoose ObjectId OR Slug without throwing CastError
const findBlogByIdOrSlug = async (identifier) => {
  if (!identifier) return null;
  try {
    if (mongoose.Types.ObjectId.isValid(identifier)) {
      const blog = await Blog.findById(identifier);
      if (blog) return blog;
    }
    return await Blog.findOne({ slug: identifier, trashed: { $ne: true } });
  } catch (err) {
    return null;
  }
};

// Get single blog by ID or Slug (admin & public fallback use)
router.get('/:id', detectAdmin, async (req, res) => {
  try {
    const blog = await findBlogByIdOrSlug(req.params.id);
    if (!blog) return notFoundBlog(res);
    if (!req.admin && !isPubliclyListed(blog)) return notFoundBlog(res);
    // Administrators need the full comment array for moderation; everyone else
    // gets approved comments with the email addresses removed.
    res.json(req.admin ? blog : await publicArticle(blog));
  } catch (err) {
    res.status(500).json({ message: publicError(err) });
  }
});

// Update blog (Admin only)
router.put('/:id', requireDepartment(contentDept), invalidateBlogsCache, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid blog ID' });
    }

    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    const { errors, fields, explicitSlug } = validateBlogInput(req.body, {
      rawContent: req.rawBlogContent,
      categoryIds: await knownCategoryIds(),
      selfId: req.params.id,
      existing: blog
    });
    if (errors.length) return sendValidation(res, errors);

    if (explicitSlug && explicitSlug !== blog.slug) {
      const owner = await slugTakenBy(explicitSlug, blog._id);
      if (owner) return res.status(409).json({ message: `The URL /blog/${explicitSlug} is already used by "${owner.title}".` });
    }
    if (await missingRelated(fields.relatedPosts)) {
      return sendValidation(res, ['A related post no longer exists.']);
    }

    // dateModified moves only when the article itself changed.
    const changed = contentChanged(blog, fields);
    for (const [key, value] of Object.entries(fields)) {
      blog[key] = value;
    }
    if (explicitSlug) blog.slug = explicitSlug;
    if (changed) blog.contentUpdatedAt = new Date();
    else if (!blog.contentUpdatedAt) blog.contentUpdatedAt = blog.publishedAt || blog.createdAt || new Date();

    const updatedBlog = await blog.save();
    res.json(updatedBlog);
  } catch (err) {
    if (err && err.code === 11000) return res.status(409).json({ message: 'That URL slug is already in use.' });
    res.status(500).json({ message: publicError(err) });
  }
});

// Soft-delete blog (trash) (Admin only)
router.delete('/:id', requireDepartment(contentDept), invalidateBlogsCache, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid blog ID' });
    }
    const blog = await Blog.findByIdAndUpdate(
      req.params.id,
      { trashed: true, trashedAt: new Date() },
      { new: true }
    );
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    res.json({ message: 'Blog moved to trash', blog });
  } catch (err) {
    res.status(500).json({ message: publicError(err) });
  }
});

// ─── BLOG INTERACTION (Public) ────────────────────────────────────────────────

// Views and likes are unauthenticated counters that feed the "most read" and
// "popular" sorts, so a single client could otherwise inflate any post's
// standing without limit.
const engagementLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.BLOG_ENGAGEMENT_LIMIT || 120),
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Please slow down.' }
});

// Track blog view (Public)
router.post('/:id/view', engagementLimiter, invalidateBlogsCache, async (req, res) => {
  try {
    const blog = await findBlogByIdOrSlug(req.params.id);
    if (!blog || !isPubliclyListed(blog)) return notFoundBlog(res);

    const mongoObjectId = blog._id;
    const updatedBlog = await Blog.findByIdAndUpdate(mongoObjectId, { $inc: { views: 1 } }, { new: true });

    try {
      const { timestamp, userAgent, referrer } = req.body;
      const viewIdentifier = `${userAgent || 'unknown'}-${req.ip}-${mongoObjectId.toString()}`;
      await new BlogView({
        blogId: mongoObjectId,
        identifier: viewIdentifier,
        userAgent: userAgent || 'browser',
        referrer: referrer || '',
        ipAddress: req.ip || '127.0.0.1',
        timestamp: timestamp ? new Date(timestamp) : new Date()
      }).save();
    } catch (e) {
      // Analytics log failure is non-critical, views counter is already updated in Blog!
    }

    return res.json({ 
      success: true, 
      message: 'View tracked', 
      views: updatedBlog?.views !== undefined ? updatedBlog.views : (blog.views || 0) + 1, 
      blogId: mongoObjectId.toString() 
    });
  } catch (err) {
    console.error('Error tracking view:', err);
    res.status(500).json({ message: 'Error tracking view' });
  }
});

// Toggle blog like (Public)
router.post('/:id/like', engagementLimiter, invalidateBlogsCache, async (req, res) => {
  try {
    const { action } = req.body;
    const blog = await findBlogByIdOrSlug(req.params.id);
    if (!blog || !isPubliclyListed(blog)) return notFoundBlog(res);

    const mongoObjectId = blog._id;
    let updatedBlog;

    if (action === 'unlike') {
      // Guard the decrement inside the query itself. Reading likes and then
      // decrementing let concurrent 'unlike' calls both pass the `> 0` check
      // and drive the counter negative, which the schema's min:0 cannot
      // prevent because $inc bypasses validators.
      updatedBlog = await Blog.findOneAndUpdate(
        { _id: mongoObjectId, likes: { $gt: 0 } },
        { $inc: { likes: -1 } },
        { new: true }
      ) || blog;
    } else {
      updatedBlog = await Blog.findByIdAndUpdate(mongoObjectId, { $inc: { likes: 1 } }, { new: true });
    }

    return res.json({ 
      success: true, 
      message: `Blog ${action || 'like'}d`, 
      likes: updatedBlog?.likes !== undefined ? updatedBlog.likes : 0, 
      blogId: mongoObjectId.toString() 
    });
  } catch (err) {
    console.error('Error toggling like:', err);
    res.status(500).json({ message: 'Error toggling like' });
  }
});

// Get blog stats
router.get('/:id/stats', async (req, res) => {
  try {
    const blog = await findBlogByIdOrSlug(req.params.id);
    if (!blog || !isPubliclyListed(blog)) return notFoundBlog(res);
    res.json({ blogId: blog._id, views: blog.views || 0, likes: blog.likes || 0 });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching stats' });
  }
});

// ─── COMMENTS ─────────────────────────────────────────────────────────────────

// Add comment to a blog (public)
const MAX_COMMENT_LENGTH = 2000;
const MAX_COMMENT_AUTHOR = 80;
const MAX_COMMENTS_PER_BLOG = 500;

// Comments are an unauthenticated write into an embedded array, so they need
// their own tight budget on top of the size caps below.
const commentLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: Number(process.env.BLOG_COMMENT_LIMIT || 10),
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many comments submitted. Please try again later.' }
});

router.post('/:id/comments', commentLimiter, invalidateBlogsCache, async (req, res) => {
  try {
    const { user, email, text } = req.body;
    if (!user || !text) return res.status(400).json({ message: 'Name and comment are required' });

    // Comments live in an array embedded in the Blog document, which shares that
    // document's 16MB BSON ceiling. Unbounded text and an unbounded comment
    // count let one anonymous client grow a blog past that limit, after which
    // EVERY write to the post — including admin edits — fails permanently.
    const author = String(user).trim().slice(0, MAX_COMMENT_AUTHOR);
    const body = String(text).trim().slice(0, MAX_COMMENT_LENGTH);
    if (!author || !body) return res.status(400).json({ message: 'Name and comment are required' });

    const commenterEmail = typeof email === 'string' ? email.trim().slice(0, 254) : '';
    if (commenterEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(commenterEmail)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    const blog = await findBlogByIdOrSlug(req.params.id);
    if (!blog || !isPubliclyListed(blog)) return notFoundBlog(res);

    if ((blog.comments || []).length >= MAX_COMMENTS_PER_BLOG) {
      return res.status(429).json({ message: 'This post is not accepting further comments.' });
    }

    blog.comments.push({ user: author, email: commenterEmail, text: body, approved: false });
    await blog.save();
    res.status(201).json({ message: 'Comment submitted for moderation' });
  } catch (err) {
    console.error('Error adding comment:', err);
    res.status(500).json({ message: 'Error adding comment' });
  }
});

// Get approved comments for a blog (public)
router.get('/:id/comments', async (req, res) => {
  try {
    const blog = await findBlogByIdOrSlug(req.params.id);
    if (!blog || !isPubliclyListed(blog)) return notFoundBlog(res);

    // Only approved comments, and never the commenter's email address — the
    // whole comment subdocument used to be returned, publishing every
    // commenter's email to anyone who opened the post.
    const approvedComments = (blog.comments || [])
      .filter(c => c.approved)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map(c => ({
        _id: c._id,
        user: c.user,
        text: c.text,
        date: c.date
      }));
    res.json({ comments: approvedComments, total: approvedComments.length });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching comments' });
  }
});

// ─── ADMIN: Blog-specific actions ─────────────────────────────────────────────

// Restore blog from trash (Admin only)
router.post('/:id/restore', requireDepartment(contentDept), invalidateBlogsCache, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid blog ID' });
    const blog = await Blog.findByIdAndUpdate(
      req.params.id,
      { trashed: false, trashedAt: null },
      { new: true }
    );
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    res.json({ message: 'Blog restored from trash', blog });
  } catch (err) {
    res.status(500).json({ message: publicError(err) });
  }
});

// Permanent delete blog (Admin only)
router.delete('/:id/permanent', verifySuperAdmin, invalidateBlogsCache, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid blog ID' });
    const deletedBlog = await Blog.findByIdAndDelete(req.params.id);
    if (!deletedBlog) return res.status(404).json({ message: 'Blog not found' });
    await BlogView.deleteMany({ blogId: req.params.id });
    await BlogLike.deleteMany({ blogId: req.params.id });
    res.json({ message: 'Blog permanently deleted' });
  } catch (err) {
    res.status(500).json({ message: publicError(err) });
  }
});

// Toggle featured status (Admin only)
router.post('/:id/featured', requireDepartment(contentDept), invalidateBlogsCache, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid blog ID' });
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    blog.featured = !blog.featured;
    await blog.save();
    res.json({ message: `Blog ${blog.featured ? 'featured' : 'unfeatured'}`, featured: blog.featured });
  } catch (err) {
    res.status(500).json({ message: publicError(err) });
  }
});

// Comment moderation: approve (Admin only)
router.put('/:id/comments/:commentId/approve', requireDepartment(contentDept), invalidateBlogsCache, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    let comment = blog.comments.id(req.params.commentId);
    if (!comment) {
      comment = blog.comments.find(c => c._id && c._id.toString() === req.params.commentId);
    }
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    comment.approved = true;
    await blog.save();
    res.json({ message: 'Comment approved', comments: blog.comments });
  } catch (err) {
    console.error('Error approving comment:', err);
    res.status(500).json({ message: publicError(err) });
  }
});

// Comment moderation: delete (Admin only)
router.delete('/:id/comments/:commentId', requireDepartment(contentDept), invalidateBlogsCache, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    const commentIndex = blog.comments.findIndex(c => c._id && c._id.toString() === req.params.commentId);
    if (commentIndex !== -1) {
      blog.comments.splice(commentIndex, 1);
    } else {
      blog.comments.id(req.params.commentId)?.deleteOne();
    }
    await blog.save();
    res.json({ message: 'Comment deleted', comments: blog.comments });
  } catch (err) {
    console.error('Error deleting comment:', err);
    res.status(500).json({ message: publicError(err) });
  }
});

module.exports = router;
