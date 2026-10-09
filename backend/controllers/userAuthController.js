const User = require('../models/User');
const UserSession = require('../models/UserSession');
const {
  hashPassword,
  generateTokens,
  hashRefreshToken,
  setCookies,
  clearAuthCookies,
  formatAuthResponse,
  formatErrorResponse,
  sendResetEmail,
  generateResetToken,
  generateOTP,
  sendOtpEmail,
  sendPasswordChangedEmail
} = require('../utils/authUtils');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const crypto = require('crypto');
const mongoose = require('mongoose');

const { timingSafeCompare: timingSafeEquals } = require('../utils/secureCompare');
const transactionalEmails = require('../utils/transactionalEmails');

/** OTPs are stored hashed so a database read cannot be replayed as a login. */
const hashOtp = (otp) => crypto.createHash('sha256').update(String(otp)).digest('hex');

const MAX_OTP_ATTEMPTS = 5;

// Helper to parse user-agent into a simple clean device label
const parseUserAgent = (userAgent) => {
  if (!userAgent) return 'Unknown Device';
  let browser = 'Browser';
  let os = 'Device';
  if (userAgent.includes('Windows')) os = 'Windows';
  else if (userAgent.includes('Macintosh') || userAgent.includes('Mac OS')) os = 'macOS';
  else if (userAgent.includes('iPhone') || userAgent.includes('iPad')) os = 'iOS';
  else if (userAgent.includes('Android')) os = 'Android';
  else if (userAgent.includes('Linux')) os = 'Linux';
  if (userAgent.includes('Firefox')) browser = 'Firefox';
  else if (userAgent.includes('Chrome') && !userAgent.includes('Chromium')) browser = 'Chrome';
  else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) browser = 'Safari';
  else if (userAgent.includes('Edge')) browser = 'Edge';
  return `${browser} on ${os}`;
};


// Register a new user
const register = async (req, res) => {
  try {
    const { name, email, mobile, password } = req.body;

    // Validate required fields
    if (!name || !password) {
      return res.status(400).json(formatErrorResponse('Name and password are required'));
    }

    // Check if either email or mobile is provided
    if (!email && !mobile) {
      return res.status(400).json(formatErrorResponse('Either email or mobile number is required'));
    }

    // Validate email format if provided
    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json(formatErrorResponse('Invalid email format'));
      }
    }

    // Validate mobile format if provided
    if (mobile) {
      const mobileRegex = /^[0-9]{10}$/;
      if (!mobileRegex.test(mobile)) {
        return res.status(400).json(formatErrorResponse('Invalid mobile number format'));
      }
    }

    // Must match the User schema's minlength of 8. When this said 6, a 6- or
    // 7-character password passed here and then failed schema validation,
    // surfacing to the user as an opaque "Server error".
    if (String(password).length < 8) {
      return res.status(400).json(formatErrorResponse('Password must be at least 8 characters long'));
    }

    // Check if user already exists by email or mobile
    let existingUser = null;
    if (email) {
      existingUser = await User.findOne({ email });
    }
    if (!existingUser && mobile) {
      existingUser = await User.findOne({ mobile });
    }

    if (existingUser) {
      return res.status(400).json(formatErrorResponse('User with this email or mobile already exists'));
    }

    // Create new user (password will be hashed by the pre-save hook)
    const newUser = new User({
      name,
      email,
      mobile,
      password: password, // Plain password - will be hashed by pre-save hook
      // Nobody has proved they own this email yet; see the Google sign-in path.
      isEmailVerified: email ? false : undefined,
      registrationDate: new Date()
    });

    await newUser.save();

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(newUser._id, 'user', newUser.tokenVersion || 0);
    newUser.refreshTokenHash = hashRefreshToken(refreshToken);
    await newUser.save();

    // Set refresh token cookie
    setCookies(res, refreshToken, { refreshPath: '/api/auth', csrfPath: '/' });

    // Save session in database
    const cleanUA = parseUserAgent(req.headers['user-agent']);
    const clientIp = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
    const newSession = new UserSession({
      userId: newUser._id,
      token: accessToken,
      deviceLabel: cleanUA,
      ipAddress: clientIp
    });
    await newSession.save();

    // Referral registrations are analytics only. A partner profile is not linked
    // here, because password sign-up does not prove the email belongs to them.
    try {
      const courseAffiliate = require('../courseAffiliate/service');
      await courseAffiliate.attachReferralRegistration(newUser, req);
    } catch (affiliateErr) {
      console.error('course affiliate registration hook:', affiliateErr.message);
    }

    // Welcome email: sent once per account, in the background, so an SMTP
    // problem never delays or fails the sign-up.
    transactionalEmails.dispatch(() => transactionalEmails.sendWelcomeEmail(newUser, { method: 'password' }));

    // Send response
    res.status(201).json(formatAuthResponse(newUser, accessToken, 'user'));
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json(formatErrorResponse('Server error', 500));
  }
};

