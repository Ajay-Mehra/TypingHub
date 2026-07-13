// Purchase model removed - access control disabled
// const Purchase = require('../models/Purchase');

/**
 * Middleware to verify course access
 * NOTE: Purchase functionality has been removed - all users have access
 */
const verifyCourseAccess = (courseIdParam = 'courseId') => {
  return async (req, res, next) => {
    try {
      // Get course ID from params, query, or body
      const courseId = req.params[courseIdParam] || req.query[courseIdParam] || req.body[courseIdParam];
      
      if (!courseId) {
        return res.status(400).json({
          success: false,
          message: 'Course ID is required'
        });
      }

      // Get user ID from authenticated user
      const userId = req.user?._id;
      
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
      }

      // Purchase check removed - grant access to all authenticated users
      req.purchaseInfo = {
        courseId,
        hasAccess: true
      };

      next();

    } catch (error) {
      console.error('Course access verification error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to verify course access',
        error: error.message
      });
    }
  };
};

/**
 * Optional course access check - doesn't block, just adds info
 * NOTE: Purchase functionality removed - always grants access
 */
const checkCourseAccessOptional = async (req, res, next) => {
  try {
    const courseId = req.params.courseId || req.query.courseId;
    const userId = req.user?._id;

    if (!userId || !courseId) {
      req.hasAccess = false;
      return next();
    }

    // Purchase check removed - grant access to all authenticated users
    req.hasAccess = true;
    req.purchaseInfo = {
      courseId,
      hasAccess: true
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
  checkCourseAccessOptional
};
