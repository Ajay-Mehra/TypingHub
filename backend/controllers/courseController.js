const Course = require('../models/Course');
const CourseCoupon = require('../models/CourseCoupon');
const cache = require('../utils/cache');

// Public: Get all active courses
exports.getAllCourses = async (req, res) => {
  try {
    const cacheKey = 'courses:active';
    const cachedCourses = cache.get(cacheKey);
    if (cachedCourses) {
      return res.json(cachedCourses);
    }

    const courses = await Course.find({ isActive: true }).sort({ featured: -1, title: 1 }).lean();
    cache.set(cacheKey, courses, 1800); // 30 minutes cache
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: 'Server error fetching courses' });
  }
};

// Admin: Get all courses (including inactive)
exports.getAdminCourses = async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: 'Server error fetching admin courses' });
  }
};

// Admin: Create new course
exports.createCourse = async (req, res) => {
  try {
    const course = new Course(req.body);
    await course.save();
    cache.invalidatePattern(/^courses:/);
    res.status(201).json(course);
  } catch (err) {
    res.status(500).json({ error: 'Server error creating course' });
  }
};

// Admin: Update course
exports.updateCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!course) return res.status(404).json({ error: 'Course not found' });
    cache.invalidatePattern(/^courses:/);
    res.json(course);
  } catch (err) {
    res.status(500).json({ error: 'Server error updating course' });
  }
};

// Admin: Delete course
exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    cache.invalidatePattern(/^courses:/);
    res.json({ message: 'Course deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Server error deleting course' });
  }
};

// Admin: Get all coupons
exports.getAllCoupons = async (req, res) => {
  try {
    const coupons = await CourseCoupon.find().sort({ createdAt: -1 });
    res.json(coupons);
  } catch (err) {
    res.status(500).json({ error: 'Server error fetching coupons' });
  }
};

// Admin: Create new coupon
exports.createCoupon = async (req, res) => {
  try {
    const { code, discountType, discountValue, validFrom, validTo, isActive, appliesTo, maxUses } = req.body;
    
    // Check if code exists
    const existing = await CourseCoupon.findOne({ code: code.toUpperCase() });
    if (existing) {
      return res.status(400).json({ error: 'Coupon code already exists' });
    }

    const coupon = new CourseCoupon({
      code: code.toUpperCase(),
      discountType,
      discountValue,
      validFrom,
      validTo,
      isActive,
      appliesTo: appliesTo || ['all'],
      maxUses: maxUses || 1000
    });
    
    await coupon.save();
    cache.invalidatePattern(/^courses:/);
    res.status(201).json(coupon);
  } catch (err) {
    res.status(500).json({ error: 'Server error creating coupon' });
  }
};

// Admin: Delete coupon
exports.deleteCoupon = async (req, res) => {
  try {
    const coupon = await CourseCoupon.findByIdAndDelete(req.params.id);
    if (!coupon) return res.status(404).json({ error: 'Coupon not found' });
    cache.invalidatePattern(/^courses:/);
    res.json({ message: 'Coupon deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Server error deleting coupon' });
  }
};

// Public/User: Validate course coupon
exports.validateCoupon = async (req, res) => {
  try {
    const { courseId, code } = req.body;
    if (!courseId || !code) {
      return res.status(400).json({ error: 'Course ID and Coupon Code are required' });
    }

    // Find course
    const course = await Course.findOne({ courseId, isActive: true });
    if (!course) {
      return res.status(404).json({ error: 'Active course not found' });
    }

    // Find coupon
    const coupon = await CourseCoupon.findOne({ code: code.toUpperCase(), isActive: true });
    if (!coupon) {
      return res.status(404).json({ error: 'Invalid or expired coupon code' });
    }

    // Date check
    const now = new Date();
    if (now < new Date(coupon.validFrom) || now > new Date(coupon.validTo)) {
      return res.status(400).json({ error: 'Coupon has expired or is not active yet' });
    }

    // Usage check
    if (coupon.usedCount >= coupon.maxUses) {
      return res.status(400).json({ error: 'Coupon usage limit has been reached' });
    }

    // Applicability check (matches courseId or applies to 'all')
    const isApplicable = coupon.appliesTo.includes('all') || coupon.appliesTo.includes(courseId);
    if (!isApplicable) {
      return res.status(400).json({ error: 'This coupon is not applicable to the selected course' });
    }

    // Calculate discount amount
    let discountAmount = 0;
    if (coupon.discountType === 'percentage') {
      discountAmount = Math.round((course.discountedPrice * coupon.discountValue) / 100);
    } else if (coupon.discountType === 'flat') {
      discountAmount = coupon.discountValue;
    }

    // Cap discount amount at selling price
    if (discountAmount > course.discountedPrice) {
      discountAmount = course.discountedPrice;
    }

    const finalPrice = course.discountedPrice - discountAmount;

    res.json({
      success: true,
      code: coupon.code,
      discountAmount,
      finalPrice,
      message: `Coupon applied! You saved ₹${discountAmount}`
    });

  } catch (err) {
    res.status(500).json({ error: 'Server error validating coupon' });
  }
};

// Public/User: Get active coupons
exports.getActiveCoupons = async (req, res) => {
  try {
    const { courseId } = req.query;
    const cacheKey = `courses:coupons:active:${courseId || 'all'}`;
    const cachedCoupons = cache.get(cacheKey);
    if (cachedCoupons) {
      return res.json(cachedCoupons);
    }
    
    const now = new Date();
    const query = {
      isActive: true,
      validFrom: { $lte: now },
      validTo: { $gte: now }
    };
    
    if (courseId) {
      query.appliesTo = { $in: ['all', courseId] };
    }
    
    const coupons = await CourseCoupon.find(query).sort({ createdAt: -1 }).lean();
    cache.set(cacheKey, coupons, 600); // 10 minutes cache
    res.json(coupons);
  } catch (err) {
    res.status(500).json({ error: 'Server error fetching active coupons' });
  }
};
