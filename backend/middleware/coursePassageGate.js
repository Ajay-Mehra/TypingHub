const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');
const Course = require('../models/Course');
const { verifyAdmin } = require('./authMiddleware');
const { ALL_ACCESS_COURSE_ID, evaluateEntitlement, resolveEntitlement } = require('./courseAccessMiddleware');
const { coursePassageCourseId, sanitizeInput } = require('../controllers/passageController');

const ADMIN_ROLES = ['super_admin', 'sub_admin'];

const deny = (res, status, code, message) => res.status(status).json({ success: false, code, message });

/**
 * Free test categories pass straight through. A course category needs either
 * an approved admin (passage management browses them) or a signed-in user
 * with a live entitlement to that course or to the All Courses Access Pass.
 *
 * A 401 makes the frontend's fetch wrapper refresh the session and retry with
 * a bearer token, so buyers whose request went out without one still load.
 *
 * The check reads the category the controller will query: sanitizeInput()
 * deletes 'javascript:', 'on<word>=' and script blocks, so 'ssc-cgl-couonx=rse'
 * looked free here and became 'ssc-cgl-course' there. A category the clean-up
 * rewrites (beyond spacing) is not a real one and is refused.
 */
const gateCoursePassages = async (req, res, next) => {
  const raw = typeof req.params.testType === 'string' ? req.params.testType : '';
  const testType = sanitizeInput(raw);
  if (testType !== raw.replace(/\s+/g, ' ').trim()) {
    return deny(res, 400, 'INVALID_CATEGORY', 'Unknown test category.');
  }
  const courseId = coursePassageCourseId(testType);
  if (!courseId) return next();

  // Paid content must never be stored by a shared cache.
  res.set('Cache-Control', 'private, no-store');
  // The controller serves paid passages only for the course recorded here.
  const allow = () => {
    req.coursePassageAccess = courseId;
    return next();
  };

  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) return deny(res, 401, 'AUTH_REQUIRED', 'Sign in to open your course passages.');

  let decoded;
  try {
    decoded = jwt.verify(token, config.ACCESS_TOKEN_SECRET);
  } catch {
    return deny(res, 401, 'AUTH_REQUIRED', 'Sign in to open your course passages.');
  }

  if (ADMIN_ROLES.includes(decoded.role)) return verifyAdmin(req, res, allow);

  try {
    const user = await User.findById(decoded.id || decoded.userId)
      .select('purchasedCourses courseEntitlements role isDefaultAdmin tokenVersion');
    if (!user || (user.tokenVersion || 0) !== (decoded.tokenVersion || 0)) {
      return deny(res, 401, 'AUTH_REQUIRED', 'Sign in to open your course passages.');
    }

    const course = courseId === 'unknown-course' ? null : await Course.findOne({ courseId });
    if (!course) {
      // The course row is missing (not yet in the catalog, or removed). A
      // live All Courses Access pass still opens every course category.
      const pass = await Course.findOne({ courseId: ALL_ACCESS_COURSE_ID }).select('_id').lean();
      const viaPass = pass ? evaluateEntitlement(user, pass, null) : null;
      if (viaPass && viaPass.hasAccess) {
        req.user = user;
        return allow();
      }
      if (viaPass && viaPass.expired) {
        return deny(res, 403, 'ACCESS_EXPIRED', 'Your access to this course has expired. Please renew to continue.');
      }
      return deny(res, 403, 'NOT_PURCHASED', 'These passages belong to a paid course.');
    }

    const entitlement = await resolveEntitlement(user, course);
    if (!entitlement.hasAccess) {
      return deny(
        res,
        403,
        entitlement.expired ? 'ACCESS_EXPIRED' : 'NOT_PURCHASED',
        entitlement.expired
          ? 'Your access to this course has expired. Please renew to continue.'
          : 'Buy this course to open its passages.'
      );
    }
    req.user = user;
    return allow();
  } catch (error) {
    console.error('Course passage gate error:', error.message);
    return res.status(500).json({ success: false, message: 'Could not check course access' });
  }
};

module.exports = { gateCoursePassages };
