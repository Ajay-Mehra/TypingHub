const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const LiveExam = require('../models/LiveExam');
const LiveExamRequest = require('../models/LiveExamRequest');
const { verifySuperAdmin, requireDepartment } = require('../middleware/authMiddleware');
const { DEPARTMENTS } = require('../constants/adminDepartments');
const { publicError } = require('../utils/safeError');
const {
  isValidObjectId,
  examStatus,
  publicExamList,
  publicExamDetail,
  validateExamInput
} = require('../utils/liveExamSchedule');
const { validateLiveExamRequest } = require('../utils/liveExamRequest');
const { announceExamNow, announceDailySchedule, getTelegramConfig } = require('../utils/liveExamTelegram');

const examAdmin = requireDepartment(DEPARTMENTS.EXAM_COMPETITION);

// Public request form: a tight per-IP budget on top of the global API limiter.
const requestLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: Number(process.env.LIVE_EXAM_REQUEST_LIMIT || 5),
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => String(process.env.DISABLE_RATE_LIMIT || '').toLowerCase() === 'true',
  message: { success: false, message: 'Too many requests from this address. Please try again later.' }
});

const adminView = (exam, now) => {
  const { status, schedule } = examStatus(exam, now);
  return { ...exam, status, startDate: schedule.startDate, endDate: schedule.endDate };
};

// Public: exams open now, later today, closed for today, or starting on a
// later day. Passages are never selected here.
router.get('/', async (req, res) => {
  try {
    const exams = await LiveExam.find({ isLive: true }).select('-passage -passages').lean();
    const now = new Date();
    res.set('Cache-Control', 'no-store');
    res.json({ serverNow: now.toISOString(), exams: publicExamList(exams, now) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: publicError(err) });
  }
});

// Admin: every exam with its computed status.
router.get('/admin', examAdmin, async (req, res) => {
  try {
    const exams = await LiveExam.find().sort({ createdAt: -1 }).lean();
    const now = new Date();
    res.json({
      serverNow: now.toISOString(),
      telegramConfigured: Boolean(getTelegramConfig()),
      exams: exams.map(exam => adminView(exam, now))
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: publicError(err) });
  }
});

// Public: a student asks for their exam to be scheduled.
router.post('/requests', requestLimiter, async (req, res) => {
  try {
    const { spam, errors, value } = validateLiveExamRequest(req.body || {});
    if (spam) return res.status(201).json({ success: true });
    if (errors.length) return res.status(400).json({ success: false, message: errors[0], errors });
    await LiveExamRequest.create(value);
    res.status(201).json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not save your request. Please try again.', error: publicError(err) });
  }
});

router.get('/requests/admin', examAdmin, async (req, res) => {
  try {
    const requests = await LiveExamRequest.find().sort({ createdAt: -1 }).limit(500).lean();
    res.json({ requests });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: publicError(err) });
  }
});

router.patch('/requests/:id', examAdmin, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Request not found' });
    const handled = req.body && req.body.handled === true;
    const request = await LiveExamRequest.findByIdAndUpdate(
      req.params.id,
      { $set: { handled, handledAt: handled ? new Date() : null } },
      { new: true }
    ).lean();
    if (!request) return res.status(404).json({ message: 'Request not found' });
    res.json(request);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: publicError(err) });
  }
});

router.delete('/requests/:id', verifySuperAdmin, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Request not found' });
    const request = await LiveExamRequest.findByIdAndDelete(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    res.json({ message: 'Request deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: publicError(err) });
  }
});

// Public: one exam. The passage is included only while today's IST window is
// open; otherwise the response carries the status and the next window.
// Unknown, malformed or switched-off ids are 404.
router.get('/:id', async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Exam not found' });
    const exam = await LiveExam.findOne({ _id: req.params.id, isLive: true }).lean();
    if (!exam) return res.status(404).json({ message: 'Exam not found' });
    const now = new Date();
    res.set('Cache-Control', 'no-store');
    res.json({ serverNow: now.toISOString(), exam: publicExamDetail(exam, now) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: publicError(err) });
  }
});

