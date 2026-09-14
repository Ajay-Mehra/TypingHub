const express = require('express');
const router = express.Router();
const heroSlideController = require('../controllers/heroSlideController');
const authMiddleware = require('../middleware/authMiddleware');
const { DEPARTMENTS } = require('../constants/adminDepartments');

const adsDept = DEPARTMENTS.ADS_NEWS;

// Public routes (must come before parameterized routes)
// GET active hero slides only (for homepage ticker)
router.get('/active', heroSlideController.getActiveHeroSlides);

// Admin routes (protected)
// GET all hero slides (admin only)
router.get('/', authMiddleware.requireDepartment(adsDept), heroSlideController.getAllHeroSlides);

// POST create hero slide (admin only)
router.post('/', authMiddleware.requireDepartment(adsDept), heroSlideController.createHeroSlide);

// PUT update hero slide (admin only)
router.put('/:id', authMiddleware.requireDepartment(adsDept), heroSlideController.updateHeroSlide);

// DELETE hero slide (admin only)
router.delete('/:id', authMiddleware.verifySuperAdmin, heroSlideController.deleteHeroSlide);

// GET single hero slide by ID (admin only) - must come last
router.get('/:id', authMiddleware.requireDepartment(adsDept), heroSlideController.getHeroSlideById);

module.exports = router;
