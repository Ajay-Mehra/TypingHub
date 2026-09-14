const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const adminNoticeController = require('../controllers/adminNoticeController');
const authMiddleware = require('../middleware/authMiddleware');
const { DEPARTMENTS } = require('../constants/adminDepartments');

const adsDept = DEPARTMENTS.ADS_NEWS;

/**
 * The public board sits on the admin login page, which is a public URL, so it
 * gets its own limiter rather than relying on the global /api gate alone.
 */
const publicBoardLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again shortly.' }
});

// PUBLIC — published, unexpired notices only. Declared before /:id so the
// literal path is never captured as an id.
router.get('/public', publicBoardLimiter, adminNoticeController.getPublicNotices);

// ADMIN — full CRUD, including drafts.
router.get('/', authMiddleware.requireDepartment(adsDept), adminNoticeController.getAllNotices);
router.post('/', authMiddleware.requireDepartment(adsDept), adminNoticeController.createNotice);
router.put('/:id', authMiddleware.requireDepartment(adsDept), adminNoticeController.updateNotice);
router.delete('/:id', authMiddleware.verifySuperAdmin, adminNoticeController.deleteNotice);

module.exports = router;
