const mongoose = require('mongoose');

/**
 * Notices posted from the admin panel and shown on the admin login page.
 *
 * Two kinds share one collection because they render in the same board and
 * carry the same publish/pin/order controls:
 *   - recruitment  : an open role on the TypingHub team
 *   - announcement : a notice for the admin team (policy, deadline, drive)
 *
 * The login page is a PUBLIC url, so the public projection in the controller
 * is deliberately narrow. Never widen it to include createdBy or internalNote.
 */
const adminNoticeSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: ['recruitment', 'announcement'],
    default: 'recruitment'
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 140
  },
  body: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1200
  },

  /* --- Recruitment-only fields ------------------------------------------- */
  roleType: {
    type: String,
    default: '',
    enum: ['', 'Full Time', 'Part Time', 'Internship', 'Volunteer', 'Contract']
  },
  location: { type: String, trim: true, default: '', maxlength: 80 },
  openings: { type: Number, default: 1, min: 0, max: 999 },
  applyUrl: { type: String, trim: true, default: '', maxlength: 400 },
  applyEmail: { type: String, trim: true, lowercase: true, default: '', maxlength: 160 },
  deadline: { type: Date, default: null },

  /* --- Publishing -------------------------------------------------------- */
  isPublished: { type: Boolean, default: false },
  pinned: { type: Boolean, default: false },
  order: { type: Number, default: 0 },

  /* Never exposed publicly — see the projection in adminNoticeController. */
  internalNote: { type: String, trim: true, default: '', maxlength: 500, select: false },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null }
}, {
  timestamps: true
});

/* The public board queries published + unexpired, sorted pinned → order. */
adminNoticeSchema.index({ isPublished: 1, pinned: -1, order: 1, createdAt: -1 });
adminNoticeSchema.index({ type: 1, isPublished: 1 });

/** A notice is live if it is published and its deadline has not passed. */
adminNoticeSchema.virtual('isLive').get(function () {
  if (!this.isPublished) return false;
  if (!this.deadline) return true;
  return this.deadline.getTime() >= Date.now();
});

module.exports = mongoose.model('AdminNotice', adminNoticeSchema);
