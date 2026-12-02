const mongoose = require('mongoose');
const Razorpay = require('razorpay');
const Course = require('../models/Course');
const CourseCoupon = require('../models/CourseCoupon');
const cache = require('../utils/cache');
const { presentCourse } = require('../utils/coursePresentation');
const courseAffiliate = require('../courseAffiliate/service');
const { collectAttributionTokens } = require('../courseAffiliate/logic');
const { ALL_ACCESS_COURSE_ID, describeExistingAccess } = require('../utils/courseAccessState');

// Public: Get all active courses
exports.getAllCourses = async (req, res) => {
  try {
    const cacheKey = 'courses:active';
    const cachedCourses = cache.get(cacheKey);
    if (cachedCourses) {
      return res.json(cachedCourses);
    }

    const records = await Course.find({ isActive: true }).sort({ featured: -1, title: 1 }).lean();
    const courses = records.map(presentCourse);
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

// Fields an administrator may set on a course. Whitelisting keeps request
// bodies from writing internal/unknown paths and makes the contract explicit.
const COURSE_WRITABLE_FIELDS = [
  'courseId', 'title', 'description', 'originalPrice', 'discountedPrice',
  'validityMonths', 'category', 'icon', 'color', 'features', 'featured', 'isActive'
];

const pickCourseFields = (body = {}) => {
  const out = {};
  for (const key of COURSE_WRITABLE_FIELDS) {
    if (body[key] !== undefined) out[key] = body[key];
  }
  return out;
};

const validateCoursePricing = (data) => {
  const original = Number(data.originalPrice);
  const discounted = Number(data.discountedPrice);
  if (data.originalPrice !== undefined && (!Number.isFinite(original) || original < 0)) {
    return 'originalPrice must be a non-negative number';
  }
  if (data.discountedPrice !== undefined && (!Number.isFinite(discounted) || discounted < 0)) {
    return 'discountedPrice must be a non-negative number';
  }
  if (data.originalPrice !== undefined && data.discountedPrice !== undefined && discounted > original) {
    return 'discountedPrice cannot exceed originalPrice';
  }
  return null;
};

// Admin: Create new course
exports.createCourse = async (req, res) => {
  try {
    const data = pickCourseFields(req.body);
    const pricingError = validateCoursePricing(data);
    if (pricingError) return res.status(400).json({ error: pricingError });

    const course = new Course(data);
    await course.save();
    cache.invalidatePattern(/^courses:/);
    res.status(201).json(course);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: 'Invalid course details' });
    }
    if (err.code === 11000) {
      return res.status(409).json({ error: 'A course with that courseId already exists' });
    }
    console.error('createCourse error:', err);
    res.status(500).json({ error: 'Server error creating course' });
  }
};

