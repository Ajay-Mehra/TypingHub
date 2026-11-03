const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const certificateController = require('../controllers/certificateController');
const { verifyAdmin, verifyUser } = require('../middleware/authMiddleware');
const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');

/**
 * Attaches req.user when a valid user token is present, without requiring one.
 * Anonymous typing-test certificates remain available to guests, but a
 * signed-in candidate gets the certificate bound to their account.
 */
const attachUserIfPresent = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return next();
  try {
    const decoded = jwt.verify(header.slice('Bearer '.length).trim(), config.ACCESS_TOKEN_SECRET);
    if (decoded.role === 'super_admin' || decoded.role === 'sub_admin') return next();
    const user = await User.findById(decoded.id || decoded.userId);
    if (user && (user.tokenVersion || 0) === (decoded.tokenVersion || 0)) {
      req.user = user;
    }
  } catch {
    // Not signed in; continue as a guest.
  }
  return next();
};

// Certificate generation writes a database row and renders a PDF, so it is
// throttled independently of the general API budget.
const issueLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: Number(process.env.CERTIFICATE_ISSUE_LIMIT || 10),
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many certificate requests. Please try again later.' }
});

// PDF rendering is CPU-heavy; cap how fast one client can trigger it.
const downloadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.CERTIFICATE_DOWNLOAD_LIMIT || 60),
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many downloads. Please try again shortly.' }
});

// Three-stage certificate test: the server times and scores every stage.
const attemptLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many test sessions. Please try again later.' }
});
const stageLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many stage requests. Please try again later.' }
});
const certificateAttempts = require('../utils/certificateAttempts');
const sendResult = (res) => (result) => res.status(result.status).json(result.body);
const stageNumber = (req) => Number(req.params.stage);
router.post('/attempts', attemptLimiter, attachUserIfPresent, (req, res, next) => {
  certificateAttempts.createAttempt({ userId: req.user ? req.user._id : null,protocolVersion:req.body?.protocolVersion }).then(sendResult(res)).catch(next);
});
router.post('/attempts/:attemptId/stages/:stage/prepare',stageLimiter,(req,res,next)=>{
  certificateAttempts.prepareStage({attemptId:req.params.attemptId,stage:stageNumber(req)}).then(sendResult(res)).catch(next);
});
router.post('/attempts/:attemptId/stages/:stage/start', stageLimiter, (req, res, next) => {
  certificateAttempts.startStage({ attemptId: req.params.attemptId, stage: stageNumber(req),expectedContentHash:req.body?.contentHash }).then(sendResult(res)).catch(next);
});
router.post('/attempts/:attemptId/stages/:stage/finish', stageLimiter, (req, res, next) => {
  const { typedText, backspaces, idleTime } = req.body || {};
  certificateAttempts.finishStage({ attemptId: req.params.attemptId, stage: stageNumber(req), typedText, backspaces, idleTime })
    .then(sendResult(res)).catch(next);
});

// Generate certificate (public for test takers; bound to the account if signed in)
router.post('/generate', issueLimiter, attachUserIfPresent, certificateController.generateCertificate);

// Generate course completion certificate — requires a purchased, unexpired course
router.post('/course-generate', issueLimiter, verifyUser, certificateController.generateCourseCertificate);

// Download certificate
router.get('/download/:certificateId', downloadLimiter, certificateController.downloadCertificate);

// Verify certificate (public by design — requires both the code and the name)
router.get('/verify/:verificationCode', certificateController.verifyCertificate);

// List all certificates — administrator only.
// Registered before '/user/:userId' is irrelevant here (different prefixes),
// but it MUST stay administrator-gated: it exposes the whole holder database.
router.get('/all', verifyAdmin, certificateController.getAllCertificates);

// Get a user's certificate — own certificates only, or any as an administrator.
router.get('/user/:userId', attachUserIfPresent, certificateController.getUserCertificate);

module.exports = router;
