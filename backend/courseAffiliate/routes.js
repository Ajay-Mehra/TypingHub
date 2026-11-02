const express = require('express');
const mongoose = require('mongoose');
const rateLimit = require('express-rate-limit');
const auth = require('../middleware/authMiddleware');
const service = require('./service');
const logic = require('./logic');
const { CourseAffiliateProfile } = require('./models');

const router = express.Router();

// Must precede operational auth/handlers: audit auth never touches lastSeenAt.
router.use('/read-only-audit', require('./readOnlyAudit'));

// A malformed id is a missing record, not a server error.
router.param('id', (req, res, next, id) => {
  if (mongoose.Types.ObjectId.isValid(String(id))) return next();
  return res.status(404).json({ success: false, error: 'Record not found.', message: 'Record not found.' });
});

const abuseLimit = (max, windowMs) => rateLimit({
  windowMs,
  max,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => String(process.env.DISABLE_RATE_LIMIT || '').toLowerCase() === 'true',
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: 'Too many requests. Please try again later.',
      message: 'Too many requests. Please try again later.'
    });
  }
});

function send(res, result, ok = 200) {
  if (result && result.error) {
    return res.status(result.status || 400).json({
      success: false,
      error: result.error,
      message: result.error
    });
  }
  return res.status(ok).json({ success: true, ...(result || {}) });
}

function setReferralCookie(res, token, days) {
  res.cookie('th_cref', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: Math.max(1, days || 30) * 86400000,
    path: '/'
  });
}

function requireAffiliate(req, res, next) {
  auth.verifyUser(req, res, async () => {
    try {
      const profile = await CourseAffiliateProfile.findOne({ userId: req.user._id });
      if (!profile) {
        return res.status(403).json({
          success: false,
          error: 'You do not have permission to access this resource.',
          message: 'You do not have permission to access this resource.'
        });
      }
      req.affiliate = profile;
      return next();
    } catch (err) {
      console.error('course affiliate auth error:', err);
      return res.status(500).json({ success: false, error: 'Server error', message: 'Server error' });
    }
  });
}

