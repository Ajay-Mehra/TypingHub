const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const {
  createBruteForceProtection,
  identifierFromBodyEmail,
} = require('../middleware/authBruteForce');
const { 
  login, 
  refreshToken, 
  logout, 
  checkAuth, 
  forgotPassword, 
  resetPassword, 
  verifyResetToken,
  googleAuth,
  googleCallback,
  githubAuth,
  githubCallback
} = require('../controllers/authController');
const { verifyAdmin, verifySuperAdmin } = require('../middleware/authMiddleware');
const { isSuperAdminDoc } = require('../constants/adminDepartments');
const { csrfDoubleSubmit } = require('../middleware/csrfDoubleSubmit');
const {
  SECURE_AADHAR_DIR,
  ensureDir,
  encryptFileInPlace,
  decryptFileToBuffer,
  getMimeTypeForAadharFile,
  appendAadharAuditLog
} = require('../utils/aadharSecurity');

const adminAuthProtection = createBruteForceProtection({
  name: 'admin-auth',
  identifierFromReq: identifierFromBodyEmail,
  // Keep strict: 5 failures → 15 min lock (plus rate-limit gate)
  windowMs: 15 * 60 * 1000,
  maxFailures: 5,
  lockMs: 15 * 60 * 1000,
});

const adminCsrf = csrfDoubleSubmit();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = SECURE_AADHAR_DIR;
    try {
      ensureDir(dir);
      cb(null, dir);
    } catch (err) {
      cb(err);
    }
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const id = typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : crypto.randomBytes(16).toString('hex');
    cb(null, `aadhar-${id}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (!file.mimetype.match(/^image\/(jpeg|png|gif|webp)$/)) {
    return cb(new Error('Only image files are allowed!'), false);
  }
  cb(null, true);
};

const upload = multer({ 
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
    files: 1
  }
});

const encryptUploadedAadhar = (req, res, next) => {
  try {
    if (req.file && req.file.path) {
      encryptFileInPlace(req.file.path);
    }
    next();
  } catch (error) {
    console.error('Aadhar encryption failed:', error);
    return res.status(500).json({ success: false, message: 'Failed to securely store Aadhar image' });
  }
};

// Public self-register is closed. Super Admin creates operator accounts.
router.post('/register', (req, res) => {
  res.status(403).json({
    success: false,
    message: 'Administrator accounts are created by a Super Admin.'
  });
});
router.post('/login', adminAuthProtection.limiter, adminAuthProtection.shield, login);
router.post('/refresh-token', adminCsrf, refreshToken);
router.post('/forgot-password', adminAuthProtection.limiter, adminAuthProtection.shield, forgotPassword);
router.post('/reset-password/:token', resetPassword);

// Protected routes
router.post('/logout', adminCsrf, verifyAdmin, logout);

// Routes
router.get('/check-auth', verifyAdmin, checkAuth);

// Get dashboard stats & dynamic logs
router.get('/dashboard-stats', verifyAdmin, async (req, res) => {
  try {
    const User = require('../models/User');
    const Passage = require('../models/Passage');
    const LiveExam = require('../models/LiveExam');
    const Card = require('../models/Card');
    const Blog = require('../models/Blog');
    const Order = require('../models/Order');
    const Admin = require('../models/Admin');

    const totalUsers = await User.countDocuments();
    const activePassages = await Passage.countDocuments();
    // Only exams switched on in the scheduler; drafts and old ones are not live.
    const liveCompetitions = await LiveExam.countDocuments({ isLive: true });
    const productsListed = await Card.countDocuments();

    const adminsList = isSuperAdminDoc(req.admin)
      ? await Admin.find({}, 'name email role isApproved isDefaultAdmin departments lastLogin lastSeenAt').lean()
      : [];

    const recentPassages = await Passage.find({}, 'title createdAt').sort({ createdAt: -1 }).limit(3).lean();
    const recentBlogs = await Blog.find({}, 'title createdAt').sort({ createdAt: -1 }).limit(3).lean();
    const recentOrders = await Order.find({}, 'orderId totalAmount createdAt').sort({ createdAt: -1 }).limit(3).lean();

    const activityFeed = [];
    recentPassages.forEach(p => {
      activityFeed.push({
        id: p._id,
        type: 'passage',
        text: `New passage "${p.title}" was added`,
        timestamp: p.createdAt
      });
    });
    recentBlogs.forEach(b => {
      activityFeed.push({
        id: b._id,
        type: 'blog',
        text: `Blog post "${b.title}" was published`,
        timestamp: b.createdAt
      });
    });
    recentOrders.forEach(o => {
      activityFeed.push({
        id: o._id,
        type: 'order',
        text: `New order #${o.orderId} of ₹${o.totalAmount} was placed`,
        timestamp: o.createdAt
      });
    });

    activityFeed.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json({
      success: true,
      stats: {
        totalUsers,
        activePassages,
        liveCompetitions,
        productsListed
      },
      admins: adminsList,
      activities: activityFeed.slice(0, 6)
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ success: false, message: 'Error fetching dashboard stats' });
  }
});
router.post('/verify-reset-token/:token', verifyResetToken);

// Admin-only access to Aadhar images (never publicly served)
router.get('/aadhar/:filename', verifySuperAdmin, (req, res) => {
  const safeName = path.basename(req.params.filename || '');
  const filePath = path.join(SECURE_AADHAR_DIR, safeName);
  const adminId = req.admin?._id?.toString();
  const adminEmail = req.admin?.email;
  const ip = req.ip;
  const userAgent = req.get('user-agent');

  try {
    const buffer = decryptFileToBuffer(filePath);
    appendAadharAuditLog({
      adminId,
      adminEmail,
      action: 'view_aadhar',
      filename: safeName,
      ip,
      userAgent,
      status: 'success'
    });
    res.set('Content-Type', getMimeTypeForAadharFile(safeName));
    return res.send(buffer);
  } catch (error) {
    appendAadharAuditLog({
      adminId,
      adminEmail,
      action: 'view_aadhar',
      filename: safeName,
      ip,
      userAgent,
      status: 'failed'
    });
    if (error.code === 'ENOENT') {
      return res.status(404).json({ message: 'File not found' });
    }
    console.error('Failed to serve Aadhar file:', error.message);
    return res.status(500).json({ message: 'Failed to read secure file' });
  }
});

// Social auth routes (disabled by default; placeholders are not safe for prod)
const isOauthEnabled = String(process.env.ENABLE_ADMIN_OAUTH || '').toLowerCase() === 'true';
if (isOauthEnabled) {
  router.get('/google', googleAuth);
  router.get('/google/callback', googleCallback);
  router.get('/github', githubAuth);
  router.get('/github/callback', githubCallback);
} else {
  router.get(['/google', '/google/callback', '/github', '/github/callback'], (req, res) => {
    return res.status(404).json({ message: 'Not found' });
  });
}

module.exports = router;