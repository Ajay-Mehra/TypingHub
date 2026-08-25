const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const adminNoticeController = require('../controllers/adminNoticeController');
const authMiddleware = require('../middleware/authMiddleware');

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
router.get('/', authMiddleware.requireAuth, authMiddleware.requireAdmin, adminNoticeController.getAllNotices);
router.post('/', authMiddleware.requireAuth, authMiddleware.requireAdmin, adminNoticeController.createNotice);
router.put('/:id', authMiddleware.requireAuth, authMiddleware.requireAdmin, adminNoticeController.updateNotice);
router.delete('/:id', authMiddleware.requireAuth, authMiddleware.requireAdmin, adminNoticeController.deleteNotice);

module.exports = router;