router.get('/config', async (req, res) => {
  try {
    res.json({ success: true, ...(await service.publicConfig()) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/terms', async (req, res) => {
  try {
    res.json({ success: true, ...(await service.termsFor()) });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/apply', abuseLimit(5, 60 * 60 * 1000), async (req, res) => {
  try {
    return send(res, await service.submitApplication(req.body || {}), 201);
  } catch (err) {
    console.error('affiliate apply error:', err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/click', abuseLimit(60, 10 * 60 * 1000), async (req, res) => {
  try {
    const result = await service.recordClick(req.body || {});
    if (result && result.error) return send(res, result);
    setReferralCookie(res, result.token, result.cookieDays);
    return res.json({ success: true, token: result.token, expiresAt: result.expiresAt });
  } catch (err) {
    console.error('affiliate click error:', err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/course-requests', abuseLimit(8, 60 * 60 * 1000), auth.verifyUser, async (req, res) => {
  try {
    return send(res, await service.submitCourseRequest({ user: req.user, affiliate: null, body: req.body || {} }), 201);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/course-requests/mine', auth.verifyUser, async (req, res) => {
  try {
    const items = await service.myCourseRequests(req.user);
    return res.json({ success: true, items });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/claim', auth.verifyUser, async (req, res) => {
  try {
    return res.json({ success: true, ...(await service.claimStatus(req.user)) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/claim/start', abuseLimit(5, 60 * 60 * 1000), auth.verifyUser, async (req, res) => {
  try {
    return send(res, await service.startClaim(req.user));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/claim/verify', abuseLimit(15, 60 * 60 * 1000), auth.verifyUser, async (req, res) => {
  try {
    return send(res, await service.verifyClaim(req.user, req.body && req.body.code));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/me', requireAffiliate, async (req, res) => {
  res.json({ success: true, profile: service.presentProfile(req.affiliate), ...(await service.publicConfig()) });
});

router.post('/me/terms', requireAffiliate, async (req, res) => {
  try {
    return send(res, await service.acceptTerms(req.affiliate, req));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.patch('/me', requireAffiliate, async (req, res) => {
  try {
    return send(res, await service.updateOwnProfile(req.affiliate, req.body || {}));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.put('/me/payout-profile', requireAffiliate, async (req, res) => {
  try {
    return send(res, await service.savePayoutProfile(req.affiliate, req.body || {}));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/dashboard', requireAffiliate, async (req, res) => {
  try {
    return res.json({ success: true, ...(await service.dashboardFor(req.affiliate)) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/sales', requireAffiliate, async (req, res) => {
  try {
    return send(res, await service.listAffiliateSales(req.affiliate, req.query));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/courses', requireAffiliate, async (req, res) => {
  try {
    const courses = await service.promotableCourses(req.affiliate);
    return res.json({ success: true, courses });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/links', requireAffiliate, async (req, res) => {
  try {
    return send(res, await service.buildLink(req.affiliate, req.body || {}));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/analytics', requireAffiliate, async (req, res) => {
  try {
    return send(res, await service.affiliateAnalytics(req.affiliate, req.query));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/commissions', requireAffiliate, async (req, res) => {
  try {
    const balances = await service.balancesFor(req.affiliate._id);
    return res.json({ success: true, balances });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/payouts', requireAffiliate, async (req, res) => {
  try {
    return send(res, await service.listPayouts({ ...req.query, affiliateId: req.affiliate._id }, { full: false }));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/payouts', abuseLimit(5, 24 * 60 * 60 * 1000), requireAffiliate, async (req, res) => {
  try {
    return send(res, await service.requestPayout(req.affiliate, req.body || {}), 201);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/course-requests/affiliate', abuseLimit(8, 60 * 60 * 1000), requireAffiliate, async (req, res) => {
  try {
    return send(res, await service.submitCourseRequest({
      user: req.user,
      affiliate: req.affiliate,
      body: req.body || {}
    }), 201);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/statement', requireAffiliate, async (req, res) => {
  try {
    return send(res, await service.monthlyStatement(req.affiliate, req.query.month));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/notifications', requireAffiliate, async (req, res) => {
  try {
    const data = await service.dashboardFor(req.affiliate);
    return res.json({ success: true, notifications: data.notifications });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/notifications/read', requireAffiliate, async (req, res) => {
  try {
    await service.markNotificationsRead('affiliate', req.affiliate._id);
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/reports/:kind', requireAffiliate, async (req, res) => {
  try {
    const file = await service.exportMine(req.affiliate, req.params.kind);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${file.filename}"`);
    return res.send(file.body);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/webhooks/razorpay', async (req, res) => {
  const userController = require('../controllers/userController');
  const check = service.verifyWebhook(req);
  if (!check.ok) return res.status(check.status).json({ success: false, error: check.error });
  const eventId = String(req.get('x-razorpay-event-id') || '');
  if (!eventId) return res.status(400).json({ success: false, error: 'Missing webhook event id.' });
  let leaseToken;
  try {
    const claim = await service.claimWebhook(eventId, req.body && req.body.event);
    if (claim.duplicate) return res.json({ success: true, duplicate: true });
    if (claim.busy) return res.status(503).json({ success: false, error: 'Webhook still processing. Retry delivery.' });
    leaseToken = claim.leaseToken;
    const completed = async (body) => {
      await service.completeWebhook(eventId, leaseToken);
      return res.json(body);
    };
    const event = req.body && req.body.event;
    if (event === 'payment.captured') {
      const payment = req.body.payload && req.body.payload.payment && req.body.payload.payment.entity;
      if (!payment || !payment.order_id) return await completed({ success: true, ignored: true });
      // Read user/course/coupon from the order this server created, never from
      // payment notes: Razorpay does not copy order notes onto the payment, and
      // checkout notes can be set by the browser.
      const order = await service.fetchCourseOrder(payment.order_id);
      if (!order) throw new Error('Payment order could not be verified; retry delivery.');
      const notes = (order && order.notes) || {};
      if (notes.purpose !== 'typinghub_course') return await completed({ success: true, ignored: true });
      const result = await userController.finalizeCoursePurchase({
        userId: notes.userId,
        courseId: notes.courseId,
        razorpayPaymentId: payment.id,
        razorpayOrderId: payment.order_id,
        couponCode: notes.couponCode || '',
        trustedPayment: payment,
        trustedOrder: order
      });
      if (result.status >= 500) {
        await service.releaseWebhook(eventId, leaseToken);
        return res.status(500).json(result.body);
      }
      return await completed({ success: result.status < 400, ...result.body });
    }
    if (event === 'refund.processed') {
      const refund = req.body.payload && req.body.payload.refund && req.body.payload.refund.entity;
      if (refund && refund.payment_id) {
        await service.recordRefundEvent({
          paymentId: refund.payment_id,
          amountPaise: refund.amount,
          reference: refund.id
        });
        // Tell the student. Course payments only (looked up through the
        // entitlement), once per Razorpay refund id, in the background.
        const transactionalEmails = require('../utils/transactionalEmails');
        transactionalEmails.dispatch(() => transactionalEmails.sendCourseRefundEmail({
          paymentId: refund.payment_id,
          amountPaise: refund.amount,
          refundId: refund.id
        }));
      }
      return await completed({ success: true });
    }
    return await completed({ success: true, ignored: true });
  } catch (err) {
    console.error('course affiliate webhook error:', err);
    try { await service.releaseWebhook(eventId, leaseToken); }
    catch (releaseError) { console.error('Webhook lease release failed; it will expire for retry.'); }
    return res.status(500).json({ success: false, error: 'Webhook processing failed' });
  }
});

router.use('/super', auth.verifySuperAdmin);

router.get('/super/overview', async (req, res) => {
  try {
    return send(res, await service.adminOverview(req.query));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/super/settings', async (req, res) => {
  try {
    res.json({ success: true, ...(await service.publicConfig()) });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.patch('/super/settings', async (req, res) => {
  try {
    return send(res, await service.updateSettings(req.admin, req.body || {}));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/super/applications', async (req, res) => {
  try {
    return send(res, await service.listApplications(req.query));
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/super/applications/:id/approve', async (req, res) => {
  try {
    return send(res, await service.approveApplication(req.admin, req.params.id, req.body || {}));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/super/applications/:id/reject', async (req, res) => {
  try {
    return send(res, await service.rejectApplication(req.admin, req.params.id, req.body || {}));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/super/affiliates', async (req, res) => {
  try {
    return send(res, await service.listProfiles(req.query));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/super/affiliates', async (req, res) => {
  try {
    return send(res, await service.createAffiliate(req.admin, req.body || {}), 201);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.patch('/super/affiliates/:id', async (req, res) => {
  try {
    return send(res, await service.updateAffiliateAdmin(req.admin, req.params.id, req.body || {}));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/super/affiliates/:id/suspend', async (req, res) => {
  try {
    return send(res, await service.setAffiliateStatus(req.admin, req.params.id, 'suspended', req.body && req.body.notes));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/super/affiliates/:id/reactivate', async (req, res) => {
  try {
    return send(res, await service.setAffiliateStatus(req.admin, req.params.id, 'active', req.body && req.body.notes));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/super/affiliates/:id/link-account', async (req, res) => {
  try {
    return send(res, await service.adminLinkAccount(req.admin, req.params.id));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/super/affiliates/:id/pair-rate', async (req, res) => {
  try {
    return send(res, await service.setPairRate(req.admin, req.params.id, req.body || {}));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/super/courses', async (req, res) => {
  try {
    const courses = await service.listCourseConfigs();
    return res.json({ success: true, courses });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.put('/super/courses', async (req, res) => {
  try {
    return send(res, await service.setCourseAffiliateConfig(req.admin, req.body || {}));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/super/course-performance', async (req, res) => {
  try {
    return send(res, await service.adminCoursePerformance(req.query));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/super/coupons', async (req, res) => {
  try {
    return send(res, await service.listCoupons(req.query));
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.put('/super/coupons', async (req, res) => {
  try {
    return send(res, await service.upsertCoupon(req.admin, req.body || {}));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/super/sales', async (req, res) => {
  try {
    return send(res, await service.listAdminSales(req.query));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/super/sales/:id/refund', async (req, res) => {
  try {
    const amountPaise = req.body.amountPaise != null
      ? req.body.amountPaise
      : logic.rupeesToPaise(req.body.amountRupees);
    return send(res, await service.applySaleRefund({
      saleId: req.params.id,
      amountPaise,
      reference: req.body.reference,
      admin: req.admin
    }));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/super/adjustments', async (req, res) => {
  try {
    return send(res, await service.manualAdjustment(req.admin, req.body || {}), 201);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/super/payouts', async (req, res) => {
  try {
    return send(res, await service.listPayouts(req.query, { full: true }));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/super/payouts/:id', async (req, res) => {
  try {
    return send(res, await service.markPayout(req.admin, req.params.id, req.body || {}));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/super/demands', async (req, res) => {
  try {
    return send(res, await service.listDemands(req.query));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/super/demands/:id', async (req, res) => {
  try {
    return send(res, await service.demandDetail(req.params.id));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.patch('/super/demands/:id', async (req, res) => {
  try {
    return send(res, await service.updateDemand(req.admin, req.params.id, req.body || {}));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/super/demands/merge', async (req, res) => {
  try {
    return send(res, await service.mergeDemands(req.admin, req.body || {}));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/super/audit', async (req, res) => {
  try {
    return send(res, await service.listAudit(req.query));
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/super/flags', async (req, res) => {
  try {
    return send(res, await service.listFlags(req.query));
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/super/flags/:id/review', async (req, res) => {
  try {
    return send(res, await service.reviewFlag(req.admin, req.params.id));
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/super/notifications', async (req, res) => {
  try {
    const overview = await service.adminOverview({ range: 'today' });
    return res.json({ success: true, notifications: overview.notifications || [] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/super/notifications/read', async (req, res) => {
  try {
    await service.markNotificationsRead('super_admin');
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.get('/super/reports/:kind', async (req, res) => {
  try {
    const file = await service.exportAdmin(req.params.kind, req.query);
    if (file.error) return send(res, file);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${file.filename}"`);
    return res.send(file.body);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

module.exports = router;
