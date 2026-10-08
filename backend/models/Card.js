const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  slug: { 
    type: String, 
    required: true, 
    unique: true,
    lowercase: true,
    trim: true
  },
  title: { 
    type: String, 
    required: true,
    trim: true
  },
  affiliateUrl: { 
    type: String, 
    required: function() {
      return this.productType === 'affiliate';
    },
    trim: true,
    default: ''
  },
  vendor: { 
    type: String, 
    required: true,
    enum: ['amazon', 'flipkart', 'other'],
    lowercase: true
  },
  images: [{ 
    type: String,
    required: true
  }],
  originalPrice: { 
    type: Number, 
    required: true,
    min: 0
  },
  discountedPrice: { 
    type: Number, 
    required: true,
    min: 0
  },
  currency: { 
    type: String, 
    default: 'INR',
    uppercase: true
  },
  description: { 
    type: String,
    trim: true
  },
  features: [{ 
    type: String,
    trim: true
  }],
  specs: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  category: { 
    type: String, 
    required: true,
    lowercase: true,
    trim: true
  },
  isActive: { 
    type: Boolean, 
    default: true 
  },
  tags: [{ 
    type: String,
    lowercase: true,
    trim: true
  }],
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  reviewCount: {
    type: Number,
    min: 0,
    default: 0
  },
  stockStatus: {
    type: String,
    enum: ['in-stock', 'out-of-stock', 'limited'],
    default: 'in-stock'
  },
  // SEO Fields
  metaTitle: {
    type: String,
    trim: true,
    maxlength: 150
  },
  metaDescription: {
    type: String,
    trim: true,
    maxlength: 300
  },
  keywords: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  // Product Priority/Featured System
  priority: {
    type: Number,
    default: 100,
    min: 1,
    max: 1000
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isLightningDeal: {
    type: Boolean,
    default: false
  },
  isDealOfTheDay: {
    type: Boolean,
    default: false
  },
  // TypeGear Hybrid E-Commerce Fields
  productType: {
    type: String,
    enum: ['affiliate', 'self', 'vendor'],
    default: 'affiliate'
  },
  buyUrl: {
    type: String,
    trim: true
  },
  stock: {
    type: Number,
    default: 10,
    min: 0
  },
  sellerName: {
    type: String,
    default: 'TypeGear Official',
    trim: true
  },
  sellerEmail: {
    type: String,
    trim: true,
    lowercase: true
  },
  // Local seller's mobile, for the admin team to arrange dispatch. Never public.
  sellerPhone: {
    type: String,
    trim: true,
    default: ''
  },
  // Optional YouTube link or https .mp4/.webm demo shown on the product page.
  demoVideoUrl: {
    type: String,
    trim: true,
    default: ''
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'approved'
  },
  brand: {
    type: String,
    default: 'TypeGear',
    trim: true
  },
  // Coupon & Promotion System
  couponCode: {
    type: String,
    trim: true,
    uppercase: true
  },
  couponDiscount: {
    type: Number,
    default: 0,
    min: 0
  },
  couponType: {
    type: String,
    enum: ['flat', 'percentage'],
    default: 'flat'
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for discount percentage
productSchema.virtual('discountPercentage').get(function() {
  if (this.originalPrice > 0) {
    return Math.round(((this.originalPrice - this.discountedPrice) / this.originalPrice) * 100);
  }
  return 0;
});

// Virtual for savings amount
productSchema.virtual('savings').get(function() {
  return this.originalPrice - this.discountedPrice;
});

// Index for better search performance
productSchema.index({ title: 'text', description: 'text', category: 1 });
productSchema.index({ isActive: 1, category: 1 });

module.exports = mongoose.model('Product', productSchema); 