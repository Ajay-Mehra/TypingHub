const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const UserSession = require('../models/UserSession');
const userAuthMiddleware = require('../middleware/auth');
const userController = require('../controllers/userController');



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

// Saved practice results from the report sheet (summary figures only; see
// utils/typingResults.js). Throttled per account on top of the API budget.
const rateLimit = require('express-rate-limit');
const TypingResult = require('../models/TypingResult');
const { createTypingResultHandlers } = require('../utils/typingResults');
const typingResults = createTypingResultHandlers({ TypingResult, User });
const typingResultLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: Number(process.env.TYPING_RESULT_SAVE_LIMIT || 60),
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `user:${req.user._id}`,
  message: { success: false, message: 'Too many saved results. Please try again later.' }
});
router.post('/typing-results', userAuthMiddleware, typingResultLimiter, typingResults.saveResult);
router.get('/typing-results', userAuthMiddleware, typingResults.listResults);

router.post('/:userId/purchase', userAuthMiddleware, userController.purchaseCourse);
router.get('/:userId/purchased-courses', userAuthMiddleware, userController.getPurchasedCourses);

module.exports = router; 