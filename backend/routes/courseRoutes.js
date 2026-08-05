const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const authMiddleware = require('../middleware/authMiddleware');

// Public routes
// GET all active courses
router.get('/', courseController.getAllCourses);

// GET all active coupons
router.get('/coupons/active', courseController.getActiveCoupons);

// POST validate coupon code
router.post('/coupons/validate', authMiddleware.requireAuth, courseController.validateCoupon);

// Admin-only routes (protected)
// GET all courses (including inactive)
router.get('/admin/all', authMiddleware.requireAuth, authMiddleware.requireAdmin, courseController.getAdminCourses);

// POST create course
router.post('/', authMiddleware.requireAuth, authMiddleware.requireAdmin, courseController.createCourse);

// PUT update course
router.put('/:id', authMiddleware.requireAuth, authMiddleware.requireAdmin, courseController.updateCourse);

// DELETE course
router.delete('/:id', authMiddleware.requireAuth, authMiddleware.requireAdmin, courseController.deleteCourse);

// GET all coupons
router.get('/coupons', authMiddleware.requireAuth, authMiddleware.requireAdmin, courseController.getAllCoupons);

// POST create coupon
router.post('/coupons', authMiddleware.requireAuth, authMiddleware.requireAdmin, courseController.createCoupon);

// DELETE coupon
router.delete('/coupons/:id', authMiddleware.requireAuth, authMiddleware.requireAdmin, courseController.deleteCoupon);

module.exports = router;
