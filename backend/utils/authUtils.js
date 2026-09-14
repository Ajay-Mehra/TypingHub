const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const config = require('../config');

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

// Email management
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: config.EMAIL_USER || 'your-email@gmail.com',
    pass: config.EMAIL_PASS || 'your-app-password'
  }
});

const sendResetEmail = async (email, resetToken, role) => {
  const resetUrl = `${config.FRONTEND_URL}/${role}/reset-password/${resetToken}`;
  
  const mailOptions = {
    from: `TypingHub <${config.EMAIL_USER || 'your-email@gmail.com'}>`,
    to: email,
    subject: 'Password Reset Request',
    html: `
      <h1>Password Reset Request</h1>
      <p>You requested to reset your password. Click the link below to reset it:</p>
      <a href="${resetUrl}">Reset Password</a>
      <p>This link will expire in 1 hour.</p>
      <p>If you didn't request this, please ignore this email.</p>
    `
  };

  await transporter.sendMail(mailOptions);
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

const sendOtpEmail = async (email, otp) => {
  // Never print the OTP in production — PM2 log files are not a secure channel
  // and anyone with log access could reset any account.
  if (config.NODE_ENV !== 'production') {
    console.log(`\n==========================================`);
    console.log(`🔑 [TYPINGHUB OTP CODE] For ${email}: ${otp}`);
    console.log(`==========================================\n`);
  }

  if (config.EMAIL_USER && config.EMAIL_PASS && config.EMAIL_USER !== 'your-email@gmail.com') {
    try {
      const senderEmail = process.env.EMAIL_FROM || 'support@typinghub.in';
      const mailOptions = {
        from: `"TypingHub Support" <${senderEmail}>`,
        replyTo: senderEmail,
        to: email,
        subject: 'Your OTP for Password Reset — TypingHub',
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; color: #0f172a;">
            <h2>Password Reset OTP</h2>
            <p>Your OTP code to set/reset your password is:</p>
            <h1 style="color: #2563eb; letter-spacing: 4px;">${otp}</h1>
            <p>This OTP will expire in 10 minutes.</p>
            <p>If you didn't request this, please ignore this email.</p>
          </div>
        `
      };
      await transporter.sendMail(mailOptions);
    } catch (err) {
      console.error('\n==========================================');
      console.error('❌ [NODEMAILER SMTP ERROR] Failed to send OTP email:');
      console.error(err);
      console.error('==========================================\n');
    }
  }
};

module.exports = {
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