// Login user
const login = async (req, res) => {
  try {
    const { email, mobile, password, kickSessionId } = req.body;

    // Validate input
    if (!password) {
      return res.status(400).json(formatErrorResponse('Please provide password'));
    }

    if (!email && !mobile) {
      return res.status(400).json(formatErrorResponse('Please provide email or mobile number'));
    }

    // Check for user by email or mobile.
    // password is select:false on the schema, so it must be requested here.
    let user = null;
    if (email) {
      user = await User.findOne({ email }).select('+password');
    } else if (mobile) {
      user = await User.findOne({ mobile }).select('+password');
    }

    if (!user) {
      return res.status(401).json(formatErrorResponse('Invalid credentials', 401));
    }

    // Check password using User model's comparePassword method
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      // Identical message to the unknown-account branch above: differing text
      // told an attacker exactly which emails are registered.
      return res.status(401).json(formatErrorResponse('Invalid credentials', 401));
    }

    // Enforce concurrent session limit of 2 devices (FIFO auto-logout)
    const activeSessions = await UserSession.find({ userId: user._id }).sort({ createdAt: 1 });
    if (activeSessions.length >= 2) {
      const sessionsToDeleteCount = activeSessions.length - 1;
      for (let i = 0; i < sessionsToDeleteCount; i++) {
        await UserSession.findByIdAndDelete(activeSessions[i]._id);
      }
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user._id, 'user', user.tokenVersion || 0);
    user.refreshTokenHash = hashRefreshToken(refreshToken);
    await user.save();

    // Set refresh token cookie
    setCookies(res, refreshToken, { refreshPath: '/api/auth', csrfPath: '/' });

    // Save session in database
    const cleanUA = parseUserAgent(req.headers['user-agent']);
    const clientIp = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
    const newSession = new UserSession({
      userId: user._id,
      token: accessToken,
      deviceLabel: cleanUA,
      ipAddress: clientIp
    });
    await newSession.save();

    // Send response
    res.status(200).json(formatAuthResponse(user, accessToken, 'user'));
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json(formatErrorResponse('Server error', 500));
  }
};

