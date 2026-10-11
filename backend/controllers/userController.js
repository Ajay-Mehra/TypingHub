const mongoose = require('mongoose');
const User = require('../models/User');
const Card = require('../models/Card');
const Course = require('../models/Course');

const CourseCoupon = require('../models/CourseCoupon');
const CoursePayment = require('../models/CoursePayment');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const { timingSafeCompare } = require('../utils/secureCompare');
const { priceCourseForPurchase } = require('./courseController');
const courseAffiliate = require('../courseAffiliate/service');
const { collectAttributionTokens } = require('../courseAffiliate/logic');
const transactionalEmails = require('../utils/transactionalEmails');
const cache = require('../utils/cache');
const { ALL_ACCESS_COURSE_ID, describeExistingAccess, extendExpiry } = require('../utils/courseAccessState');

// Used-up coupons must drop out of the public "available coupons" list now,
// not when its 10-minute cache entry runs out.
const invalidateCouponCache = () => {
  try { cache.invalidatePattern(/^courses:coupons/); } catch { /* cache is best effort */ }
};

const PURCHASED = (courseId, extra = {}) => ({
  status: 200,
  body: { message: 'Course purchased successfully', courseId, ...extra }
});

/**
 * A payment already unlocked a course: the browser callback, a retry, or the
 * Razorpay webhook got there first. Answer success for the same buyer and
 * course, and make sure the affiliate sale exists (recording is idempotent).
 */
async function settleRedeemedPayment({ userId, course, razorpayPaymentId, razorpayOrderId, couponCode, couponVerified, originalPaise, tokens }) {
  const holder = await User.findOne({ 'courseEntitlements.razorpayPaymentId': razorpayPaymentId });
  if (!holder) return null;
  const entitlement = (holder.courseEntitlements || []).find((row) => row.razorpayPaymentId === razorpayPaymentId);
  const samePurchase = entitlement
    && String(holder._id) === String(userId)
    && String(entitlement.course) === String(course._id);
  if (!samePurchase) {
    return { status: 409, body: { error: 'This payment has already been used to unlock a course.' } };
  }
  await courseAffiliate.recordVerifiedCourseSale({
    user: holder,
    course,
    couponCode,
    couponVerified,
    razorpayPaymentId,
    razorpayOrderId,
    eligiblePaise: Math.round(Number(entitlement.amountPaid || 0) * 100),
    originalPaise,
    tokens
  });
  return PURCHASED(course.courseId, { duplicate: true });
}

