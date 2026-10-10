const mongoose = require('mongoose');

/**
 * One sitting of the Complete Typing Course's Level 30 final assessment.
 *
 * The course certificate used to print whatever speed and accuracy the
 * browser posted. Now the server records when the attempt started and which
 * passages the typing engine could offer, scores the typed text itself, and
 * the certificate takes its numbers only from a passed attempt stored here.
 *
 * Unfinished and failed attempts disappear after three days. A pass is kept
 * (expiresAt cleared), because the certificate can be claimed later from the
 * dashboard.
 */
const ATTEMPT_TTL_MS = 3 * 24 * 60 * 60 * 1000;

const courseLevelAttemptSchema = new mongoose.Schema({
  attemptId: { type: String, required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: String, required: true },
  level: { type: Number, required: true },
  // The passages the engine's selector could show when the attempt started.
  passageIds: { type: [mongoose.Schema.Types.ObjectId], default: [] },
  timeLimitSeconds: { type: Number, required: true },
  startedAt: { type: Date, required: true },
  finishedAt: { type: Date, default: null },
  // The passage the typed text was scored against.
  passageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Passage', default: null },
  durationSeconds: { type: Number, default: 0 },
  netSpeed: { type: Number, default: 0 },
  grossSpeed: { type: Number, default: 0 },
  accuracy: { type: Number, default: 0 },
  mistakes: { type: Number, default: 0 },
  totalWords: { type: Number, default: 0 },
  passed: { type: Boolean, default: false },
  certificateId: { type: String, default: null },
  expiresAt: { type: Date, default: () => new Date(Date.now() + ATTEMPT_TTL_MS) }
}, { timestamps: true });

// A document whose expiresAt is null (a pass) is never removed.
courseLevelAttemptSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
courseLevelAttemptSchema.index({ user: 1, courseId: 1, level: 1, passed: 1 });

module.exports = mongoose.models.CourseLevelAttempt || mongoose.model('CourseLevelAttempt', courseLevelAttemptSchema);
