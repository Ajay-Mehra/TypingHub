const mongoose = require('mongoose');

// A student's request to schedule a daily live test for their exam. Only the
// admin panel reads these; they are never shown publicly.
const liveExamRequestSchema = new mongoose.Schema({
  examName: { type: String, required: true, trim: true, maxlength: 120 },
  expectedDate: { type: String, default: '' }, // YYYY-MM-DD, optional
  notificationUrl: { type: String, default: '', maxlength: 500 },
  email: { type: String, default: '', maxlength: 254 },
  handled: { type: Boolean, default: false },
  handledAt: { type: Date, default: null }
}, {
  timestamps: true
});

liveExamRequestSchema.index({ createdAt: -1 });

module.exports = mongoose.model('LiveExamRequest', liveExamRequestSchema);
