const mongoose = require('mongoose');
const User = require('../models/User');
const Card = require('../models/Card');
const Course = require('../models/Course');

const CourseCoupon = require('../models/CourseCoupon');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const { timingSafeCompare } = require('../utils/secureCompare');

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

      if (!timingSafeCompare(expectedSignature, razorpaySignature)) {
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

      // One captured payment unlocks exactly ONE course. Without this, a single
      // ₹79 payment could be replayed to unlock every other ₹79 course, since
      // the signature and amount both still validate.
      const paymentAlreadyRedeemed = await User.exists({
        'courseEntitlements.razorpayPaymentId': razorpayPaymentId
      });
      if (paymentAlreadyRedeemed) {
        return res.status(409).json({ error: 'This payment has already been used to unlock a course.' });
      }

      try {
        const payment = await rzp.payments.fetch(razorpayPaymentId);
        if (payment.status !== 'captured') {
          return res.status(400).json({ error: 'Payment has not been captured successfully.' });
        }
        // Compare in paise with rounding: floating-point prices made the strict
        // !== comparison reject otherwise-valid payments.
        if (payment.amount !== Math.round(finalPrice * 100)) {
          return res.status(400).json({ error: 'Paid amount does not match the course price.' });
        }
      } catch (err) {
        console.error('Razorpay payment confirmation error:', err);
        return res.status(400).json({ error: 'Failed to verify payment with Razorpay. Invalid payment ID.' });
      }
    }

    // 2b. Consume one coupon use ATOMICALLY, before granting anything.
    // The old read-check-then-save sequence let concurrent requests all pass
    // the `usedCount >= maxUses` check and blow past the redemption limit.
    if (coupon) {
      const consumed = await CourseCoupon.findOneAndUpdate(
        { _id: coupon._id, isActive: true, $expr: { $lt: ['$usedCount', '$maxUses'] } },
        { $inc: { usedCount: 1 } },
        { new: true }
      );
      if (!consumed) {
        return res.status(400).json({ error: 'Coupon usage limit reached' });
      }
    }

    // 3. Save Enrollment
    const validityMonths = Number(course.validityMonths) > 0 ? Number(course.validityMonths) : 12;
    const expiresAt = new Date();
    expiresAt.setMonth(expiresAt.getMonth() + validityMonths);

    try {
      const enrolled = await User.findOneAndUpdate(
        { _id: userId, 'courseEntitlements.course': { $ne: course._id } },
        {
          $addToSet: { purchasedCourses: course._id },
          $push: {
            courseEntitlements: {
              course: course._id,
              purchasedAt: new Date(),
              expiresAt,
              razorpayPaymentId: razorpayPaymentId || null,
              amountPaid: finalPrice
            }
          }
        },
        { new: true }
      );

      if (!enrolled) {
        // Already enrolled: refresh the expiry rather than stacking a duplicate.
        const existing = await User.findById(userId);
        if (!existing) return res.status(404).json({ error: 'User not found' });
        const entitlement = existing.courseEntitlements
          .find((e) => String(e.course) === String(course._id));
        if (entitlement && finalPrice > 0) {
          entitlement.expiresAt = expiresAt;
          entitlement.razorpayPaymentId = razorpayPaymentId || entitlement.razorpayPaymentId;
          await existing.save();
        }
      }
    } catch (err) {
      // Roll the coupon back if enrolment failed after we consumed a use.
      if (coupon) {
        await CourseCoupon.updateOne({ _id: coupon._id }, { $inc: { usedCount: -1 } });
      }
      throw err;
    }

    res.json({
      message: 'Course purchased successfully',
      courseId: course.courseId,
      expiresAt
    });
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
    const user = await User.findById(userId)
      .populate({
        path: 'purchasedCourses',
        model: 'Course'
      })
      .select('purchasedCourses courseEntitlements');
    if (!user) return res.status(404).json({ error: 'User not found' });

    const entitlementById = new Map(
      (user.courseEntitlements || []).map((entitlement) => [String(entitlement.course), entitlement])
    );

    const list = (user.purchasedCourses || []).filter(Boolean).map((course) => {
      const plain = typeof course.toObject === 'function' ? course.toObject() : course;
      const entitlement = entitlementById.get(String(plain._id));
      return {
        ...plain,
        purchasedAt: entitlement?.purchasedAt || null,
        expiresAt: entitlement ? (entitlement.expiresAt || null) : null,
        amountPaid: entitlement?.amountPaid
      };
    });

    res.json(list);
  } catch (err) {
    console.error('getPurchasedCourses error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}; 