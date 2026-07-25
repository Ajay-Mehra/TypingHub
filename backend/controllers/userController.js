const mongoose = require('mongoose');
const User = require('../models/User');
const Card = require('../models/Card');
const Course = require('../models/Course');

const CourseCoupon = require('../models/CourseCoupon');
const Razorpay = require('razorpay');
const crypto = require('crypto');

// POST /api/users/:userId/purchase
exports.purchaseCourse = async (req, res) => {
  const { userId } = req.params;
  const { courseId, razorpayPaymentId, razorpayOrderId, razorpaySignature, couponCode } = req.body;

  // IDOR Protection: Verify authenticated user matches target userId
  if (!req.user || req.user._id.toString() !== userId) {
    return res.status(403).json({ error: 'Access denied. You can only perform this action for your own account.' });
  }

  try {
    // Find course by _id (if valid ObjectId) or by courseId string identifier (e.g. 'rrb-ntpc')
    let course;
    if (mongoose.Types.ObjectId.isValid(courseId)) {
      course = await Course.findById(courseId);
    }
    if (!course) {
      course = await Course.findOne({ courseId });
    }

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // 1. Calculate price after coupon validation (if any)
    let finalPrice = course.discountedPrice;
    let coupon = null;

    if (couponCode) {
      coupon = await CourseCoupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
      if (!coupon) {
        return res.status(400).json({ error: 'Invalid or expired coupon' });
      }
      
      // Date checks
      const now = new Date();
      if (now < new Date(coupon.validFrom) || now > new Date(coupon.validTo)) {
        return res.status(400).json({ error: 'Coupon has expired or is not active yet' });
      }
      
      // Usage checks
      if (coupon.usedCount >= coupon.maxUses) {
        return res.status(400).json({ error: 'Coupon usage limit reached' });
      }
      
      // Applicability check
      const isApplicable = coupon.appliesTo.includes('all') || coupon.appliesTo.includes(course.courseId);
      if (!isApplicable) {
        return res.status(400).json({ error: 'Coupon not applicable to this course' });
      }

      let discountAmount = 0;
      if (coupon.discountType === 'percentage') {
        discountAmount = Math.round((course.discountedPrice * coupon.discountValue) / 100);
      } else if (coupon.discountType === 'flat') {
        discountAmount = coupon.discountValue;
      }
      
      if (discountAmount > course.discountedPrice) {
        discountAmount = course.discountedPrice;
      }
      finalPrice = course.discountedPrice - discountAmount;
    }

    // 2. Perform Payment Verification if price > 0
    if (finalPrice > 0) {
      if (!razorpayPaymentId || !razorpayOrderId || !razorpaySignature) {
        return res.status(400).json({ error: 'Payment details are required to purchase this course' });
      }

      // Verify Razorpay Payment Signature
      const keySecret = process.env.RAZORPAY_KEY_SECRET;
      if (!keySecret) {
        return res.status(500).json({ error: 'Payment gateway configuration missing' });
      }

      const body = razorpayOrderId + "|" + razorpayPaymentId;
      const expectedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(body.toString())
        .digest('hex');

      if (expectedSignature !== razorpaySignature) {
        return res.status(400).json({ error: 'Invalid payment signature verification failed.' });
      }

      // Fetch payment from Razorpay API to confirm captured state & exact paid amount
      const keyId = process.env.RAZORPAY_KEY_ID;
      if (!keyId) {
        return res.status(500).json({ error: 'Payment gateway configuration key ID missing' });
      }

      const rzp = new Razorpay({
        key_id: keyId,
        key_secret: keySecret
      });

      try {
        const payment = await rzp.payments.fetch(razorpayPaymentId);
        if (payment.status !== 'captured') {
          return res.status(400).json({ error: 'Payment has not been captured successfully.' });
        }
        if (payment.amount !== finalPrice * 100) {
          return res.status(400).json({ error: 'Paid amount does not match the course price.' });
        }
      } catch (err) {
        console.error('Razorpay payment confirmation error:', err);
        return res.status(400).json({ error: 'Failed to verify payment with Razorpay. Invalid payment ID.' });
      }
    }

    // 3. Save Enrollment & Increment Coupon count if valid
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (!user.purchasedCourses) user.purchasedCourses = [];

    const isEnrolled = user.purchasedCourses.some(id => id && id.toString() === course._id.toString());
    if (!isEnrolled) {
      user.purchasedCourses.push(course._id);
      await user.save();
    }

    if (coupon) {
      coupon.usedCount += 1;
      await coupon.save();
    }

    res.json({ message: 'Course purchased successfully', courseId: course.courseId });
  } catch (err) {
    console.error('purchaseCourse error:', err);
    res.status(500).json({ error: 'Server error during course purchase activation' });
  }
};

// GET /api/users/:userId/purchased-courses
exports.getPurchasedCourses = async (req, res) => {
  const { userId } = req.params;

  // IDOR Protection: Verify authenticated user matches target userId
  if (!req.user || req.user._id.toString() !== userId) {
    return res.status(403).json({ error: 'Access denied. You can only view your own purchased courses.' });
  }

  try {
    const user = await User.findById(userId).populate({
      path: 'purchasedCourses',
      model: 'Course' // Explicitly enforce querying Course collection
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user.purchasedCourses || []);
  } catch (err) {
    console.error('getPurchasedCourses error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}; 