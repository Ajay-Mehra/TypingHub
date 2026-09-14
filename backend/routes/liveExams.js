const express = require('express');
const router = express.Router();
const LiveExam = require('../models/LiveExam');
const { verifySuperAdmin, requireDepartment } = require('../middleware/authMiddleware');
const { DEPARTMENTS } = require('../constants/adminDepartments');
const { publicError } = require('../utils/safeError');

// Get all live exams (public)
router.get('/', async (req, res) => {
  try {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const exams = await LiveExam.find({ isLive: true }).sort({ date: 1 });
    // Filter by time window if startTime and endTime are set and different
    const filtered = exams.filter(exam => {
      if (!exam.startTime || !exam.endTime) return true;
      // If startTime equals endTime, treat as no restriction (always available)
      if (exam.startTime === exam.endTime) return true;
      // Parse 'HH:mm' format
      const [startH, startM] = exam.startTime.split(':').map(Number);
      const [endH, endM] = exam.endTime.split(':').map(Number);
      const startMinutes = startH * 60 + startM;
      const endMinutes = endH * 60 + endM;
      return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
    });
    res.json(filtered);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: publicError(err) });
  }
});

// Get all exams for admin (both live and stopped)
router.get('/admin', requireDepartment(DEPARTMENTS.EXAM_COMPETITION), async (req, res) => {
  try {
    const exams = await LiveExam.find().sort({ date: -1, createdAt: -1 });
    res.json(exams);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: publicError(err) });
  }
});

// Get a single live exam by ID (public)
router.get('/:id', async (req, res) => {
  try {
    const exam = await LiveExam.findById(req.params.id);
    if (!exam) return res.status(404).json({ message: 'Exam not found' });
    res.json(exam);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: publicError(err) });
  }
});

// Add a new live exam (admin only)
router.post('/', requireDepartment(DEPARTMENTS.EXAM_COMPETITION), async (req, res) => {
  try {
    const { name, date, isLive, examLink, passage, timeLimit, startTime, endTime } = req.body;
    const missing = [];
    if (!name) missing.push('name');
    if (!date) missing.push('date');
    if (!passage) missing.push('passage');
    if (!timeLimit) missing.push('timeLimit');
    if (missing.length > 0) {
      return res.status(400).json({ message: `Missing required fields: ${missing.join(', ')}` });
    }
    const exam = new LiveExam({ name, date, isLive, examLink, passage, timeLimit, startTime, endTime });
    await exam.save();
    res.status(201).json(exam);
  } catch (err) {
    res.status(400).json({ message: 'Invalid data', error: err.message });
  }
});

// Update a live exam (admin only)
router.put('/:id', requireDepartment(DEPARTMENTS.EXAM_COMPETITION), async (req, res) => {
  try {
    const { name, date, isLive, examLink, passage, timeLimit, startTime, endTime } = req.body;
    const missing = [];
    if (!name) missing.push('name');
    if (!date) missing.push('date');
    if (!passage) missing.push('passage');
    if (!timeLimit) missing.push('timeLimit');
    if (missing.length > 0) {
      return res.status(400).json({ message: `Missing required fields: ${missing.join(', ')}` });
    }
    const exam = await LiveExam.findByIdAndUpdate(
      req.params.id,
      { name, date, isLive, examLink, passage, timeLimit, startTime, endTime },
      { new: true }
    );
    if (!exam) return res.status(404).json({ message: 'Exam not found' });
    res.json(exam);
  } catch (err) {
    res.status(400).json({ message: 'Invalid data', error: err.message });
  }
});

// Toggle live status (admin only) — dedicated endpoint
router.patch('/:id/toggle-live', requireDepartment(DEPARTMENTS.EXAM_COMPETITION), async (req, res) => {
  try {
    const exam = await LiveExam.findById(req.params.id);
    if (!exam) return res.status(404).json({ message: 'Exam not found' });
    exam.isLive = !exam.isLive;
    await exam.save();
    res.json(exam);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: publicError(err) });
  }
});

// Delete a live exam (admin only)
router.delete('/:id', verifySuperAdmin, async (req, res) => {
  try {
    const exam = await LiveExam.findByIdAndDelete(req.params.id);
    if (!exam) return res.status(404).json({ message: 'Exam not found' });
    res.json({ message: 'Exam deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: publicError(err) });
  }
});

module.exports = router; 