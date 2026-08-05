const express = require('express');
const router = express.Router();
const { 
  register, 
  login, 
  forgotPassword, 
  resetPassword,
  logout,
  checkAuth,
  refreshToken,
  verifyResetToken,
  requestOtp,
  verifyOtp,
  resetPasswordWithOtp,
  exists,
  googleLogin,
  kickSession
} = require('../controllers/userAuthController');
const userAuthMiddleware = require('../middleware/auth');
const { csrfDoubleSubmit } = require('../middleware/csrfDoubleSubmit');
const {
  createBruteForceProtection,
  identifierFromBodyEmailOrMobile,
} = require('../middleware/authBruteForce');

const userAuthProtection = createBruteForceProtection({
  name: 'user-auth',
  identifierFromReq: identifierFromBodyEmailOrMobile,
  windowMs: 15 * 60 * 1000,
  maxFailures: 7,
  lockMs: 10 * 60 * 1000,
  shouldCountFailure: (res) => res.statusCode === 401 || res.statusCode === 403 || res.statusCode === 400,
});

const userCsrf = csrfDoubleSubmit();

// Public routes
router.post('/register', register);
router.post('/login', userAuthProtection.limiter, userAuthProtection.shield, login);
router.post('/refresh-token', userCsrf, refreshToken);
router.post('/exists', exists);
router.post('/google', userAuthProtection.limiter, userAuthProtection.shield, googleLogin);
router.post('/kick-session', kickSession);

// OTP-based password reset
router.post('/request-otp', userAuthProtection.limiter, userAuthProtection.shield, requestOtp);
router.post('/verify-otp', userAuthProtection.limiter, userAuthProtection.shield, verifyOtp);
router.post('/reset-password-otp', userAuthProtection.limiter, userAuthProtection.shield, resetPasswordWithOtp);

// Protected routes
router.post('/logout', userCsrf, userAuthMiddleware, logout);
router.get('/check-auth', userAuthMiddleware, checkAuth);

module.exports = router; 