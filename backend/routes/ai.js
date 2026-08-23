const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { generateText } = require('../controllers/aiController');

// Every call here costs an upstream LLM request against TypingHub's OpenRouter
// account, and /create-test is a public page — so this needs a much tighter
// budget than the general API limiter.
const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: Number(process.env.AI_RATE_LIMIT || 20),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'You have reached the hourly limit for AI passage generation. Please try again later.'
  }
});

// AI Text Generation Route
router.post('/generate-text', aiLimiter, generateText);

module.exports = router;
