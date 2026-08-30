const mongoose = require('mongoose');
const Course = require('../models/Course');
const User = require('../models/User');

/**
 * Resolves a course from either its ObjectId or its human `courseId` slug
 * (e.g. 'ssc-cgl'), matching how the rest of the API accepts both.
 */
const resolveCourse = async (rawCourseId) => {
  if (!rawCourseId) return null;
  const value = String(rawCourseId);
  if (mongoose.Types.ObjectId.isValid(value)) {
    const byId = await Course.findById(value);
    if (byId) return byId;
  }
  return Course.findOne({ courseId: value });
};

/**
 * Decides whether a user currently holds a valid entitlement to a course.
 *
 * Two sources are consulted:
 *  - `courseEntitlements`, which records an expiry derived from the course's
 *    validityMonths at purchase time.
 *  - `purchasedCourses`, the legacy id-only array. Entries there predate expiry
 *    tracking, so they are treated as non-expiring rather than retroactively
 *    revoking access somebody paid for.
 */
const resolveEntitlement = (user, course) => {
  if (user && (user.role === 'super_admin' || user.isDefaultAdmin)) {
    return { hasAccess: true, expired: false, expiresAt: null };
  }

  const courseKey = String(course._id);

  const entitlement = (user.courseEntitlements || [])
    .find((e) => e && e.course && String(e.course) === courseKey);

  if (entitlement) {
    const expired = entitlement.expiresAt && new Date(entitlement.expiresAt).getTime() < Date.now();
    return {
      hasAccess: !expired,
      expired: Boolean(expired),
      expiresAt: entitlement.expiresAt || null
    };
  }

  const legacy = (user.purchasedCourses || [])
    .some((id) => id && String(id) === courseKey);

  return { hasAccess: legacy, expired: false, expiresAt: null };
};

/**
 * Hard gate. Rejects the request unless the authenticated user holds a live
 * entitlement to the course.
 *
 * This middleware previously had its purchase check deleted and unconditionally
 * set `hasAccess: true` for every authenticated user, so mounting it on a route
 * provided no protection whatsoever.
 */
const verifyCourseAccess = (courseIdParam = 'courseId') => {
  return async (req, res, next) => {
    try {
      const courseId = req.params[courseIdParam] || req.query[courseIdParam] || req.body[courseIdParam];

      if (!courseId) {
        return res.status(400).json({
          success: false,
          message: 'Course ID is required'
        });
      }

      const userId = req.user?._id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
      }

      const course = await resolveCourse(courseId);
      if (!course) {
        return res.status(404).json({ success: false, message: 'Course not found' });
      }

      const user = await User.findById(userId).select('purchasedCourses courseEntitlements role isDefaultAdmin');
      if (!user) {
        return res.status(401).json({ success: false, message: 'Authentication required' });
      }

      const entitlement = resolveEntitlement(user, course);

      if (!entitlement.hasAccess) {
        return res.status(403).json({
          success: false,
          code: entitlement.expired ? 'ACCESS_EXPIRED' : 'NOT_PURCHASED',
          message: entitlement.expired
            ? 'Your access to this course has expired. Please renew to continue.'
            : 'You do not have access to this course. Please purchase it to continue.'
        });
      }

      req.purchaseInfo = {
        courseId: String(course._id),
        courseSlug: course.courseId,
        hasAccess: true,
        expiresAt: entitlement.expiresAt
      };

      next();
    } catch (error) {
      console.error('Course access verification error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to verify course access'
      });
    }
  };
};

/**
 * Non-blocking variant: annotates the request with entitlement information so a
 * handler can serve a preview instead of the full course. Never grants access
 * on its own.
 */
const checkCourseAccessOptional = async (req, res, next) => {
  try {
    const courseId = req.params.courseId || req.query.courseId;
    const userId = req.user?._id;

    req.hasAccess = false;
    req.purchaseInfo = { courseId: courseId || null, hasAccess: false, expiresAt: null };

    if (!userId || !courseId) return next();

    const course = await resolveCourse(courseId);
    if (!course) return next();

    const user = await User.findById(userId).select('purchasedCourses courseEntitlements role isDefaultAdmin');
    if (!user) return next();

    const entitlement = resolveEntitlement(user, course);
    req.hasAccess = entitlement.hasAccess;
    req.purchaseInfo = {
      courseId: String(course._id),
      courseSlug: course.courseId,
      hasAccess: entitlement.hasAccess,
      expiresAt: entitlement.expiresAt
    };

    next();
  } catch (error) {
    console.error('Optional course access check error:', error);
    req.hasAccess = false;
    next();
  }
};

module.exports = {
  verifyCourseAccess,
  checkCourseAccessOptional,
  resolveEntitlement
};
