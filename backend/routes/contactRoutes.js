const express = require('express');
const path = require('path');
const crypto = require('crypto');
const os = require('os');
const fs = require('fs');
const multer = require('multer');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const contactController = require('../controllers/contactController');

// Attachments are written to a private temp directory, NOT backend/uploads/,
// which is served publicly at /uploads. The controller deletes the file as soon
// as the mail has been sent — nothing here is ever read back.
const ATTACHMENT_DIR = path.join(os.tmpdir(), 'typinghub-contact-attachments');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    try {
      fs.mkdirSync(ATTACHMENT_DIR, { recursive: true });
      cb(null, ATTACHMENT_DIR);
    } catch (err) {
      cb(err);
    }
  },
  filename: function (req, file, cb) {
    // The stored name is generated entirely by us. It used to be
    // `${suffix}-${file.originalname}`, and originalname is attacker-controlled:
    // a name like "../../server.js" escaped the upload directory, because multer
    // path.join()s this value onto the destination.
    const ext = path.extname(file.originalname || '').toLowerCase().slice(0, 10);
    const safeExt = /^\.[a-z0-9]{1,8}$/.test(ext) ? ext : '';
    cb(null, `${crypto.randomBytes(16).toString('hex')}${safeExt}`);
  }
});

const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.pdf', '.doc', '.docx'];
const ALLOWED_MIME = [
  'image/jpeg',
  'image/png',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 1,
    fields: 20
  },
  fileFilter: function (req, file, cb) {
    // Check BOTH the declared MIME type and the extension. The extension alone
    // was trivially satisfied by renaming a file.
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext) || !ALLOWED_MIME.includes(file.mimetype)) {
      return cb(new Error('Invalid file type. Only JPG, PNG, PDF, and DOC files are allowed.'));
    }
    cb(null, true);
  }
});

// This endpoint sends mail to an address the caller chooses, so it is a spam and
// phishing amplifier if left open. Tight per-IP budget on top of the global API
// limiter.
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: Number(process.env.CONTACT_RATE_LIMIT || 5),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many messages sent from this address. Please try again later.'
  }
});

// POST contact form submission
router.post('/', contactLimiter, upload.single('attachment'), contactController.sendContactEmail);

module.exports = router;
