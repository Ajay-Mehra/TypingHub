const express = require('express');
const router = express.Router();
const heroSlideController = require('../controllers/heroSlideController');
const authMiddleware = require('../middleware/authMiddleware');

// Public routes (must come before parameterized routes)
// GET active hero slides only (for homepage ticker)
router.get('/active', heroSlideController.getActiveHeroSlides);

// Admin routes (protected)
// GET all hero slides (admin only)
router.get('/', authMiddleware.requireAuth, authMiddleware.requireAdmin, heroSlideController.getAllHeroSlides);

// POST create hero slide (admin only)
router.post('/', authMiddleware.requireAuth, authMiddleware.requireAdmin, heroSlideController.createHeroSlide);

// PUT update hero slide (admin only)
router.put('/:id', authMiddleware.requireAuth, authMiddleware.requireAdmin, heroSlideController.updateHeroSlide);

// DELETE hero slide (admin only)
router.delete('/:id', authMiddleware.requireAuth, authMiddleware.requireAdmin, heroSlideController.deleteHeroSlide);

// GET single hero slide by ID (admin only) - must come last
router.get('/:id', authMiddleware.requireAuth, authMiddleware.requireAdmin, heroSlideController.getHeroSlideById);

module.exports = router;
