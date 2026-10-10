const mongoose = require('mongoose');

/**
 * A practice result a signed-in candidate saved from the report sheet.
 * Summary figures only: no typed text, passage or personal data. The figures
 * come from the browser's report, so this is a practice history, never a
 * verified score (certificates and competitions re-score on the server).
 * Each user keeps at most MAX_TYPING_RESULTS_PER_USER rows (oldest dropped).
 */
const typingResultSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  attemptId: { type: String, required: true, maxlength: 64 },
  testName: { type: String, required: true, maxlength: 120 },
  pagePath: { type: String, required: true, maxlength: 200 },
  language: { type: String, enum: ['english', 'hindi'], default: 'english' },
  layout: { type: String, maxlength: 20, default: null },
  durationSeconds: { type: Number, min: 0, max: 7200, default: 0 },
  netWpm: { type: Number, min: 0, max: 300, default: 0 },
  grossWpm: { type: Number, min: 0, max: 300, default: 0 },
  accuracy: { type: Number, min: 0, max: 100, default: 0 },
  wordAccuracy: { type: Number, min: 0, max: 100, default: 0 },
  mistakes: { type: Number, min: 0, max: 10000, default: 0 },
  qualified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

// One row per finished attempt, and the dashboard reads newest first.
typingResultSchema.index({ user: 1, attemptId: 1 }, { unique: true });
typingResultSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.models.TypingResult || mongoose.model('TypingResult', typingResultSchema);
