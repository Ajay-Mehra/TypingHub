const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const UserSession = require('../models/UserSession');
const userAuthMiddleware = require('../middleware/auth');
const userController = require('../controllers/userController');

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

const {
  createBruteForceProtection,
  identifierFromBodyEmailOrMobile,
} = require('../middleware/authBruteForce');

const legacyUserLoginProtection = createBruteForceProtection({
  name: 'user-auth-legacy',
  identifierFromReq: identifierFromBodyEmailOrMobile,
  windowMs: 15 * 60 * 1000,
  maxFailures: 7,
  lockMs: 10 * 60 * 1000,
  shouldCountFailure: (res) => res.statusCode === 401 || res.statusCode === 403,
});

// Register new user
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, mobile } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create new user
    const user = new User({
      name,
      email,
      password,
      mobile
    });

    await user.save();

    // Generate tokens
    const accessToken = jwt.sign(
      { userId: user._id },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: '1h' }
    );

    const refreshToken = jwt.sign(
      { userId: user._id },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Error registering user' });
  }
});

// Login user
router.post('/login', legacyUserLoginProtection.limiter, legacyUserLoginProtection.shield, async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ 
        message: 'Invalid password. If you registered via Google, click "Forgot password?" below to set your manual password.' 
      });
    }

    // Update last login
    user.lastLogin = Date.now();
    await user.save();

    // Generate tokens
    const accessToken = jwt.sign(
      { userId: user._id },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: '1h' }
    );

    const refreshToken = jwt.sign(
      { userId: user._id },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Error logging in' });
  }
});

// Google Sign-In / Registration
router.post('/google-login', async (req, res) => {
  try {
    const { email, name, googleId, picture, kickSessionId } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Google email is required' });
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
      // Auto-create user for Google Auth with clean name
      const randomPassword = Math.random().toString(36).slice(-10) + 'G!';
      const displayName = formatCleanName(name, email);
      user = new User({
        name: displayName,
        email,
        password: randomPassword,
        mobile: '',
        isEmailVerified: true
      });
      await user.save();
    } else {
      // If user exists but name was raw email username, clean it up
      if (user.name && user.name.includes('2019')) {
        user.name = formatCleanName(name, email);
      }
      user.lastLogin = Date.now();
      await user.save();
    }

    // Enforce concurrent session limit of 2 devices (Option 2)
    const activeSessions = await UserSession.find({ userId: user._id });
    if (activeSessions.length >= 2) {
      if (kickSessionId) {
        // Delete the selected session
        await UserSession.findByIdAndDelete(kickSessionId);
      } else {
        // Return 200 with DEVICE_LIMIT_REACHED and device details to prompt user
        return res.status(200).json({
          success: false,
          code: 'DEVICE_LIMIT_REACHED',
          message: 'Aap pehle se 2 devices me login hain. Kise logout karna chahte hain?',
          devices: activeSessions.map(s => ({
            id: s._id,
            label: s.deviceLabel,
            ip: s.ipAddress,
            createdAt: s.createdAt
          }))
        });
      }
    }

    // Generate tokens
    const accessToken = jwt.sign(
      { userId: user._id },
      process.env.ACCESS_TOKEN_SECRET || 'secret',
      { expiresIn: '30d' }
    );

    const refreshToken = jwt.sign(
      { userId: user._id },
      process.env.REFRESH_TOKEN_SECRET || 'refresh_secret',
      { expiresIn: '30d' }
    );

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

    res.status(200).json({
      success: true,
      message: 'Google Sign-In successful',
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile || '',
        role: user.role || 'user'
      }
    });
  } catch (error) {
    console.error('Google Sign-In error:', error);
    res.status(500).json({ message: error.message || 'Google Sign-In failed' });
  }
});

// Get user dashboard data
router.get('/dashboard', userAuthMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .lean();

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar
      },
      stats: user.stats,
      achievements: user.achievements
    });
  } catch (error) {
    console.error('Dashboard data error:', error);
    res.status(500).json({ message: 'Error fetching dashboard data' });
  }
});

// Update user profile
router.put('/profile', userAuthMiddleware, async (req, res) => {
  try {
    const { name, mobile } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name;
    if (mobile) user.mobile = mobile;

    await user.save();

    res.json({
      message: 'Profile updated successfully',
      user: {
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ message: 'Error updating profile' });
  }
});

// Update user stats
router.put('/stats', userAuthMiddleware, async (req, res) => {
  try {
    const { typingAccuracy, mockTestsTaken } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (typingAccuracy) {
      user.stats.typingAccuracy = typingAccuracy;
    }
    if (mockTestsTaken) {
      user.stats.mockTestsTaken = mockTestsTaken;
    }

    await user.save();

    res.json({
      message: 'Stats updated successfully',
      stats: user.stats
    });
  } catch (error) {
    console.error('Stats update error:', error);
    res.status(500).json({ message: 'Error updating stats' });
  }
});

router.post('/:userId/purchase', userAuthMiddleware, userController.purchaseCourse);
router.get('/:userId/purchased-courses', userAuthMiddleware, userController.getPurchasedCourses);

module.exports = router; 