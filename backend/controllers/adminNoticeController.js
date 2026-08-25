const AdminNotice = require('../models/AdminNotice');

/**
 * Fields the public board is allowed to see. The admin login page is a public
 * URL, so this list is the security boundary for this collection — widening it
 * exposes whatever you add to anyone who loads the page.
 */
const PUBLIC_FIELDS = 'type title body roleType location openings applyUrl applyEmail deadline pinned order createdAt';

const MAX_PUBLIC_NOTICES = 12;

/** Only http(s) links are allowed through to the page's apply button. */
const sanitiseApplyUrl = (value) => {
  const raw = String(value || '').trim();
  if (!raw) return '';
  try {
    const url = new URL(raw);
    return (url.protocol === 'http:' || url.protocol === 'https:') ? url.toString() : '';
  } catch {
    return '';
  }
};

const pickWritableFields = (body = {}) => {
  const out = {
    type: body.type === 'announcement' ? 'announcement' : 'recruitment',
    title: String(body.title || '').trim(),
    body: String(body.body || '').trim(),
    roleType: String(body.roleType || '').trim(),
    location: String(body.location || '').trim(),
    openings: Number.isFinite(Number(body.openings)) ? Math.max(0, Math.min(999, Number(body.openings))) : 1,
    applyUrl: sanitiseApplyUrl(body.applyUrl),
    applyEmail: String(body.applyEmail || '').trim().toLowerCase(),
    isPublished: Boolean(body.isPublished),
    pinned: Boolean(body.pinned),
    order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
    internalNote: String(body.internalNote || '').trim()
  };
  out.deadline = body.deadline ? new Date(body.deadline) : null;
  if (out.deadline && Number.isNaN(out.deadline.getTime())) out.deadline = null;
  return out;
};

/**
 * PUBLIC — the board rendered on the admin login page.
 * Returns published, unexpired notices only, capped and narrowly projected.
 */
exports.getPublicNotices = async (req, res) => {
  try {
    const now = new Date();
    const notices = await AdminNotice.find({
      isPublished: true,
      $or: [{ deadline: null }, { deadline: { $gte: now } }]
    })
      .select(PUBLIC_FIELDS)
      .sort({ pinned: -1, order: 1, createdAt: -1 })
      .limit(MAX_PUBLIC_NOTICES)
      .lean();

    // Cacheable: the board changes rarely and this endpoint sits on a public
    // page, so let the CDN absorb repeat traffic instead of the database.
    res.set('Cache-Control', 'public, max-age=120, stale-while-revalidate=600');
    res.json({ success: true, notices });
  } catch (err) {
    console.error('Error fetching public notices:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/** ADMIN — everything, including drafts and expired notices. */
exports.getAllNotices = async (req, res) => {
  try {
    const notices = await AdminNotice.find()
      .select('+internalNote')
      .sort({ pinned: -1, order: 1, createdAt: -1 })
      .lean();
    res.json({ success: true, notices });
  } catch (err) {
    console.error('Error fetching notices:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.createNotice = async (req, res) => {
  try {
    const fields = pickWritableFields(req.body);
    if (!fields.title || !fields.body) {
      return res.status(400).json({ success: false, message: 'Title and body are required' });
    }

    const notice = new AdminNotice({ ...fields, createdBy: req.admin?._id || null });
    await notice.save();
    res.status(201).json({ success: true, notice });
  } catch (err) {
    console.error('Error creating notice:', err);
    res.status(400).json({ success: false, message: 'Could not create notice' });
  }
};

exports.updateNotice = async (req, res) => {
  try {
    const fields = pickWritableFields(req.body);
    if (!fields.title || !fields.body) {
      return res.status(400).json({ success: false, message: 'Title and body are required' });
    }

    const notice = await AdminNotice.findByIdAndUpdate(
      req.params.id,
      { $set: fields },
      { new: true, runValidators: true }
    );
    if (!notice) return res.status(404).json({ success: false, message: 'Notice not found' });

    res.json({ success: true, notice });
  } catch (err) {
    console.error('Error updating notice:', err);
    res.status(400).json({ success: false, message: 'Could not update notice' });
  }
};

exports.deleteNotice = async (req, res) => {
  try {
    const notice = await AdminNotice.findByIdAndDelete(req.params.id);
    if (!notice) return res.status(404).json({ success: false, message: 'Notice not found' });
    res.json({ success: true, message: 'Notice deleted' });
  } catch (err) {
    console.error('Error deleting notice:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
