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
  sendOtpEmail
} = require('../utils/authUtils');
const jwt = require('jsonwebtoken');
const axios = require('axios');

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

    // Validate password strength
    if (password.length < 6) {
      return res.status(400).json(formatErrorResponse('Password must be at least 6 characters long'));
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

    // Check for user by email or mobile
    let user = null;
    if (email) {
      user = await User.findOne({ email });
    } else if (mobile) {
      user = await User.findOne({ mobile });
    }

    if (!user) {
      return res.status(401).json(formatErrorResponse('Invalid credentials', 401));
    }

    // Check password using User model's comparePassword method
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json(formatErrorResponse('Incorrect password. (Registered via Google? Use "Forgot password" to set a password for direct login.)', 401));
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
    if (!user) {
      return res.status(404).json(formatErrorResponse('User not found'));
    }
    const otp = generateOTP();
    user.otp = otp;
    user.otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
    user.otpVerified = false;
    await user.save();
    // Send OTP via email (or SMS if implemented)
    if (user.email) {
      await sendOtpEmail(user.email, otp);
    }
    // TODO: Add SMS sending if mobile is present and SMS support is added
    res.status(200).json({
      success: true,
      message: 'OTP sent to your email. (Mobile SMS not implemented yet)'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json(formatErrorResponse('Server error', 500));
  }
};

// Verify OTP
const verifyOtp = async (req, res) => {
  try {
    const { email, mobile, otp } = req.body;
    if (!otp || (!email && !mobile)) {
      return res.status(400).json({ success: false, message: 'Please provide OTP and email or mobile' });
    }
    let user = null;
    if (email) user = await User.findOne({ email });
    else if (mobile) user = await User.findOne({ mobile });
    if (!user || !user.otp || !user.otpExpires) {
      return res.status(400).json({ success: false, message: 'OTP not requested or expired' });
    }
    if (user.otp !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }
    if (user.otpExpires < Date.now()) {
      return res.status(400).json({ success: false, message: 'OTP expired' });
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
    let user = null;
    if (email) user = await User.findOne({ email });
    else if (mobile) user = await User.findOne({ mobile });
    if (!user || !user.otp || !user.otpExpires) {
      return res.status(400).json({ success: false, message: 'OTP not requested or expired' });
    }
    if (user.otp !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }
    if (user.otpExpires < Date.now()) {
      return res.status(400).json({ success: false, message: 'OTP expired' });
    }
    user.password = newPassword;
    user.otp = undefined;
    user.otpExpires = undefined;
    user.otpVerified = false;
    user.refreshTokenHash = null;
    await user.save();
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
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    const otp = generateOTP();
    user.otp = otp;
    user.otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
    user.otpVerified = false;
    await user.save();
    // Send OTP (email only for now)
    if (user.email) await sendOtpEmail(user.email, otp);
    // Mock: Simulate SMS sending for mobile
    if (user.mobile && process.env.NODE_ENV !== 'production') {
      console.log(`[MOCK SMS] OTP for ${user.mobile}: ${otp}`);
      // In production, integrate with SMS provider here
    }
    res.status(200).json({ success: true, message: 'OTP sent to your email' });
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

// Log out a specific session
const kickSession = async (req, res) => {
  try {
    const { kickSessionId } = req.body;
    if (!kickSessionId) {
      return res.status(400).json({ success: false, message: 'Please provide session ID to kick' });
    }
    await UserSession.findByIdAndDelete(kickSessionId);
    res.status(200).json({ success: true, message: 'Session terminated successfully' });
  } catch (error) {
    console.error('Kick session error:', error);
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

    // Verify token with Google's API
    let googleResponse;
    try {
      googleResponse = await axios.get(`https://oauth2.googleapis.com/tokeninfo?id_token=${token}`);
    } catch (err) {
      console.error('Google token verification failed:', err.response?.data || err.message);
      return res.status(401).json({ success: false, message: 'Invalid Google token' });
    }

    const { email, name, aud } = googleResponse.data;

    // Verify client ID (audience) matches config
    const googleClientId = process.env.GOOGLE_CLIENT_ID || '393005060441-3853o2gk2f1es03g1mjd0a1prej1inu4.apps.googleusercontent.com';
    if (aud !== googleClientId) {
      return res.status(401).json({ success: false, message: 'Google Client ID mismatch' });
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

    let user = await User.findOne({ email });

    if (!user) {
      // Auto-create user for Google Auth
      const randomPassword = Math.random().toString(36).slice(-10) + 'G!';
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
    } else {
      user.lastLogin = new Date();
      await user.save();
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
  googleLogin
}; 