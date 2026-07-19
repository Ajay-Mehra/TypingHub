const mongoose = require('mongoose');

const passageSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    unique: true,
    index: true
  },
  content: {
    type: String,
    required: true,
    trim: true,
  },
  testTypes: {
    type: [String],
    default: [],
  },
}, {
  timestamps: true,
});

// Index for filtering passages by test types
passageSchema.index({ testTypes: 1 });

module.exports = mongoose.model('Passage', passageSchema);