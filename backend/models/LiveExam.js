const mongoose = require('mongoose');

// A free daily live typing test. The test opens every day between startDate
// and endDate (IST calendar dates) during the startTime-endTime window (IST).
// Older documents only had `date`, `passage` and optional times; the reader in
// utils/liveExamSchedule.js maps them onto the same rules, so none of the new
// fields may be required.
const liveExamSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  // Legacy "exam date". New writes keep it equal to endDate.
  date: { type: Date, required: false },
  // Admin "active" switch. The field name is kept for existing documents.
  isLive: { type: Boolean, default: false },
  language: { type: String, enum: ['English', 'Hindi'], default: 'English' },
  // Optional link to the matching practice page, e.g. /ssc-cgl-test.
  practicePath: { type: String, default: '' },
  // Legacy single passage; new writes keep it equal to passages[0].
  passage: { type: String, required: false },
  // One passage per day, rotated by IST date.
  passages: { type: [String], default: undefined },
  timeLimit: { type: Number, required: true }, // minutes
  startTime: { type: String, required: false }, // 'HH:mm' IST
  endTime: { type: String, required: false },   // 'HH:mm' IST
  startDate: { type: String, required: false }, // 'YYYY-MM-DD' IST
  endDate: { type: String, required: false },   // 'YYYY-MM-DD' IST
  // Admin rule for the attempt: false locks Backspace/Delete for students.
  backspaceAllowed: { type: Boolean, default: true },
  // Order on the Live Typing Test page: 1 first (most followed exam). Exams
  // without a number come after the numbered ones.
  priority: { type: Number, default: 999 },
  announceOnTelegram: { type: Boolean, default: true },
  // IST date of the last automatic Telegram post; claimed atomically.
  lastAnnouncedOn: { type: String, default: '' },
  lastDigestAnnouncedOn: { type: String, default: '' }
}, {
  timestamps: true
});

module.exports = mongoose.model('LiveExam', liveExamSchema);
