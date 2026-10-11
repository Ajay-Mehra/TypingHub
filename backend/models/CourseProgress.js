const mongoose = require('mongoose');

/**
 * A signed-in learner's progress through a self-paced course (today only the
 * Complete Typing Course). It used to live only in the browser's
 * localStorage, so clearing the browser or changing device lost every
 * completed level. The browser still keeps its copy and syncs it here; see
 * utils/courseProgress.js for how the two are merged.
 *
 * level30Result is written only by the server when a server-scored Level 30
 * attempt passes; a progress upload cannot set it.
 */
const attemptRecordSchema = new mongoose.Schema({
  timestamp: { type: Number, required: true },
  wpm: { type: Number, default: 0 },
  accuracy: { type: Number, default: 0 },
  consistency: { type: Number, default: null },
  errors: { type: Number, default: 0 },
  time: { type: Number, default: 0 }
}, { _id: false, suppressReservedKeysWarning: true }); // "errors" is the browser's own field name.

const courseProgressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: String, required: true },
  completedLevels: { type: [Number], default: [] },
  currentLevel: { type: Number, default: 1 },
  currentWPM: { type: Number, default: 0 },
  bestAccuracy: { type: Number, default: 0 },
  totalPracticeTime: { type: Number, default: 0 },
  dailyStreak: { type: Number, default: 0 },
  level30Result: {
    type: new mongoose.Schema({
      wpm: Number,
      accuracy: Number,
      passedAt: Date,
      attemptId: String
    }, { _id: false }),
    default: null
  },
  // Attempt history per level, keyed by the level number ("1".."30").
  history: { type: Map, of: [attemptRecordSchema], default: {} },

  // Course v2 (react-frontend/src/course/README.md). Every value below is
  // bounded and validated by utils/courseProgress.js sanitizeProgress before
  // it is written, so the paths are Mixed (no Mongoose casting surprises):
  //   tracks: { english | hindi-remington | hindi-inscript: {
  //     completedLevels: [n], stars: { "id": 0..3 }, best: { "id": { wpm, acc } },
  //     keyStats: [{ k, h, e, ms }] } }
  // keyStats is stored as an array because key ids such as "." are not safe
  // MongoDB field names.
  tracks: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
  practiceDays: { type: [String], default: [] },
  // { 'YYYY-MM-DD': ms }, newest 120 days, at most 6 h a day.
  practiceMsByDay: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
  dailyGoalMinutes: { type: Number, default: null },
  targetExam: { type: String, default: null },
  // When the learner last changed dailyGoalMinutes/targetExam (epoch ms); the
  // newer side wins those two on a merge.
  settingsAt: { type: Number, default: 0 }
}, { timestamps: true, minimize: false });

courseProgressSchema.index({ user: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.models.CourseProgress || mongoose.model('CourseProgress', courseProgressSchema);
