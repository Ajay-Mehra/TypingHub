const mongoose = require('mongoose');
const Razorpay = require('razorpay');
const User = require('../models/User');
const Course = require('../models/Course');
const { publicError } = require('../utils/safeError');
const {
  flattenUserPurchases,
  decideGrant,
  applyGrant,
  escapeRegex,
  alreadyHasAccessMessage
} = require('../utils/coursePurchaseAdmin');

const fail = (res, status, message) => res.status(status).json({
  success: false,
  error: message,
  message
});

const resolveCourse = async (rawCourseId) => {
  if (!rawCourseId) return null;
  const value = String(rawCourseId);
  if (mongoose.Types.ObjectId.isValid(value)) {
    const byId = await Course.findById(value);
    if (byId) return byId;
  }
  return Course.findOne({ courseId: value });
};

const findStudent = async (identifier) => {
  const raw = String(identifier || '').trim();
  if (!raw) return null;

  if (mongoose.Types.ObjectId.isValid(raw) && String(new mongoose.Types.ObjectId(raw)) === raw) {
    const byId = await User.findById(raw);
    if (byId) return byId;
  }

  const or = [{ email: raw.toLowerCase() }];
  const mobileDigits = raw.replace(/\D/g, '');
  if (mobileDigits.length >= 10) {
    const last10 = mobileDigits.slice(-10);
    or.push({ mobile: raw }, { mobile: mobileDigits }, { mobile: last10 });
  } else if (raw) {
    or.push({ mobile: raw });
  }

  return User.findOne({ $or: or });
};

const assertPaymentUnused = async (razorpayPaymentId, userId, courseId) => {
  const holder = await User.findOne({
    'courseEntitlements.razorpayPaymentId': razorpayPaymentId
  }).select('_id courseEntitlements');
  if (!holder) return;

  const used = (holder.courseEntitlements || []).find(
    (entry) => entry && entry.razorpayPaymentId === razorpayPaymentId
  );
  const sameUser = String(holder._id) === String(userId);
  const sameCourse = used && String(used.course) === String(courseId);
  if (!sameUser || !sameCourse) {
    const err = new Error('This payment has already been used to unlock a course.');
    err.status = 409;
    throw err;
  }
};

const verifyCapturedPayment = async (razorpayPaymentId) => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return null;
  if (!String(razorpayPaymentId).startsWith('pay_')) return null;

  const rzp = new Razorpay({ key_id: keyId, key_secret: keySecret });
  const payment = await rzp.payments.fetch(razorpayPaymentId);
  if (!payment || payment.status !== 'captured') {
    const err = new Error('Payment has not been captured successfully.');
    err.status = 400;
    throw err;
  }
  return payment;
};

exports.listCoursePurchases = async (req, res) => {
  try {
    const q = String(req.query.q || '').trim().slice(0, 80);
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const courseFilter = String(req.query.courseId || '').trim();

    const match = {
      $or: [
        { 'courseEntitlements.0': { $exists: true } },
        { 'purchasedCourses.0': { $exists: true } }
      ]
    };

    if (q) {
      const escaped = escapeRegex(q);
      match.$and = [{
        $or: [
          { email: new RegExp(escaped, 'i') },
          { name: new RegExp(escaped, 'i') },
          { mobile: new RegExp(escaped, 'i') },
          { 'courseEntitlements.razorpayPaymentId': q }
        ]
      }];
    }

    const users = await User.find(match)
      .select('name email mobile purchasedCourses courseEntitlements')
      .populate('purchasedCourses', 'courseId title discountedPrice')
      .populate('courseEntitlements.course', 'courseId title discountedPrice')
      .lean();

    let rows = users.flatMap((user) => flattenUserPurchases(user));
    if (courseFilter) {
      rows = rows.filter((row) => row.courseId === courseFilter || row.courseMongoId === courseFilter);
    }
    rows.sort((a, b) => {
      const left = a.purchasedAt ? new Date(a.purchasedAt).getTime() : 0;
      const right = b.purchasedAt ? new Date(b.purchasedAt).getTime() : 0;
      return right - left;
    });

    const total = rows.length;
    const start = (page - 1) * limit;
    res.json({
      success: true,
      purchases: rows.slice(start, start + limit),
      total,
      page,
      limit
    });
  } catch (err) {
    console.error('listCoursePurchases error:', err);
    return fail(res, 500, publicError(err, 'Server error fetching purchases'));
  }
};

exports.grantCourseAccess = async (req, res) => {
  try {
    const identifier = String(req.body.identifier || req.body.email || req.body.mobile || '').trim();
    const courseRaw = req.body.courseId || req.body.courseMongoId;
    const grantNote = String(req.body.grantNote || '').trim().slice(0, 200);
    const razorpayPaymentId = String(req.body.razorpayPaymentId || '').trim() || null;
    const requestedMonths = Number(req.body.validityMonths);

    if (!identifier) {
      return fail(res, 400, 'Student email or mobile is required');
    }
    if (!courseRaw) {
      return fail(res, 400, 'Course is required');
    }
    if (!razorpayPaymentId && grantNote.length < 8) {
      return fail(res, 400, 'Payment ID or a grant note (at least 8 characters) is required');
    }

    const course = await resolveCourse(courseRaw);
    if (!course) {
      return fail(res, 404, 'Course not found');
    }

    const user = await findStudent(identifier);
    if (!user) {
      return fail(res, 404, 'Student not found');
    }

    const now = new Date();
    const decision = decideGrant(user, course, now.getTime());
    if (
      decision.action === 'already-legacy'
      || decision.action === 'already-lifetime'
      || decision.action === 'already-live'
    ) {
      return res.json({
        success: true,
        action: decision.action,
        expiresAt: decision.entitlement?.expiresAt || null,
        message: alreadyHasAccessMessage(decision.action)
      });
    }

    const validityMonths = Number.isFinite(requestedMonths) && requestedMonths >= 1 && requestedMonths <= 36
      ? Math.floor(requestedMonths)
      : (Number(course.validityMonths) > 0 ? Number(course.validityMonths) : 12);

    let amountPaid = Number(req.body.amountPaid);
    if (!Number.isFinite(amountPaid) || amountPaid < 0) {
      amountPaid = 0;
    }

    if (razorpayPaymentId) {
      await assertPaymentUnused(razorpayPaymentId, user._id, course._id);
      try {
        const payment = await verifyCapturedPayment(razorpayPaymentId);
        if (payment && Number.isFinite(Number(payment.amount))) {
          amountPaid = Number(payment.amount) / 100;
        }
      } catch (err) {
        if (err.status) return fail(res, err.status, err.message);
        console.error('Razorpay grant verification error:', err);
        return fail(res, 400, 'Failed to verify payment with Razorpay.');
      }
    }

    const result = applyGrant({
      user,
      course,
      decision,
      validityMonths,
      now,
      paymentId: razorpayPaymentId,
      amountPaid,
      grantNote: grantNote || null,
      admin: req.admin
    });

    if (result.mutated) {
      await user.save();
    }

    const message = result.action === 'extend'
      ? 'Expired access was extended. The student was not charged again.'
      : 'Access granted. The student was not charged again.';

    return res.json({
      success: true,
      action: result.action,
      expiresAt: result.expiresAt,
      message
    });
  } catch (err) {
    if (err.status) return fail(res, err.status, err.message);
    console.error('grantCourseAccess error:', err);
    return fail(res, 500, publicError(err, 'Server error granting course access'));
  }
};
