const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Blog = require('../models/Blog');
const BlogView = require('../models/BlogView');
const BlogLike = require('../models/BlogLike');
const BlogCategory = require('../models/BlogCategory');
const { verifyAdmin } = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cache = require('../utils/cache');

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
    const ext = path.extname(file.originalname);
    cb(null, `blog-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
  }
});

const blogImageFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|webp/;
  const extOk = allowed.test(path.extname(file.originalname).toLowerCase());
  const mimeOk = allowed.test(file.mimetype);
  cb(extOk && mimeOk ? null : new Error('Only image files (jpg, png, gif, webp) are allowed'), extOk && mimeOk);
};

const uploadBlogImage = multer({
  storage: blogImageStorage,
  fileFilter: blogImageFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB max
});

// ─── IMAGE UPLOAD (Admin only) ────────────────────────────────────────────────
router.post('/upload-image', verifyAdmin, uploadBlogImage.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file uploaded' });
    }
    const url = `/uploads/blog-images/${req.file.filename}`;
    res.json({ url, filename: req.file.filename });
  } catch (err) {
    res.status(500).json({ message: err.message });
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

    // Remove old default categories and sync with latest defaults
    await BlogCategory.deleteMany({ isDefault: true });
    await BlogCategory.insertMany(defaults);

    const categories = await BlogCategory.find().sort({ isDefault: -1, name: 1 }).lean();
    cache.set(cacheKey, categories, 3600); // 1 hour cache
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create custom category (Admin only)
router.post('/categories', verifyAdmin, invalidateBlogsCache, async (req, res) => {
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
    res.status(500).json({ message: err.message });
  }
});

// Delete custom category (Admin only)
router.delete('/categories/:id', verifyAdmin, invalidateBlogsCache, async (req, res) => {
  try {
    const category = await BlogCategory.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });
    if (category.isDefault) return res.status(400).json({ message: 'Cannot delete default categories' });
    await category.deleteOne();
    res.json({ message: 'Category deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── SPECIFIC ROUTES (must come before /:id) ─────────────────────────────────

// Get published blogs (public) with pagination, filters, featured support
router.get('/', async (req, res) => {
  try {
    const {
      page = 1, limit = 100, category, search, status, sort = 'latest', featured, includeTrash
    } = req.query;

    const cacheKey = `blogs:list:${JSON.stringify(req.query)}`;
    const cachedData = cache.get(cacheKey);
    if (cachedData) {
      return res.json(cachedData);
    }

    const filter = {};

    // Exclude trashed by default unless admin explicitly asks
    if (includeTrash === 'true') {
      // admin wants all including trash
    } else if (status === 'trashed') {
      filter.trashed = true;
    } else {
      filter.trashed = { $ne: true };
    }

    if (status && status !== 'all' && status !== 'trashed') {
      filter.status = status;
    } else if (!status) {
      filter.status = 'published';
      // Don't show scheduled blogs publicly
      filter.$or = [
        { publishedAt: null },
        { publishedAt: { $lte: new Date() } }
      ];
    }

    if (category && category !== 'all') filter.category = category;
    if (featured === 'true') filter.featured = true;

    if (search) {
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { content: { $regex: search, $options: 'i' } },
          { tags: { $regex: search, $options: 'i' } }
        ]
      });
    }

    let sortObj = { featured: -1, createdAt: -1 };
    if (sort === 'popular') sortObj = { likes: -1 };
    else if (sort === 'most-read') sortObj = { views: -1 };
    else if (sort === 'oldest') sortObj = { createdAt: 1 };

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(1000, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [blogs, total] = await Promise.all([
      Blog.find(filter).sort(sortObj).skip(skip).limit(limitNum).lean(),
      Blog.countDocuments(filter)
    ]);

    const responseData = {
      blogs, total, page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      hasMore: pageNum * limitNum < total
    };

    cache.set(cacheKey, responseData, 120); // 2 mins TTL
    res.json(responseData);
  } catch (err) {
    res.status(500).json({ message: err.message });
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
    }).select('slug updatedAt createdAt').lean();

    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

    const staticPages = [
      '/', 
      '/blog', 
      '/typing-test', 
      '/typing-course/', 
      '/certificate', 
      '/about-us/', 
      '/contact-us/', 
      '/faq/',
      '/terms-of-service/',
      '/privacy-policy/',
      '/refund-policy/',
      '/typegear/',
      '/declaration',
      '/ssc-cgl-test/',
      '/ssc-chsl-test/',
      '/rrb-ntpc-test/',
      '/exam-wise-test',
      '/create-test',
      '/certificate-verification'
    ];
    staticPages.forEach(page => {
      xml += `  <url>\n    <loc>${baseUrl}${page}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${page === '/' ? '1.0' : '0.8'}</priority>\n  </url>\n`;
    });

    blogs.forEach(blog => {
      const slug = blog.slug || blog._id;
      const lastmod = new Date(blog.updatedAt || blog.createdAt).toISOString().split('T')[0];
      xml += `  <url>\n    <loc>${baseUrl}/blog/${slug}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>\n`;
    });

    xml += '</urlset>';
    
    cache.set(cacheKey, xml, 86400); // 1 day sitemap cache
    
    res.set('Content-Type', 'application/xml');
    res.send(xml);
  } catch (err) {
    res.status(500).json({ message: 'Error generating sitemap' });
  }
});

// Blog analytics summary (Admin only) — BEFORE /:id
router.get('/analytics/summary', verifyAdmin, async (req, res) => {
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
    res.status(500).json({ message: err.message });
  }
});

// Bulk actions: trash, restore, delete permanently (Admin only) — BEFORE /:id
router.post('/bulk-actions', verifyAdmin, invalidateBlogsCache, async (req, res) => {
  try {
    const { blogIds, action } = req.body;
    if (!blogIds || !Array.isArray(blogIds) || blogIds.length === 0) {
      return res.status(400).json({ message: 'blogIds array is required' });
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
        result = await Blog.deleteMany({ _id: { $in: blogIds } });
        await BlogView.deleteMany({ blogId: { $in: blogIds } });
        await BlogLike.deleteMany({ blogId: { $in: blogIds } });
        break;
      default:
        return res.status(400).json({ message: 'Invalid action. Use trash, restore, or delete' });
    }

    res.json({ message: `${action} completed`, modifiedCount: result.modifiedCount || result.deletedCount || 0 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create new blog (Admin only) — BEFORE /:id
router.post('/', verifyAdmin, invalidateBlogsCache, async (req, res) => {
  try {
    const {
      title, content, image, category, tags, readTime, author, status,
      featured, metaTitle, metaDescription, ogImage, publishedAt
    } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const blog = new Blog({
      title, content, image,
      category: category || 'typing-tips',
      tags: tags || [],
      readTime: readTime || 0,
      author: author || 'TypingHub',
      status: status || 'published',
      featured: featured || false,
      metaTitle: metaTitle || '',
      metaDescription: metaDescription || '',
      ogImage: ogImage || null,
      publishedAt: publishedAt || null
    });

    const savedBlog = await blog.save();
    res.status(201).json(savedBlog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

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
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    res.json(blog);
  } catch (err) {
    res.status(500).json({ message: err.message });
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
router.get('/:id', async (req, res) => {
  try {
    const blog = await findBlogByIdOrSlug(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    res.json(blog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update blog (Admin only)
router.put('/:id', verifyAdmin, invalidateBlogsCache, async (req, res) => {
  try {
    const {
      title, content, image, category, tags, readTime, author, status,
      featured, metaTitle, metaDescription, ogImage, publishedAt
    } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid blog ID' });
    }

    const updatedBlog = await Blog.findByIdAndUpdate(
      req.params.id,
      {
        title, content, image,
        category: category || 'typing-tips',
        tags: tags || [],
        readTime: readTime || 0,
        author: author || 'TypingHub',
        status: status || 'published',
        featured: featured || false,
        metaTitle: metaTitle || '',
        metaDescription: metaDescription || '',
        ogImage: ogImage || null,
        publishedAt: publishedAt || null
      },
      { new: true, runValidators: true }
    );

    if (!updatedBlog) return res.status(404).json({ message: 'Blog not found' });
    res.json(updatedBlog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Soft-delete blog (trash) (Admin only)
router.delete('/:id', verifyAdmin, invalidateBlogsCache, async (req, res) => {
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
    res.status(500).json({ message: err.message });
  }
});

// ─── BLOG INTERACTION (Public) ────────────────────────────────────────────────

// Track blog view (Public)
router.post('/:id/view', invalidateBlogsCache, async (req, res) => {
  try {
    const blog = await findBlogByIdOrSlug(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });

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
router.post('/:id/like', invalidateBlogsCache, async (req, res) => {
  try {
    const { action } = req.body;
    const blog = await findBlogByIdOrSlug(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    const mongoObjectId = blog._id;
    let updatedBlog;

    if (action === 'unlike') {
      const currentLikes = blog.likes || 0;
      if (currentLikes > 0) {
        updatedBlog = await Blog.findByIdAndUpdate(mongoObjectId, { $inc: { likes: -1 } }, { new: true });
      } else {
        updatedBlog = blog;
      }
    } else {
      updatedBlog = await Blog.findByIdAndUpdate(mongoObjectId, { $inc: { likes: 1 } }, { new: true });
    }

    console.log(`[MONGODB DATABASE SYNC] Blog ${mongoObjectId} (${blog.title}) likes updated to: ${updatedBlog?.likes}`);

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
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    res.json({ blogId: blog._id, views: blog.views || 0, likes: blog.likes || 0 });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching stats' });
  }
});

// ─── COMMENTS ─────────────────────────────────────────────────────────────────

// Add comment to a blog (public)
router.post('/:id/comments', invalidateBlogsCache, async (req, res) => {
  try {
    const { user, email, text } = req.body;
    if (!user || !text) return res.status(400).json({ message: 'Name and comment are required' });

    const blog = await findBlogByIdOrSlug(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    blog.comments.push({ user, email: email || '', text, approved: false });
    await blog.save();
    res.status(201).json({ message: 'Comment submitted for moderation' });
  } catch (err) {
    res.status(500).json({ message: 'Error adding comment' });
  }
});

// Get approved comments for a blog (public)
router.get('/:id/comments', async (req, res) => {
  try {
    const blog = await findBlogByIdOrSlug(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    const approvedComments = blog.comments
      .filter(c => c.approved)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json({ comments: approvedComments, total: approvedComments.length });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching comments' });
  }
});

// ─── ADMIN: Blog-specific actions ─────────────────────────────────────────────

// Restore blog from trash (Admin only)
router.post('/:id/restore', verifyAdmin, invalidateBlogsCache, async (req, res) => {
  try {
    const blog = await Blog.findByIdAndUpdate(
      req.params.id,
      { trashed: false, trashedAt: null },
      { new: true }
    );
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    res.json({ message: 'Blog restored from trash', blog });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Permanent delete blog (Admin only)
router.delete('/:id/permanent', verifyAdmin, invalidateBlogsCache, async (req, res) => {
  try {
    const deletedBlog = await Blog.findByIdAndDelete(req.params.id);
    if (!deletedBlog) return res.status(404).json({ message: 'Blog not found' });
    await BlogView.deleteMany({ blogId: req.params.id });
    await BlogLike.deleteMany({ blogId: req.params.id });
    res.json({ message: 'Blog permanently deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Toggle featured status (Admin only)
router.post('/:id/featured', verifyAdmin, invalidateBlogsCache, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    blog.featured = !blog.featured;
    await blog.save();
    res.json({ message: `Blog ${blog.featured ? 'featured' : 'unfeatured'}`, featured: blog.featured });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Comment moderation: approve (Admin only)
router.put('/:id/comments/:commentId/approve', verifyAdmin, invalidateBlogsCache, async (req, res) => {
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
    res.status(500).json({ message: err.message });
  }
});

// Comment moderation: delete (Admin only)
router.delete('/:id/comments/:commentId', verifyAdmin, invalidateBlogsCache, async (req, res) => {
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
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
