const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { generateText } = require('../controllers/aiController');

// Rate limiter: 60 requests per hour per IP (ample for genuine users, blocks scrapers)
const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: Number(process.env.AI_RATE_LIMIT || 60),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'You have reached the practice limit for AI passage generation (60/hour). Please try again in a little while.'
  }
});

// AI Text Generation Routes
router.post('/generate-text', aiLimiter, generateText);
router.post('/generate-passage', aiLimiter, generateText);

module.exports = router;
