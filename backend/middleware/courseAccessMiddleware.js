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

const ALL_ACCESS_COURSE_ID = 'all-courses-access';

const isLiveEntitlement = (entitlement) => {
  if (!entitlement) return false;
  if (!entitlement.expiresAt) return true;
  return new Date(entitlement.expiresAt).getTime() >= Date.now();
};

const accessForCourseId = (user, courseMongoId) => {
  const courseKey = String(courseMongoId);
  const entitlement = (user.courseEntitlements || [])
    .find((e) => e && e.course && String(e.course) === courseKey);

  if (entitlement) {
    const live = isLiveEntitlement(entitlement);
    return {
      hasAccess: live,
      expired: Boolean(entitlement.expiresAt) && !live,
      expiresAt: entitlement.expiresAt || null
    };
  }

  const legacy = (user.purchasedCourses || [])
    .some((id) => id && String(id) === courseKey);

  return { hasAccess: legacy, expired: false, expiresAt: null };
};

/**
 * Decides whether a user currently holds a valid entitlement to a course.
 *
 * Two sources are consulted:
 *  - `courseEntitlements`, which records an expiry derived from the course's
 *    validityMonths at purchase time. Changing the catalog later does not
 *    rewrite this date.
 *  - `purchasedCourses`, the legacy id-only array. Entries there predate expiry
 *    tracking, so they are treated as non-expiring rather than retroactively
 *    revoking access somebody paid for.
 *
 * A live All Courses Access Pass also unlocks every other course until that
 * pass itself expires.
 */
const evaluateEntitlement = (user, course, allAccessCourse) => {
  if (user && (user.role === 'super_admin' || user.isDefaultAdmin)) {
    return { hasAccess: true, expired: false, expiresAt: null };
  }

  const direct = accessForCourseId(user, course._id);
  if (direct.hasAccess) return direct;

  if (!allAccessCourse || String(course._id) === String(allAccessCourse._id)) {
    return direct;
  }

  const bundle = accessForCourseId(user, allAccessCourse._id);
  if (bundle.hasAccess) return bundle;
  if (direct.expired || bundle.expired) {
    return {
      hasAccess: false,
      expired: true,
      expiresAt: direct.expiresAt || bundle.expiresAt
    };
  }
  return direct;
};

const resolveEntitlement = async (user, course) => {
  let bundle = null;
  if (course.courseId !== ALL_ACCESS_COURSE_ID) {
    bundle = await Course.findOne({ courseId: ALL_ACCESS_COURSE_ID }).select('_id').lean();
  }
  return evaluateEntitlement(user, course, bundle);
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

      const entitlement = await resolveEntitlement(user, course);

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

    const entitlement = await resolveEntitlement(user, course);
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
  ALL_ACCESS_COURSE_ID,
  verifyCourseAccess,
  checkCourseAccessOptional,
  resolveEntitlement,
  evaluateEntitlement
};
