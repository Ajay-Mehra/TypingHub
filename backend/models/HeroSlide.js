const mongoose = require('mongoose');

const heroSlideSchema = new mongoose.Schema({
  tag: { 
    type: String, 
    required: true,
    trim: true,
    uppercase: true
  },
  tagClass: { 
    type: String, 
    default: '',
    enum: ['', 'live', 'results', 'news', 'important', 'new', 'update', 'urgent', 'announcement', 'alert', 'info', 'success', 'warning', 'telegram']
  },
  text: { 
    type: String, 
    required: true,
    trim: true
  },
  link: { 
    type: String, 
    trim: true,
    default: ''
  },
  isActive: { 
    type: Boolean, 
    default: true 
  },
  order: {
    type: Number,
    default: 0
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for better query performance
heroSlideSchema.index({ isActive: 1, order: 1 });
heroSlideSchema.index({ tag: 1 });

module.exports = mongoose.model('HeroSlide', heroSlideSchema);
