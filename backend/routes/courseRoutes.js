const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const coursePurchaseAdminController = require('../controllers/coursePurchaseAdminController');
const authMiddleware = require('../middleware/authMiddleware');
const { DEPARTMENTS } = require('../constants/adminDepartments');

const coursesDept = DEPARTMENTS.COURSES_COUPONS;

// Public routes
// GET all active courses
router.get('/', courseController.getAllCourses);

// GET all active coupons
router.get('/coupons/active', courseController.getActiveCoupons);

// POST validate coupon code.
// This is a SHOPPER action, so it must be gated on verifyUser. It was gated on
// requireAuth, which is an alias for verifyAdmin — meaning a normal customer
// could never apply a coupon, only an administrator could.
router.post('/coupons/validate', authMiddleware.verifyUser, courseController.validateCoupon);

// POST start a course payment. Amount is derived server-side from the course
// price and a server-validated coupon.
router.post('/create-order', authMiddleware.verifyUser, courseController.createCourseOrder);

// Admin-only routes (protected).
// requireAuth and requireAdmin are both aliases of verifyAdmin, so chaining
// them ran the same check twice. verifyAdmin is stated once, explicitly.
router.get('/admin/all', authMiddleware.requireDepartment(coursesDept), courseController.getAdminCourses);

// Purchaser desk — registered before '/:id' so 'admin' is never captured.
router.get('/admin/purchases', authMiddleware.requireDepartment(coursesDept), coursePurchaseAdminController.listCoursePurchases);
router.post('/admin/grant', authMiddleware.requireDepartment(coursesDept), coursePurchaseAdminController.grantCourseAccess);

// POST create course
router.post('/', authMiddleware.requireDepartment(coursesDept), courseController.createCourse);

// GET all coupons — registered before '/:id' so 'coupons' is never captured
// as a course id.
router.get('/coupons', authMiddleware.requireDepartment(coursesDept), courseController.getAllCoupons);

// POST create coupon
router.post('/coupons', authMiddleware.requireDepartment(coursesDept), courseController.createCoupon);

// DELETE coupon
router.delete('/coupons/:id', authMiddleware.verifySuperAdmin, courseController.deleteCoupon);

// PUT update course
router.put('/:id', authMiddleware.requireDepartment(coursesDept), courseController.updateCourse);

// DELETE course
router.delete('/:id', authMiddleware.verifySuperAdmin, courseController.deleteCourse);

module.exports = router;