// Forgot password (OTP-based)
const forgotPassword = async (req, res) => {
  try {
    const { email, mobile } = req.body;
    if (!email && !mobile) {
      return res.status(400).json(formatErrorResponse('Please provide an email or mobile number'));
    }
    let user = null;
    if (email) {
      user = await User.findOne({ email });
    } else if (mobile) {
      user = await User.findOne({ mobile });
    }
    // Always answer the same way. Returning 404 for unknown accounts turned
    // this endpoint into a free membership oracle for any email or phone number.
    if (user) {
      const otp = generateOTP();
      user.otp = hashOtp(otp);
      user.otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
      user.otpAttempts = 0;
      user.otpVerified = false;
      await user.save();
      if (user.email) {
        await sendOtpEmail(user.email, otp, { name: user.name });
      }
      // TODO: Add SMS sending if mobile is present and SMS support is added
    }

    res.status(200).json({
      success: true,
      message: 'If an account exists for those details, an OTP has been sent to the registered email.'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json(formatErrorResponse('Server error', 500));
  }
};

/**
 * Shared OTP check. Returns the user on success, or an { error } describing why
 * it failed. Every failure burns an attempt, and the OTP is destroyed once the
 * attempt budget is exhausted so it cannot be ground down indefinitely.
 */
const consumeOtpAttempt = async (user, otp) => {
  if (!user || !user.otp || !user.otpExpires) {
    return { error: 'OTP not requested or expired' };
  }

  if (user.otpExpires < Date.now()) {
    user.otp = undefined;
    user.otpExpires = undefined;
    user.otpAttempts = 0;
    await user.save();
    return { error: 'OTP expired' };
  }

  if ((user.otpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
    user.otp = undefined;
    user.otpExpires = undefined;
    user.otpAttempts = 0;
    user.otpVerified = false;
    await user.save();
    return { error: 'Too many incorrect attempts. Please request a new OTP.' };
  }

  if (!timingSafeEquals(user.otp, hashOtp(otp))) {
    user.otpAttempts = (user.otpAttempts || 0) + 1;
    await user.save();
    return { error: 'Invalid OTP' };
  }

  return { user };
};

// Verify OTP
const verifyOtp = async (req, res) => {
  try {
    const { email, mobile, otp } = req.body;
    if (!otp || (!email && !mobile)) {
      return res.status(400).json({ success: false, message: 'Please provide OTP and email or mobile' });
    }
    const otpFields = '+otp +otpExpires +otpAttempts';
    let user = null;
    if (email) user = await User.findOne({ email }).select(otpFields);
    else if (mobile) user = await User.findOne({ mobile }).select(otpFields);

    const outcome = await consumeOtpAttempt(user, otp);
    if (outcome.error) {
      return res.status(400).json({ success: false, message: outcome.error });
    }

    user.otpVerified = true;
    await user.save();
    res.status(200).json({ success: true, message: 'OTP verified' });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Reset password with OTP
const resetPasswordWithOtp = async (req, res) => {
  try {
    const { email, mobile, otp, newPassword } = req.body;
    if (!otp || !newPassword || (!email && !mobile)) {
      return res.status(400).json({ success: false, message: 'Please provide OTP, new password, and email or mobile' });
    }

    // Enforce the same minimum the User schema requires, so a short password
    // returns a clear 400 instead of a schema ValidationError surfacing as 500.
    if (String(newPassword).length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long' });
    }

    const otpFields = '+otp +otpExpires +otpAttempts';
    let user = null;
    if (email) user = await User.findOne({ email }).select(otpFields);
    else if (mobile) user = await User.findOne({ mobile }).select(otpFields);

    const outcome = await consumeOtpAttempt(user, otp);
    if (outcome.error) {
      return res.status(400).json({ success: false, message: outcome.error });
    }

    user.password = newPassword;
    user.otp = undefined;
    user.otpExpires = undefined;
    user.otpAttempts = 0;
    user.otpVerified = false;
    user.refreshTokenHash = null;
    // The OTP went to this email, so its owner is the one resetting.
    if (email) user.isEmailVerified = true;
    // Invalidate every token minted before the reset. Without bumping
    // tokenVersion, an attacker who already held an access token kept full
    // access for up to 12 hours after the victim changed their password.
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    // Drop all device sessions so existing logins are forced to re-authenticate.
    await UserSession.deleteMany({ userId: user._id });

    // Security notice; never blocks or fails the reset.
    sendPasswordChangedEmail(user.email, { name: user.name, audience: 'student' }).catch(() => {});

    res.status(200).json({ success: true, message: 'Password reset successful' });
  } catch (error) {
    console.error('Reset password with OTP error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Logout
const logout = async (req, res) => {
  try {
    if (req.user?._id) {
      // Find the specific session token from header and remove it
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        await UserSession.findOneAndDelete({ userId: req.user._id, token });
      }
    }
    clearAuthCookies(res, { refreshPath: '/api/auth', csrfPath: '/' });
    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json(formatErrorResponse('Server error', 500));
  }
};

// Check auth status
const checkAuth = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Check auth error:', error);
    res.status(500).json(formatErrorResponse('Server error', 500));
  }
};

// Refresh token
const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.cookies;
    if (!refreshToken) {
      return res.status(401).json(formatErrorResponse('No refresh token provided'));
    }

    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json(formatErrorResponse('User not found'));
    }
    if ((user.tokenVersion || 0) !== decoded.tokenVersion) {
      return res.status(401).json(formatErrorResponse('Invalid refresh token'));
    }
    if (!user.refreshTokenHash || user.refreshTokenHash !== hashRefreshToken(refreshToken)) {
      return res.status(401).json(formatErrorResponse('Refresh token revoked'));
    }

    const { accessToken: newAccessToken, refreshToken: newRefreshToken } = generateTokens(user._id, 'user', user.tokenVersion || 0);
    user.refreshTokenHash = hashRefreshToken(newRefreshToken);
    await user.save();
    setCookies(res, newRefreshToken, { refreshPath: '/api/auth', csrfPath: '/' });

    res.status(200).json({
      success: true,
      accessToken: newAccessToken
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json(formatErrorResponse('Invalid refresh token'));
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json(formatErrorResponse('Refresh token expired'));
    }
    res.status(500).json(formatErrorResponse('Server error', 500));
  }
};

// Request OTP for password reset
const requestOtp = async (req, res) => {
  try {
    const { email, mobile } = req.body;
    if (!email && !mobile) {
      return res.status(400).json({ success: false, message: 'Please provide an email or mobile number' });
    }
    let user = null;
    if (email) user = await User.findOne({ email });
    else if (mobile) user = await User.findOne({ mobile });

    // Uniform response whether or not the account exists — see forgotPassword.
    if (user) {
      const otp = generateOTP();
      user.otp = hashOtp(otp);
      user.otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
      user.otpAttempts = 0;
      user.otpVerified = false;
      await user.save();

      if (user.email) await sendOtpEmail(user.email, otp, { name: user.name });
      // Mock: Simulate SMS sending for mobile (never in production)
      if (user.mobile && process.env.NODE_ENV !== 'production') {
        console.log(`[MOCK SMS] OTP for ${user.mobile}: ${otp}`);
        // In production, integrate with SMS provider here
      }
    }

    res.status(200).json({
      success: true,
      message: 'If an account exists for those details, an OTP has been sent to the registered email.'
    });
  } catch (error) {
    console.error('Request OTP error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Check if email or mobile exists in database
const exists = async (req, res) => {
  try {
    const { email, mobile } = req.body;
    if (!email && !mobile) {
      return res.status(400).json({ success: false, message: 'Please provide email or mobile number' });
    }

    let user = null;
    if (email) {
      user = await User.findOne({ email });
    } else if (mobile) {
      user = await User.findOne({ mobile });
    }

    res.status(200).json({
      success: true,
      exists: !!user
    });
  } catch (error) {
    console.error('Check exists error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Log out a specific session.
// Requires authentication AND ownership: this endpoint was previously public
// and deleted any session by id, so anyone could forcibly log out arbitrary
// users by walking the ObjectId space.
const kickSession = async (req, res) => {
  try {
    const { kickSessionId } = req.body;
    if (!kickSessionId || !mongoose.Types.ObjectId.isValid(String(kickSessionId))) {
      return res.status(400).json({ success: false, message: 'Please provide a valid session ID to kick' });
    }

    const deleted = await UserSession.findOneAndDelete({
      _id: kickSessionId,
      userId: req.user._id
    });

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    res.status(200).json({ success: true, message: 'Session terminated successfully' });
  } catch (error) {
    console.error('Kick session error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * Change the signed-in user's password.
 *
 * The dashboard has always had a "Change Password" form, but no route existed
 * to receive it — the request went to a hardcoded http://localhost:5000 with a
 * token read from the wrong localStorage key, so the feature could never work
 * in any environment.
 */
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required'
      });
    }

    if (String(newPassword).length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters long'
      });
    }

    if (String(newPassword) === String(currentPassword)) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from the current password'
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword; // hashed by the pre-save hook
    user.refreshTokenHash = null;
    // Invalidate every previously issued token, and drop other devices, so a
    // password change actually evicts an attacker who already had a session.
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();
    sendPasswordChangedEmail(user.email, { name: user.name, audience: 'student' }).catch(() => {});

    const currentToken = (req.headers.authorization || '').startsWith('Bearer ')
      ? req.headers.authorization.slice('Bearer '.length).trim()
      : null;
    await UserSession.deleteMany({ userId: user._id });

    // Issue a fresh session for the device that made the change, so the user is
    // not logged out of the tab they are looking at.
    const { accessToken, refreshToken } = generateTokens(user._id, 'user', user.tokenVersion);
    user.refreshTokenHash = hashRefreshToken(refreshToken);
    await user.save();
    setCookies(res, refreshToken, { refreshPath: '/api/auth', csrfPath: '/' });

    await UserSession.create({
      userId: user._id,
      token: accessToken,
      deviceLabel: parseUserAgent(req.headers['user-agent']),
      ipAddress: req.ip || ''
    });

    res.status(200).json({
      success: true,
      message: 'Password changed successfully. Other devices have been signed out.',
      accessToken,
      // Present so a client can tell whether its old token was the one replaced.
      replacedToken: Boolean(currentToken)
    });
  } catch (error) {
    console.error('Change password error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: 'New password does not meet the requirements' });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Lists the caller's own active sessions so the UI can offer "log out this
// device" without needing to guess session ids.
const listSessions = async (req, res) => {
  try {
    const sessions = await UserSession.find({ userId: req.user._id })
      .select('_id deviceLabel ipAddress createdAt')
      .sort({ createdAt: -1 })
      .lean();
    res.status(200).json({ success: true, sessions });
  } catch (error) {
    console.error('List sessions error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Secure Google Login (Verify Google JWT with Google API)
const googleLogin = async (req, res) => {
  try {
    const { token, kickSessionId } = req.body;
    if (!token) {
      return res.status(400).json({ success: false, message: 'Google token is required' });
    }

    // The client id must be configured; there is deliberately no source-code
    // fallback, because a wrong audience check accepts tokens minted for any
    // other Google application and turns Sign-in-with-Google into an
    // impersonation primitive.
    const googleClientId = process.env.GOOGLE_CLIENT_ID;
    if (!googleClientId) {
      console.error('GOOGLE_CLIENT_ID is not configured; refusing Google sign-in.');
      return res.status(503).json({ success: false, message: 'Google Sign-In is not configured' });
    }

    // Verify token with Google's API. encodeURIComponent stops a crafted token
    // from injecting extra query parameters into the request.
    let googleResponse;
    try {
      googleResponse = await axios.get(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(token)}`,
        { timeout: 8000 }
      );
    } catch (err) {
      console.error('Google token verification failed:', err.response?.data || err.message);
      return res.status(401).json({ success: false, message: 'Invalid Google token' });
    }

    const { email, name, aud, email_verified: emailVerified, exp } = googleResponse.data;

    if (aud !== googleClientId) {
      return res.status(401).json({ success: false, message: 'Google Client ID mismatch' });
    }

    // tokeninfo returns these as strings.
    if (String(emailVerified) !== 'true') {
      return res.status(401).json({ success: false, message: 'Google account email is not verified' });
    }

    if (exp && Number(exp) * 1000 < Date.now()) {
      return res.status(401).json({ success: false, message: 'Google token has expired' });
    }

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email not returned by Google' });
    }

    // Format clean human display name
    const formatCleanName = (rawName, emailAddr) => {
      if (rawName && !rawName.includes('@') && !/^\d+$/.test(rawName)) {
        const cleaned = rawName.replace(/\d+/g, '').trim();
        if (cleaned.length >= 2) {
          return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
        }
      }
      if (emailAddr) {
        const usernamePart = emailAddr.split('@')[0];
        const cleanedUsername = usernamePart.replace(/\d+/g, '').replace(/[._-]/g, ' ').trim();
        if (cleanedUsername.length >= 2) {
          return cleanedUsername.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
        }
      }
      return 'TypingHub User';
    };

    let createdNewUser = false;
    let user = await User.findOne({ email });

    if (!user) {
      // Auto-create user for Google Auth.
      // crypto, not Math.random: this placeholder password is a real
      // credential on the account until the user sets one of their own, and a
      // Math.random string is predictable from other outputs of the same PRNG.
      const randomPassword = `${crypto.randomBytes(24).toString('base64url')}G!`;
      const displayName = formatCleanName(name, email);
      user = new User({
        name: displayName,
        email,
        password: randomPassword,
        mobile: '',
        isEmailVerified: true,
        registrationDate: new Date()
      });
      await user.save();
      createdNewUser = true;
    } else {
      // Anyone could register a password account with someone else's email,
      // and Google sign-in by the real owner then opened that same account
      // while the squatter kept the password. When a password account was
      // never verified, Google proves the owner: replace the password and end
      // every session the squatter holds.
      if (user.isEmailVerified === false) {
        user.password = `${crypto.randomBytes(24).toString('base64url')}G!`;
        user.refreshTokenHash = null;
        user.tokenVersion = (user.tokenVersion || 0) + 1;
        await UserSession.deleteMany({ userId: user._id });
      }
      user.isEmailVerified = true;
      user.lastLogin = new Date();
      await user.save();
    }

    try {
      const courseAffiliate = require('../courseAffiliate/service');
      // Google has verified this email above, so a waiting partner profile can be linked.
      await courseAffiliate.linkAffiliateAccount(user, { emailVerified: true });
      if (createdNewUser) await courseAffiliate.attachReferralRegistration(user, req);
    } catch (affiliateErr) {
      console.error('course affiliate registration hook:', affiliateErr.message);
    }

    if (createdNewUser) {
      transactionalEmails.dispatch(() => transactionalEmails.sendWelcomeEmail(user, { method: 'google' }));
    }

    // Enforce concurrent session limit of 2 devices (FIFO auto-logout)
    const activeSessions = await UserSession.find({ userId: user._id }).sort({ createdAt: 1 });
    if (activeSessions.length >= 2) {
      const sessionsToDeleteCount = activeSessions.length - 1;
      for (let i = 0; i < sessionsToDeleteCount; i++) {
        await UserSession.findByIdAndDelete(activeSessions[i]._id);
      }
    }

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user._id, 'user', user.tokenVersion || 0);
    user.refreshTokenHash = hashRefreshToken(refreshToken);
    await user.save();

    // Set refresh token cookie
    setCookies(res, refreshToken, { refreshPath: '/api/auth', csrfPath: '/' });

    // Save session in database
    const cleanUA = parseUserAgent(req.headers['user-agent']);
    const clientIp = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
    const newSession = new UserSession({
      userId: user._id,
      token: accessToken,
      deviceLabel: cleanUA,
      ipAddress: clientIp
    });
    await newSession.save();

    res.status(200).json(formatAuthResponse(user, accessToken, 'user'));
  } catch (error) {
    console.error('Google Sign-In error:', error);
    res.status(500).json({ success: false, message: 'Google Sign-In failed' });
  }
};

module.exports = {
  register,
  login,
  forgotPassword,
  resetPasswordWithOtp,
  verifyOtp,
  logout,
  checkAuth,
  refreshToken,
  requestOtp,
  exists,
  kickSession,
  listSessions,
  changePassword,
  googleLogin
}; 