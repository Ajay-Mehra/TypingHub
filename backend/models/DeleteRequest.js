const mongoose = require('mongoose');

const deleteRequestSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: [
      'passage', 'test', 'question', 'live_exam',
      'blog', 'product', 'order',
      'course', 'coupon',
      'hero_slide', 'notice'
    ],
    required: true,
    index: true
  },
  itemId: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  itemName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  requestedBy: {
    id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: true
    },
    email: {
      type: String,
      required: true,
      trim: true
    }
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
    index: true
  },
  reason: {
    type: String,
    trim: true,
    maxlength: 500
  },
  reviewedBy: {
    id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin'
    },
    email: {
      type: String,
      trim: true
    }
  },
  reviewedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Compound index for better query performance
deleteRequestSchema.index({ status: 1, createdAt: -1 });

// Only ONE PENDING request per item.
//
// The constraint used to cover every status, so once a request was rejected the
// row stayed forever and any further deletion request for that item hit a
// duplicate-key error and surfaced as a 500 — the item could never be
// re-submitted for deletion. Scoping the index to pending requests keeps the
// "no duplicate open requests" guarantee without that dead end.
deleteRequestSchema.index(
  { type: 1, itemId: 1 },
  { unique: true, partialFilterExpression: { status: 'pending' } }
);

module.exports = mongoose.model('DeleteRequest', deleteRequestSchema); 