async function finalizeCoursePurchase({
  userId,
  courseId,
  razorpayPaymentId,
  razorpayOrderId,
  razorpaySignature,
  couponCode,
  trustedPayment,
  trustedOrder,
  req
}) {
  if (!userId) return { status: 400, body: { error: 'Authentication required' } };
  if (!courseId) return { status: 400, body: { error: 'Course ID is required' } };

  let course;
  if (mongoose.Types.ObjectId.isValid(String(courseId))) {
    course = await Course.findById(String(courseId));
  }
  if (!course) course = await Course.findOne({ courseId: String(courseId) });
  if (!course) return { status: 404, body: { error: 'Course not found' } };

  const tokens = collectAttributionTokens(req);
  const originalPaise = Math.round(Number(course.discountedPrice) * 100);
  const paidCheckout = Boolean(razorpayPaymentId || razorpayOrderId);
  let order = null;
  let effectiveCoupon = couponCode;

  if (paidCheckout) {
    if (!razorpayPaymentId || !razorpayOrderId || (!trustedPayment && !razorpaySignature)) {
      return { status: 400, body: { error: 'Payment details are required to purchase this course' } };
    }
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    const keyId = process.env.RAZORPAY_KEY_ID;
    if (!keySecret || !keyId) {
      return { status: 500, body: { error: 'Payment gateway configuration missing' } };
    }
    if (!trustedPayment) {
      const signed = `${razorpayOrderId}|${razorpayPaymentId}`;
      const expectedSignature = crypto.createHmac('sha256', keySecret).update(signed).digest('hex');
      if (!timingSafeCompare(expectedSignature, razorpaySignature)) {
        return { status: 400, body: { error: 'Invalid payment signature verification failed.' } };
      }
    }

    // The order this server created records the buyer, course, coupon and
    // price. Orders from before those notes existed fall back to re-pricing.
    order = trustedOrder || null;
    if (!order) {
      try {
        order = await courseAffiliate.fetchCourseOrder(razorpayOrderId);
      } catch (err) {
        console.error('Razorpay order lookup failed; re-pricing instead:', err.message);
        order = null;
      }
    }
    if (!order) {
      // Without our own order we cannot tell what this payment was for: a
      // competition entry or a store order of the same amount used to unlock
      // a course here through the re-pricing fallback.
      return { status: 503, body: { error: 'Could not confirm this payment right now. Please try again in a minute.' } };
    }
    const notes = order.notes || {};
    if (notes.userId && notes.courseId
      && (String(notes.userId) !== String(userId) || String(notes.courseId) !== String(course.courseId))) {
      return { status: 400, body: { error: 'This payment was made for a different course or account.' } };
    }
    if (!(notes.purpose === 'typinghub_course' && notes.userId && notes.courseId
      && Object.prototype.hasOwnProperty.call(notes, 'couponCode') && Number(order.amount) > 0)) {
      return { status: 400, body: { error: 'This payment was not made for a TypingHub course.' } };
    }
    effectiveCoupon = notes.couponCode || '';

    const redeemed = await settleRedeemedPayment({
      userId, course, razorpayPaymentId, razorpayOrderId, couponCode: effectiveCoupon,
      couponVerified: Boolean(order), originalPaise, tokens
    });
    if (redeemed) return redeemed;
  }

  // An order-backed payment keeps the price the server quoted when the order
  // was made; a coupon running out mid-payment must not strand a paid buyer.
  let finalPrice;
  let amountInPaise;
  let coupon = null;
  let affiliateCoupon = null;
  if (order) {
    amountInPaise = Number(order.amount);
    finalPrice = amountInPaise / 100;
  } else {
    const priced = await priceCourseForPurchase(course, effectiveCoupon, userId);
    if (priced.error) return { status: 400, body: { error: priced.error } };
    finalPrice = priced.finalPrice;
    amountInPaise = priced.amountInPaise;
    coupon = priced.coupon;
    affiliateCoupon = priced.affiliateCoupon;
  }

  if (!paidCheckout && finalPrice <= 0) {
    // A free (100% coupon) enrolment for a course the buyer can already open
    // through a live All Courses Access pass, or for life, would only use up
    // the coupon. Refuse it before the coupon is touched.
    const holder = await User.findById(userId).select('courseEntitlements purchasedCourses').lean();
    if (holder) {
      const pass = course.courseId === ALL_ACCESS_COURSE_ID
        ? course
        : await Course.findOne({ courseId: ALL_ACCESS_COURSE_ID }).select('_id').lean();
      const access = describeExistingAccess({
        entitlements: holder.courseEntitlements || [],
        purchasedCourses: holder.purchasedCourses || [],
        courseObjectId: course._id,
        passObjectId: pass ? pass._id : null,
        validityMonths: course.validityMonths
      });
      if (access.blocked) {
        return {
          status: 409,
          body: {
            error: access.coveredByPass
              ? 'You already have access to this course via All Courses Access.'
              : 'You already have access to this course.',
            code: 'ALREADY_OWNED',
            alreadyOwned: true,
            coveredByPass: access.coveredByPass,
            currentExpiry: access.currentExpiry
          }
        };
      }
    }
  }

  if (finalPrice > 0) {
    if (!paidCheckout) {
      return { status: 400, body: { error: 'Payment details are required to purchase this course' } };
    }
    let payment = trustedPayment;
    if (!payment) {
      try {
        const rzp = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
        payment = await rzp.payments.fetch(razorpayPaymentId);
      } catch (err) {
        console.error('Razorpay payment confirmation error:', err);
        return { status: 400, body: { error: 'Failed to verify payment with Razorpay. Invalid payment ID.' } };
      }
    }
    if (!payment || payment.status !== 'captured') {
      return { status: 400, body: { error: 'Payment has not been captured successfully.' } };
    }
    if (payment.order_id && String(payment.order_id) !== String(razorpayOrderId)) {
      return { status: 400, body: { error: 'Payment does not belong to this order.' } };
    }
    if (Number(payment.amount) !== amountInPaise) {
      return { status: 400, body: { error: 'Paid amount does not match the course price.' } };
    }
  }

  const validityMonths = Number(course.validityMonths) > 0 ? Number(course.validityMonths) : 12;
  const expiresAt = new Date();
  expiresAt.setMonth(expiresAt.getMonth() + validityMonths);
  // The expiry actually granted: later than `expiresAt` for an early renewal.
  let grantedExpiresAt = expiresAt;
  let renewal = false;
  let consumedAffiliateId = null;
  let consumedPlatform = false;

  // One payment, one grant. The unique ledger row is claimed before access is
  // given, so replaying an older payment (one a renewal already replaced on the
  // entitlement) cannot extend access again.
  let ledgerClaimed = false;
  const releaseLedger = async () => {
    if (ledgerClaimed) await CoursePayment.deleteOne({ paymentId: razorpayPaymentId });
  };
  if (paidCheckout && razorpayPaymentId) {
    try {
      await CoursePayment.create({ paymentId: razorpayPaymentId, orderId: razorpayOrderId || null, user: userId, course: course._id });
      ledgerClaimed = true;
    } catch (err) {
      if (err && err.code === 11000) {
        const row = await CoursePayment.findOne({ paymentId: razorpayPaymentId }).lean();
        if (row && String(row.user) === String(userId) && String(row.course) === String(course._id)) {
          return PURCHASED(course.courseId, { duplicate: true });
        }
        return { status: 409, body: { error: 'This payment has already been used to unlock a course.' } };
      }
      throw err;
    }
  }

  try {
    // Without a server order the coupon still gates the sale, as before.
    if (coupon) {
      const consumed = await CourseCoupon.findOneAndUpdate(
        { _id: coupon._id, isActive: true, $expr: { $lt: ['$usedCount', '$maxUses'] } },
        { $inc: { usedCount: 1 } },
        { new: true }
      );
      if (!consumed) {
        await releaseLedger();
        return { status: 400, body: { error: 'Coupon usage limit reached' } };
      }
      consumedPlatform = true;
      invalidateCouponCache();
    }
    if (affiliateCoupon) {
      const consumed = await courseAffiliate.consumeAffiliateCoupon(affiliateCoupon._id, userId);
      if (!consumed) {
        if (consumedPlatform) await CourseCoupon.updateOne({ _id: coupon._id }, { $inc: { usedCount: -1 } });
        await releaseLedger();
        return { status: 400, body: { error: 'Coupon usage limit reached' } };
      }
      consumedAffiliateId = affiliateCoupon._id;
    }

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

    let duplicate = false;
    if (!enrolled) {
      if (!(await User.exists({ _id: userId }))) {
        if (consumedPlatform) await CourseCoupon.updateOne({ _id: coupon._id }, { $inc: { usedCount: -1 } });
        if (consumedAffiliateId) await courseAffiliate.rollbackAffiliateCoupon(consumedAffiliateId);
        await releaseLedger();
        return { status: 404, body: { error: 'User not found' } };
      }
      if (finalPrice > 0) {
        // Renewal. An early renewal is added to the access still left, so a
        // candidate who renews before expiry does not lose the remaining days.
        const existing = await User.findOne(
          { _id: userId, 'courseEntitlements.course': course._id },
          { 'courseEntitlements.$': 1 }
        ).lean();
        const currentExpiry = existing?.courseEntitlements?.[0]?.expiresAt;
        const renewalExpiresAt = extendExpiry(currentExpiry, validityMonths);
        grantedExpiresAt = renewalExpiresAt;
        // The payment-id condition makes a second callback for the same
        // payment a no-op instead of a second renewal.
        const renewed = await User.updateOne(
          {
            _id: userId,
            courseEntitlements: { $elemMatch: { course: course._id, razorpayPaymentId: { $ne: razorpayPaymentId } } }
          },
          {
            $set: {
              'courseEntitlements.$.expiresAt': renewalExpiresAt,
              'courseEntitlements.$.razorpayPaymentId': razorpayPaymentId,
              'courseEntitlements.$.amountPaid': finalPrice
            }
          }
        );
        duplicate = renewed.modifiedCount === 0;
        renewal = !duplicate;
      } else {
        // Free renewal (100% coupon) of an existing row, usually an expired
        // one. It used to consume the coupon, save nothing and email an
        // invented end date. Now the new end date is saved; the condition on
        // the current end date makes a racing second request a no-op.
        const existing = await User.findOne(
          { _id: userId, 'courseEntitlements.course': course._id },
          { 'courseEntitlements.$': 1 }
        ).lean();
        const row = existing?.courseEntitlements?.[0] || null;
        const currentExpiry = row ? (row.expiresAt || null) : null;
        if (!row || !currentExpiry) {
          // No dated row: lifetime access, nothing to renew.
          if (consumedPlatform) { await CourseCoupon.updateOne({ _id: coupon._id }, { $inc: { usedCount: -1 } }); invalidateCouponCache(); }
          if (consumedAffiliateId) await courseAffiliate.rollbackAffiliateCoupon(consumedAffiliateId);
          return { status: 409, body: { error: 'You already have access to this course.', code: 'ALREADY_OWNED', alreadyOwned: true } };
        }
        const renewalExpiresAt = extendExpiry(currentExpiry, validityMonths);
        const renewed = await User.updateOne(
          { _id: userId, courseEntitlements: { $elemMatch: { course: course._id, expiresAt: currentExpiry } } },
          { $set: { 'courseEntitlements.$.expiresAt': renewalExpiresAt, 'courseEntitlements.$.amountPaid': 0 } }
        );
        if (!renewed || renewed.modifiedCount === 0) {
          if (consumedPlatform) { await CourseCoupon.updateOne({ _id: coupon._id }, { $inc: { usedCount: -1 } }); invalidateCouponCache(); }
          if (consumedAffiliateId) await courseAffiliate.rollbackAffiliateCoupon(consumedAffiliateId);
          return { status: 409, body: { error: 'Your access was just updated. Please refresh the page and check your courses.' } };
        }
        grantedExpiresAt = renewalExpiresAt;
        renewal = true;
      }
    }

    if (duplicate) {
      if (consumedPlatform) await CourseCoupon.updateOne({ _id: coupon._id }, { $inc: { usedCount: -1 } });
      if (consumedAffiliateId) await courseAffiliate.rollbackAffiliateCoupon(consumedAffiliateId);
      const settled = await settleRedeemedPayment({
        userId, course, razorpayPaymentId, razorpayOrderId, couponCode: effectiveCoupon,
        couponVerified: Boolean(order), originalPaise, tokens
      });
      return settled || PURCHASED(course.courseId, { duplicate: true });
    }

    // Order-backed payments count the coupon use only after this call won the
    // enrolment, so a racing duplicate never counts it twice.
    if (order && effectiveCoupon) {
      const code = String(effectiveCoupon).toUpperCase();
      const platform = await CourseCoupon.findOneAndUpdate(
        { code, isActive: true, $expr: { $lt: ['$usedCount', '$maxUses'] } },
        { $inc: { usedCount: 1 } }
      );
      if (platform) invalidateCouponCache();
      if (!platform) {
        const partnerCoupon = await courseAffiliate.affiliateCouponByCode(effectiveCoupon);
        if (partnerCoupon) await courseAffiliate.consumeAffiliateCoupon(partnerCoupon._id, userId);
      }
    }
  } catch (err) {
    if (consumedPlatform) await CourseCoupon.updateOne({ _id: coupon._id }, { $inc: { usedCount: -1 } });
    if (consumedAffiliateId) await courseAffiliate.rollbackAffiliateCoupon(consumedAffiliateId);
    await releaseLedger();
    throw err;
  }

  const buyer = await User.findById(userId);
  // Receipt / enrolment email. Only the call that won the enrolment or renewal
  // above reaches this line (duplicates returned earlier), and the email is
  // keyed on the payment id, so the browser callback and the Razorpay webhook
  // for the same payment send one email between them.
  transactionalEmails.dispatch(() => transactionalEmails.sendCoursePurchaseEmail({
    user: buyer,
    course,
    amountPaise: amountInPaise,
    originalPaise,
    couponCode: effectiveCoupon,
    paymentId: razorpayPaymentId || null,
    expiresAt: grantedExpiresAt,
    renewal
  }));
  await courseAffiliate.recordVerifiedCourseSale({
    user: buyer,
    course,
    couponCode: effectiveCoupon,
    couponVerified: Boolean(order || consumedAffiliateId),
    razorpayPaymentId,
    razorpayOrderId,
    eligiblePaise: amountInPaise,
    originalPaise,
    tokens
  });

  return PURCHASED(course.courseId, { expiresAt: grantedExpiresAt });
}

// POST /api/users/:userId/purchase
exports.purchaseCourse = async (req, res) => {
  const { userId } = req.params;
  if (!req.user || req.user._id.toString() !== userId) {
    return res.status(403).json({ error: 'Access denied. You can only perform this action for your own account.' });
  }
  try {
    const result = await finalizeCoursePurchase({
      userId,
      courseId: req.body.courseId,
      razorpayPaymentId: req.body.razorpayPaymentId,
      razorpayOrderId: req.body.razorpayOrderId,
      razorpaySignature: req.body.razorpaySignature,
      couponCode: req.body.couponCode,
      req
    });
    return res.status(result.status).json(result.body);
  } catch (err) {
    console.error('purchaseCourse error:', err);
    return res.status(500).json({ error: 'Server error during course purchase activation' });
  }
};

exports.finalizeCoursePurchase = finalizeCoursePurchase;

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