const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');
const Course = require('../models/Course');
const { verifyAdmin } = require('./authMiddleware');
const { resolveEntitlement } = require('./courseAccessMiddleware');
const { coursePassageCourseId } = require('../controllers/passageController');

const ADMIN_ROLES = ['super_admin', 'sub_admin'];

const deny = (res, status, code, message) => res.status(status).json({ success: false, code, message });

/**
 * Free test categories pass straight through. A course category needs either
 * an approved admin (passage management browses them) or a signed-in user
 * with a live entitlement to that course or to the All Courses Access Pass.
 *
 * A 401 makes the frontend's fetch wrapper refresh the session and retry with
 * a bearer token, so buyers whose request went out without one still load.
 */
const gateCoursePassages = async (req, res, next) => {
  const courseId = coursePassageCourseId(req.params.testType);
  if (!courseId) return next();

  // Paid content must never be stored by a shared cache.
  res.set('Cache-Control', 'private, no-store');

  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) return deny(res, 401, 'AUTH_REQUIRED', 'Sign in to open your course passages.');

  let decoded;
  try {
    decoded = jwt.verify(token, config.ACCESS_TOKEN_SECRET);
  } catch {
    return deny(res, 401, 'AUTH_REQUIRED', 'Sign in to open your course passages.');
  }

  if (ADMIN_ROLES.includes(decoded.role)) return verifyAdmin(req, res, next);

  try {
    const user = await User.findById(decoded.id || decoded.userId)
      .select('purchasedCourses courseEntitlements role isDefaultAdmin tokenVersion');
    if (!user || (user.tokenVersion || 0) !== (decoded.tokenVersion || 0)) {
      return deny(res, 401, 'AUTH_REQUIRED', 'Sign in to open your course passages.');
    }

    const course = courseId === 'unknown-course' ? null : await Course.findOne({ courseId });
    if (!course) return deny(res, 403, 'NOT_PURCHASED', 'These passages belong to a paid course.');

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
    return next();
  } catch (error) {
    console.error('Course passage gate error:', error.message);
    return res.status(500).json({ success: false, message: 'Could not check course access' });
  }
};

module.exports = { gateCoursePassages };