router.post('/', examAdmin, async (req, res) => {
  try {
    const { errors, value } = validateExamInput(req.body || {});
    if (errors.length) return res.status(400).json({ message: errors[0], errors });
    const exam = await LiveExam.create(value);
    res.status(201).json(adminView(exam.toObject(), new Date()));
  } catch (err) {
    res.status(400).json({ message: 'Invalid data', error: publicError(err) });
  }
});

router.put('/:id', examAdmin, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Exam not found' });
    const { errors, value } = validateExamInput(req.body || {});
    if (errors.length) return res.status(400).json({ message: errors[0], errors });
    const exam = await LiveExam.findByIdAndUpdate(req.params.id, { $set: value }, { new: true, runValidators: true }).lean();
    if (!exam) return res.status(404).json({ message: 'Exam not found' });
    res.json(adminView(exam, new Date()));
  } catch (err) {
    res.status(400).json({ message: 'Invalid data', error: publicError(err) });
  }
});

// Active switch. An exam that is not active is invisible to the public.
router.patch('/:id/toggle-live', examAdmin, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Exam not found' });
    const exam = await LiveExam.findById(req.params.id);
    if (!exam) return res.status(404).json({ message: 'Exam not found' });
    exam.isLive = !exam.isLive;
    await exam.save();
    res.json(adminView(exam.toObject(), new Date()));
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: publicError(err) });
  }
});

// Manual Telegram post.
// Manual Telegram Daily Schedule Digest post (Admin button).
router.post('/announce-digest', examAdmin, async (req, res) => {
  try {
    const result = await announceDailySchedule({ Model: LiveExam, force: true });
    if (result.ok) return res.json({ message: `Daily schedule posted to ${result.sent} Telegram chat(s).`, ...result });
    const messages = {
      'not-configured': 'Telegram is not configured on the server (TELEGRAM_BOT_TOKEN / TELEGRAM_CHANNEL_IDS).',
      'no-active-exams': 'No active live exams scheduled for today.',
      'already-announced': 'Daily schedule has already been posted for today.',
      'send-failed': 'Telegram rejected the message. Check the bot token and that the bot is an admin of the channel.'
    };
    const status = result.reason === 'send-failed' ? 502 : 400;
    res.status(status).json({ message: messages[result.reason] || 'Could not announce daily digest.', reason: result.reason });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: publicError(err) });
  }
});

router.post('/:id/announce', examAdmin, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Exam not found' });
    const exam = await LiveExam.findById(req.params.id).select('-passage -passages').lean();
    if (!exam) return res.status(404).json({ message: 'Exam not found' });
    if (exam.isLive !== true) return res.status(400).json({ message: 'Activate the exam before announcing it.' });
    const result = await announceExamNow({ Model: LiveExam, exam });
    if (result.ok) return res.json({ message: `Posted to ${result.sent} Telegram chat(s).`, ...result });
    const messages = {
      'not-configured': 'Telegram is not configured on the server (TELEGRAM_BOT_TOKEN / TELEGRAM_CHANNEL_IDS).',
      'not-schedulable': 'This exam has no remaining window to announce.',
      'send-failed': 'Telegram rejected the message. Check the bot token and that the bot is an admin of the channel.'
    };
    const status = result.reason === 'send-failed' ? 502 : 400;
    res.status(status).json({ message: messages[result.reason] || 'Could not announce.', reason: result.reason });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: publicError(err) });
  }
});

router.delete('/:id', verifySuperAdmin, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Exam not found' });
    const exam = await LiveExam.findByIdAndDelete(req.params.id);
    if (!exam) return res.status(404).json({ message: 'Exam not found' });
    res.json({ message: 'Exam deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: publicError(err) });
  }
});

module.exports = router;
