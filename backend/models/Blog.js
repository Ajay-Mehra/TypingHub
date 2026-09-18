const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  user: { type: String, required: true }, // Can be userId or name
  email: { type: String, default: '' },
  text: { type: String, required: true },
  date: { type: Date, default: Date.now },
  approved: { type: Boolean, default: false }, // Admin must approve before showing
  parentId: { type: mongoose.Schema.Types.ObjectId, default: null } // For nested replies
});

const blogSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  image: {
    type: String,
    default: null
  },
  category: {
    type: String,
    default: 'typing-tips',
    trim: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  readTime: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0,
    min: 0
  },
  likes: {
    type: Number,
    default: 0,
    min: 0
  },
  author: {
    type: String,
    default: 'TypingHub'
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'published'
  },
  // --- NEW FIELDS ---
  featured: {
    type: Boolean,
    default: false
  },
  trashed: {
    type: Boolean,
    default: false
  },
  trashedAt: {
    type: Date,
    default: null
  },
  publishedAt: {
    type: Date,
    default: null // null = publish immediately, set future date for scheduled
  },
  // SEO fields
  metaTitle: {
    type: String,
    trim: true,
    default: ''
  },
  metaDescription: {
    type: String,
    trim: true,
    default: ''
  },
  ogImage: {
    type: String,
    default: null
  },
  // Comments embedded in blog doc
  comments: [commentSchema]
}, {
  timestamps: true
});

// Indexes for efficient queries
blogSchema.index({ category: 1, createdAt: -1 });
blogSchema.index({ views: -1 });
blogSchema.index({ likes: -1 });
blogSchema.index({ status: 1 });
blogSchema.index({ featured: 1, status: 1 });
blogSchema.index({ trashed: 1, status: 1 });
blogSchema.index({ publishedAt: 1, status: 1 });

// Virtual for reading time calculation
blogSchema.virtual('calculatedReadTime').get(function() {
  if (this.readTime > 0) return this.readTime;
  
  // Strip HTML tags for accurate word count
  const plainText = this.content.replace(/<[^>]+>/g, '');
  const words = plainText.split(/\s+/).length;
  return Math.ceil(words / 200); // 200 words per minute
});

// Helper to generate a URL-safe slug from title
function generateSlug(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')   // remove special chars
    .replace(/[\s_]+/g, '-')           // spaces/underscores → hyphens
    .replace(/-+/g, '-')               // collapse multiple hyphens
    .replace(/^-+|-+$/g, '');          // trim leading/trailing hyphens
}

// Pre-save middleware: auto-generate slug, calculate read time, set publishedAt
blogSchema.pre('save', async function(next) {
  if (this.isModified('slug') && this.slug) {
    this.slug = generateSlug(this.slug);
  }
  // Keep an existing public URL when the title changes. Only mint a slug if
  // the post still has none (create, or an admin-cleared slug).
  if (!this.slug && this.title) {
    this.slug = generateSlug(this.title);
  }

  if (this.slug) {
    const baseSlug = this.slug;
    let slug = baseSlug;
    let counter = 1;
    while (await this.constructor.findOne({ slug, _id: { $ne: this._id } })) {
      slug = `${baseSlug}-${counter}`;
      counter += 1;
    }
    this.slug = slug;
  }

  // Auto-calculate read time from plain text (strip HTML)
  if (!this.readTime || this.readTime === 0) {
    this.readTime = this.calculatedReadTime;
  }

  // Auto-set publishedAt when status changes to published
  if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }

  next();
});

module.exports = mongoose.model('Blog', blogSchema);
