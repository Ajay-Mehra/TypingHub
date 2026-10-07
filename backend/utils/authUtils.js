const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const config = require('../config');
const mailer = require('./mailer');
const authEmails = require('./authEmails');

// Token management
const generateTokens = (id, role, tokenVersion = 0) => {
  const accessTokenTtl = process.env.ACCESS_TOKEN_EXPIRY || '12h';
  const refreshTokenTtl = process.env.REFRESH_TOKEN_EXPIRY || '7d';
  const accessToken = jwt.sign(
    { id, role, tokenVersion },
    config.ACCESS_TOKEN_SECRET,
    { expiresIn: accessTokenTtl }
  );

  const refreshToken = jwt.sign(
    { id, role, tokenVersion },
    config.REFRESH_TOKEN_SECRET,
    { expiresIn: refreshTokenTtl }
  );

  return { accessToken, refreshToken };
};

const hashRefreshToken = (token) => {
  return crypto.createHash('sha256').update(String(token || '')).digest('hex');
};

const generateCsrfToken = () => crypto.randomBytes(32).toString('hex');

// Password management.
// 12 rounds rather than 10: this store holds administrator credentials that
// gate Aadhaar documents and order PII, and 10 rounds is cheap to attack with
// commodity GPUs. Configurable so cost can be raised again without a code change.
const BCRYPT_ROUNDS = Math.min(15, Math.max(10, Number(process.env.BCRYPT_ROUNDS) || 12));

const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(BCRYPT_ROUNDS);
  return bcrypt.hash(password.toString(), salt);
};

const comparePassword = async (password, hashedPassword) => {
  return bcrypt.compare(password, hashedPassword);
};

// Email management.
// Both reset emails go through the shared SMTP transport in utils/mailer.js
// (EMAIL_HOST default smtp.gmail.com, EMAIL_PORT, EMAIL_USER, EMAIL_PASS,
// EMAIL_FROM) and the shared branded layout in utils/emailLayout.js.
const frontendOrigin = () => String(config.FRONTEND_URL || process.env.FRONTEND_URL || 'https://typinghub.in').replace(/\/+$/, '');

// Rejects when the mail could not be sent (unconfigured SMTP included), as the
// previous hard-coded transport did, so the caller's error handling is unchanged.
const sendResetEmail = async (email, resetToken, role, { name } = {}) => {
  const origin = frontendOrigin();
  const resetUrl = `${origin}/${role}/reset-password/${resetToken}`;
  const mail = authEmails.resetLinkMail({ resetUrl, origin, name, email, requestedAt: new Date() });
  const result = await mailer.deliver({
    to: email,
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
    fromName: 'TypingHub'
  });
  if (!result.sent) {
    throw new Error(`Password reset email not sent: ${result.reason || 'unknown'}`);
  }
};

// Token management
const generateResetToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

// Cookie management
const setCookies = (res, refreshToken, options = {}) => {
  const {
    path = '/api',
    refreshPath,
    csrfPath = '/',
    refreshCookieName = 'refreshToken',
    csrfCookieName = 'csrfToken',
    rotateCsrf = true,
  } = options;
  const refreshDays = Number(process.env.REFRESH_TOKEN_COOKIE_DAYS || 7);
  const effectiveRefreshPath = refreshPath || path;
  res.cookie(refreshCookieName, refreshToken, {
    httpOnly: true,
    secure: config.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: refreshDays * 24 * 60 * 60 * 1000,
    path: effectiveRefreshPath,
  });

  if (rotateCsrf) {
    const csrfToken = generateCsrfToken();
    // Double-submit cookie: readable by JS, must be echoed in X-CSRF-Token header.
    res.cookie(csrfCookieName, csrfToken, {
      httpOnly: false,
      secure: config.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: refreshDays * 24 * 60 * 60 * 1000,
      path: csrfPath,
    });
  }
};

const clearAuthCookies = (res, options = {}) => {
  const {
    path = '/api',
    refreshPath,
    csrfPath = '/',
    refreshCookieName = 'refreshToken',
    csrfCookieName = 'csrfToken',
  } = options;
  const effectiveRefreshPath = refreshPath || path;
  res.clearCookie(refreshCookieName, { path: effectiveRefreshPath });
  res.clearCookie(csrfCookieName, { path: csrfPath });
};

// Response formatters
const formatAuthResponse = (user, accessToken, role) => {
  const isAdminRole = role === 'super_admin' || role === 'sub_admin';
  return {
    success: true,
    accessToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role,
      ...(isAdminRole ? {
        departments: role === 'super_admin' ? [] : (user.departments || [])
      } : {})
    }
  };
};

const formatErrorResponse = (message, statusCode = 400) => {
  return {
    success: false,
    message,
    statusCode
  };
};

// OTP management.
// crypto.randomInt, not Math.random: Math.random is a seeded PRNG whose output
// is predictable from previous values, which makes a password-reset OTP
// guessable rather than random.
const generateOTP = () => {
  return String(crypto.randomInt(100000, 1000000)); // 6-digit OTP
};

const sendOtpEmail = async (email, otp, { name } = {}) => {
  // Never print the OTP in production — PM2 log files are not a secure channel
  // and anyone with log access could reset any account.
  if (config.NODE_ENV !== 'production') {
    console.log(`\n==========================================`);
    console.log(`🔑 [TYPINGHUB OTP CODE] For ${email}: ${otp}`);
    console.log(`==========================================\n`);
  }

  // Without SMTP settings nothing is sent (mailer.isConfigured), as before.
  // A send failure is logged and never thrown into the request.
  if (mailer.isConfigured()) {
    const mail = authEmails.otpMail({ otp, origin: frontendOrigin(), name, requestedAt: new Date() });
    const result = await mailer.deliver({
      to: email,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
      replyTo: process.env.EMAIL_FROM || 'support@typinghub.in',
      fromName: 'TypingHub Support'
    });
    if (!result.sent) {
      console.error('[auth] Failed to send OTP email:', result.error || result.reason);
    }
  }
};

// Security notice after any password change. Never throws: the password is
// already changed, so a mail failure is logged, not reported to the user.
const sendPasswordChangedEmail = async (email, { name, audience = 'student', by = 'self' } = {}) => {
  if (!email || !mailer.isConfigured()) return { sent: false };
  try {
    const mail = authEmails.passwordChangedMail({ origin: frontendOrigin(), name, email, changedAt: new Date(), audience, by });
    const result = await mailer.deliver({
      to: email,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
      replyTo: process.env.EMAIL_FROM || 'support@typinghub.in',
      fromName: 'TypingHub Support'
    });
    if (!result.sent) console.error('[auth] Failed to send password-changed email:', result.error || result.reason);
    return result;
  } catch (error) {
    console.error('[auth] Password-changed email error:', error.message);
    return { sent: false };
  }
};

module.exports = {
  sendPasswordChangedEmail,
  generateTokens,
  hashRefreshToken,
  hashPassword,
  comparePassword,
  sendResetEmail,
  generateResetToken,
  setCookies,
  clearAuthCookies,
  formatAuthResponse,
  formatErrorResponse,
  generateOTP,
  sendOtpEmail
}; 