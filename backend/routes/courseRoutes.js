const express = require('express');
const rateLimit = require('express-rate-limit');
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

// Learner progress (Complete Typing Course). PUT merges the browser's copy
// into the stored one and returns the result; completed levels never go back.
const courseProgress = require('../utils/courseProgress');
const courseLevelAttempts = require('../utils/courseLevelAttempts');
const { verifyCourseAccess } = require('../middleware/courseAccessMiddleware');
const sendResult = (res) => (result) => res.status(result.status).json(result.body);
const levelAttemptLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many Level 30 attempts. Please try again later.' }
});

router.get('/progress/:courseId', authMiddleware.verifyUser, (req, res, next) => {
  res.set('Cache-Control', 'private, no-store');
  courseProgress.getProgress({ userId: req.user._id, courseId: req.params.courseId }).then(sendResult(res)).catch(next);
});
router.put('/progress/:courseId', authMiddleware.verifyUser, (req, res, next) => {
  res.set('Cache-Control', 'private, no-store');
  courseProgress.saveProgress({ userId: req.user._id, courseId: req.params.courseId, body: req.body }).then(sendResult(res)).catch(next);
});

// Level 30 final assessment, timed and scored here; the course certificate is
// issued only from a passed attempt (see utils/courseLevelAttempts.js).
router.post('/:courseId/level-30/attempts', levelAttemptLimiter, authMiddleware.verifyUser, verifyCourseAccess('courseId'), (req, res, next) => {
  if (req.purchaseInfo.courseSlug !== courseLevelAttempts.COURSE_ID) {
    return res.status(404).json({ success: false, message: 'This course has no Level 30 assessment.' });
  }
  return courseLevelAttempts.startAttempt({ userId: req.user._id }).then(sendResult(res)).catch(next);
});
router.post('/:courseId/level-30/attempts/:attemptId/finish', levelAttemptLimiter, authMiddleware.verifyUser, (req, res, next) => {
  const { typedText, timeTaken, backspaces, idleTime } = req.body || {};
  courseLevelAttempts.finishAttempt({ userId: req.user._id, attemptId: req.params.attemptId, typedText, timeTaken, backspaces, idleTime })
    .then(sendResult(res)).catch(next);
});

// AI coach (beta) and AI drill text for Complete Typing Course buyers. The
// body is numbers/enums (coach) or a character set (drill) only; each account
// has a daily quota of model calls and the answers fall back to a template /
// { text: null }. See utils/courseCoach.js.
const courseCoach = require('../utils/courseCoach');
const coachIpLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many coach requests. Please try again later.' }
});
const onlyCompleteCourse = (req, res, next) => {
  if (req.purchaseInfo.courseSlug !== courseCoach.COURSE_ID) {
    return res.status(404).json({ success: false, message: 'This course has no AI coach.' });
  }
  res.set('Cache-Control', 'private, no-store');
  return next();
};
router.post('/:courseId/coach', coachIpLimiter, authMiddleware.verifyUser, verifyCourseAccess('courseId'), onlyCompleteCourse, (req, res, next) => {
  courseCoach.coachTip({ userId: req.user._id, body: req.body }).then(sendResult(res)).catch(next);
});
router.post('/:courseId/drill-text', coachIpLimiter, authMiddleware.verifyUser, verifyCourseAccess('courseId'), onlyCompleteCourse, (req, res, next) => {
  courseCoach.drillText({ userId: req.user._id, body: req.body }).then(sendResult(res)).catch(next);
});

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
