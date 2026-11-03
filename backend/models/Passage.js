const mongoose = require('mongoose');
const { analysePassage, hashContent } = require('../utils/passageMetadata');
const { PRACTICE_SOURCES } = require('../utils/passageSource');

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
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'] },
  language: { type: String, enum: ['english', 'hindi'] },
  wordCount: Number,
  contentHash: String,
  analysis: {
    algorithmVersion: Number, language: String, wordCount: Number,
    characterCount: Number, avgWordLength: Number, longWordRatio: Number,
    digitRatio: Number, punctuationRatio: Number, shiftedRatio: Number,
    avgSentenceWords: Number, conjunctWordRatio: Number,
    score: Number, difficulty: String,
  },
  // Assignment/title changes must not produce a misleading UPDATED badge.
  contentCreatedAt: Date,
  contentUpdatedAt: Date,
  practiceSource: { type: String, enum: PRACTICE_SOURCES },
  source: { url: String, title: String, pages: String, exam: String, testDate: String, note: String, license:String,
    attributions:[{_id:false,url:String,title:String,attribution:String,revision:String}] },
}, {
  timestamps: true,
});

passageSchema.pre('validate', function () {
  if (!this.isNew && !this.isModified('content')) return;
  const analysis = analysePassage(this.content);
  this.analysis = analysis;
  this.difficulty = analysis.difficulty;
  this.language = analysis.language;
  this.wordCount = analysis.wordCount;
  this.contentHash = hashContent(this.content || '');
  if (this.isNew) this.contentCreatedAt = new Date();
  else this.contentUpdatedAt = new Date();
});

// Index for filtering passages by test types
passageSchema.index({ testTypes: 1 });

module.exports = mongoose.model('Passage', passageSchema);