// Admin: Update course
exports.updateCourse = async (req, res) => {
  try {
    const data = pickCourseFields(req.body);
    const pricingError = validateCoursePricing(data);
    if (pricingError) return res.status(400).json({ error: pricingError });

    // runValidators: schema rules (required, min) are NOT applied to updates by
    // default, so without this a course could be updated to a negative price.
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      data,
      { new: true, runValidators: true, context: 'query' }
    );
    if (!course) return res.status(404).json({ error: 'Course not found' });
    cache.invalidatePattern(/^courses:/);
    res.json(course);
  } catch (err) {
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid course details' });
    }
    console.error('updateCourse error:', err);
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
    const { code, title, discountType, discountValue, validFrom, validTo, isActive, appliesTo, maxUses } = req.body;

    // `code.toUpperCase()` threw a TypeError (surfacing as a 500) whenever code
    // was missing or not a string.
    if (!code || typeof code !== 'string' || !code.trim()) {
      return res.status(400).json({ error: 'Coupon code is required' });
    }
    if (!['percentage', 'flat'].includes(discountType)) {
      return res.status(400).json({ error: "discountType must be 'percentage' or 'flat'" });
    }
    const value = Number(discountValue);
    if (!Number.isFinite(value) || value <= 0) {
      return res.status(400).json({ error: 'discountValue must be a positive number' });
    }
    if (discountType === 'percentage' && value > 100) {
      return res.status(400).json({ error: 'A percentage discount cannot exceed 100' });
    }
    const from = new Date(validFrom);
    const to = new Date(validTo);
    if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
      return res.status(400).json({ error: 'validFrom and validTo must be valid dates' });
    }
    if (to <= from) {
      return res.status(400).json({ error: 'validTo must be after validFrom' });
    }
    const uses = maxUses === undefined ? 1000 : Number(maxUses);
    if (!Number.isFinite(uses) || uses < 1) {
      return res.status(400).json({ error: 'maxUses must be at least 1' });
    }

    // Check if code exists
    const existing = await CourseCoupon.findOne({ code: code.toUpperCase() });
    if (existing) {
      return res.status(400).json({ error: 'Coupon code already exists' });
    }

    // Offer name shown on the site (plain text, one short line).
    const offerTitle = typeof title === 'string'
      ? title.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40)
      : '';

    const coupon = new CourseCoupon({
      code: code.trim().toUpperCase(),
      title: offerTitle,
      discountType,
      discountValue: value,
      validFrom: from,
      validTo: to,
      isActive: isActive === undefined ? true : Boolean(isActive),
      appliesTo: Array.isArray(appliesTo) && appliesTo.length ? appliesTo.map(String) : ['all'],
      maxUses: uses
    });

    await coupon.save();
    cache.invalidatePattern(/^courses:/);
    res.status(201).json(coupon);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Coupon code already exists' });
    }
    console.error('createCoupon error:', err);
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
    if (!courseId || !code || typeof courseId !== 'string' || typeof code !== 'string') {
      return res.status(400).json({ error: 'Course ID and Coupon Code are required' });
    }

    // Find course
    const course = await Course.findOne({ courseId, isActive: true });
    if (!course) {
      return res.status(404).json({ error: 'Active course not found' });
    }

    // Find coupon. Platform coupons stay platform coupons. An unknown code can
    // still be a course-affiliate coupon, which is priced separately.
    const coupon = await CourseCoupon.findOne({ code: code.toUpperCase(), isActive: true });
    if (!coupon) {
      const affiliateQuote = await courseAffiliate.quoteAffiliateCoupon(course, code, req.user && req.user._id);
      if (affiliateQuote && affiliateQuote.error) {
        return res.status(400).json({ error: affiliateQuote.error, message: affiliateQuote.error });
      }
      if (affiliateQuote && affiliateQuote.affiliateCoupon) {
        const saved = affiliateQuote.discountAmount;
        return res.json({
          success: true,
          code: affiliateQuote.code,
          discountAmount: saved,
          finalPrice: affiliateQuote.finalPrice,
          message: saved > 0 ? `Coupon applied! You saved ₹${saved}` : 'Coupon applied.'
        });
      }
      return res.status(404).json({ error: 'Invalid or expired coupon code', message: 'Invalid or expired coupon code' });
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

/**
 * Computes what a course actually costs for this request, applying a coupon
 * only if it is real, live, in-date, under its usage cap and applicable.
 * Shared by the quote endpoint and by the purchase verification in
 * userController, so the two can never disagree on the price.
 */
const priceCourseForPurchase = async (course, couponCode, userId) => {
  let finalPrice = Number(course.discountedPrice);
  let coupon = null;

  if (couponCode) {
    coupon = await CourseCoupon.findOne({ code: String(couponCode).toUpperCase(), isActive: true });
    if (!coupon) {
      const affiliateQuote = await courseAffiliate.quoteAffiliateCoupon(course, couponCode, userId);
      if (!affiliateQuote) return { error: 'Invalid or expired coupon' };
      if (affiliateQuote.error) return { error: affiliateQuote.error };
      return {
        finalPrice: affiliateQuote.finalPrice,
        coupon: null,
        affiliateCoupon: affiliateQuote.affiliateCoupon,
        amountInPaise: affiliateQuote.amountInPaise,
        discountAmount: affiliateQuote.discountAmount
      };
    }

    const now = new Date();
    if (now < new Date(coupon.validFrom) || now > new Date(coupon.validTo)) {
      return { error: 'Coupon has expired or is not active yet' };
    }
    if (coupon.usedCount >= coupon.maxUses) {
      return { error: 'Coupon usage limit reached' };
    }
    const isApplicable = coupon.appliesTo.includes('all') || coupon.appliesTo.includes(course.courseId);
    if (!isApplicable) return { error: 'Coupon not applicable to this course' };

    let discountAmount = coupon.discountType === 'percentage'
      ? Math.round((course.discountedPrice * coupon.discountValue) / 100)
      : coupon.discountValue;
    if (discountAmount > course.discountedPrice) discountAmount = course.discountedPrice;
    finalPrice = course.discountedPrice - discountAmount;
  }

  return {
    finalPrice,
    coupon,
    affiliateCoupon: null,
    amountInPaise: Math.round(finalPrice * 100),
    discountAmount: Math.max(0, Number(course.discountedPrice) - finalPrice)
  };
};

/**
 * Creates the Razorpay order for a COURSE purchase.
 *
 * The course checkout previously called POST /api/payment/create-order, which
 * is the competition endpoint — so the buyer was quoted the competition entry
 * fee instead of the course price, and the subsequent enrolment always failed
 * its amount check. The amount here is derived server-side from the course and
 * a server-validated coupon; nothing about the price comes from the client.
 */
const formatAccessDate = (date) => new Date(date).toLocaleDateString('en-IN', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata'
});

/** The buyer's current access to `course` (see utils/courseAccessState). */
const existingAccessFor = async (user, course) => {
  let passObjectId = null;
  if (course.courseId === ALL_ACCESS_COURSE_ID) {
    passObjectId = course._id;
  } else {
    const pass = await Course.findOne({ courseId: ALL_ACCESS_COURSE_ID }).select('_id').lean();
    passObjectId = pass ? pass._id : null;
  }
  return describeExistingAccess({
    entitlements: user.courseEntitlements || [],
    purchasedCourses: user.purchasedCourses || [],
    courseObjectId: course._id,
    passObjectId,
    validityMonths: course.validityMonths
  });
};

exports.createCourseOrder = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { courseId, couponCode } = req.body;
    if (!courseId) return res.status(400).json({ error: 'Course ID is required' });

    let course = null;
    if (mongoose.Types.ObjectId.isValid(String(courseId))) {
      course = await Course.findById(String(courseId));
    }
    if (!course) course = await Course.findOne({ courseId: String(courseId) });
    if (!course || course.isActive === false) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // What the buyer already holds. A live All Courses Access pass (or a
    // lifetime grant) already opens this course, so there is nothing to pay
    // for; a live single course is an early renewal that adds the new period
    // after the current end date.
    const access = await existingAccessFor(req.user, course);
    const accessBody = {
      alreadyOwned: access.alreadyOwned,
      coveredByPass: access.coveredByPass,
      currentExpiry: access.currentExpiry,
      accessUntil: access.accessUntil
    };
    if (access.blocked) {
      const until = access.currentExpiry ? ` until ${formatAccessDate(access.currentExpiry)}` : '';
      return res.status(409).json({
        error: access.coveredByPass
          ? `You already have access to this course${until} via All Courses Access.`
          : `You already have access to this course${until}.`,
        code: 'ALREADY_OWNED',
        ...accessBody
      });
    }

    const priced = await priceCourseForPurchase(course, couponCode, req.user._id);
    if (priced.error) return res.status(400).json({ error: priced.error });

    try {
      await courseAffiliate.stampCheckoutIntent({
        userId: req.user._id,
        courseKey: course.courseId,
        couponCode,
        tokens: collectAttributionTokens(req)
      });
    } catch (intentErr) {
      console.error('course affiliate checkout intent:', intentErr.message);
    }

    // A fully discounted course needs no payment; the caller enrols directly.
    if (priced.finalPrice <= 0) {
      return res.json({ success: true, free: true, amountInPaise: 0, finalPrice: 0, ...accessBody });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return res.status(500).json({ error: 'Payment gateway is not configured' });
    }

    const rzp = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const amountInPaise = priced.amountInPaise;

    const rzpOrder = await rzp.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      // Razorpay caps receipt at 40 characters.
      receipt: `course_${String(course.courseId).slice(0, 20)}_${Date.now().toString(36)}`.slice(0, 40),
      notes: {
        purpose: 'typinghub_course',
        courseId: String(course.courseId),
        userId: String(req.user._id),
        couponCode: couponCode ? String(couponCode).slice(0, 40) : ''
      }
    });

    res.json({
      success: true,
      free: false,
      // The publishable key comes from the server so the frontend cannot end up
      // initialising Razorpay with `key: undefined`.
      keyId,
      razorpayOrderId: rzpOrder.id,
      amountInPaise,
      finalPrice: priced.finalPrice,
      currency: 'INR',
      ...accessBody
    });
  } catch (err) {
    console.error('createCourseOrder error:', err);
    res.status(500).json({ error: 'Failed to start course payment' });
  }
};

exports.priceCourseForPurchase = priceCourseForPurchase;
exports.existingAccessFor = existingAccessFor;

// Public/User: Get active coupons
exports.getActiveCoupons = async (req, res) => {
  try {
    // Constrain the cache key to the shape a real courseId can take. Feeding
    // raw query input into the key let a caller mint unlimited distinct cache
    // entries.
    const rawCourseId = typeof req.query.courseId === 'string' ? req.query.courseId : '';
    const courseId = /^[a-zA-Z0-9-]{1,64}$/.test(rawCourseId) ? rawCourseId : '';
    const cacheKey = `courses:coupons:active:${courseId || 'all'}`;
    const now = new Date();
    const cachedCoupons = cache.get(cacheKey);
    if (cachedCoupons) {
      return res.json(cachedCoupons.filter((coupon) => new Date(coupon.validTo) >= now));
    }
    
    const query = {
      isActive: true,
      validFrom: { $lte: now },
      validTo: { $gte: now }
    };
    
    if (courseId) {
      query.appliesTo = { $in: ['all', courseId] };
    }
    
    // Coupons still under their usage limit, with only what visitors need
    // (no usage limit or count).
    const coupons = (await CourseCoupon.find(query)
      .select('code title discountType discountValue validTo appliesTo maxUses usedCount')
      .sort({ createdAt: -1 })
      .lean())
      .filter((c) => !(c.maxUses > 0) || (c.usedCount || 0) < c.maxUses)
      .map(({ maxUses, usedCount, ...visible }) => visible);
    cache.set(cacheKey, coupons, 600); // 10 minutes cache
    res.json(coupons);
  } catch (err) {
    res.status(500).json({ error: 'Server error fetching active coupons' });
  }
};
