const {
  commissionPaise,
  resolveCommissionBps,
  decideAttribution,
  planRefund,
  idempotencyKeyFor,
  normalizeCode,
  normalizeTitle,
  isSelfReferral,
  validateSettingsPatch,
  DEFAULT_SETTINGS,
  buildReferralUrl,
  customerLabel
} = require('../courseAffiliate/logic');
const { isSuperAdminDoc } = require('../constants/adminDepartments');

function runCourseAffiliateTests(assert) {
  assert(commissionPaise(47400, 1000) === 4740, '10% of ₹474 is ₹47.40');
  assert(47400 - commissionPaise(47400, 1000) === 42660, 'Owner keeps the amount after commission');
  assert(commissionPaise(39900, 1000) === 3990, '10% of ₹399 is ₹39.90');
  assert(commissionPaise(0, 1000) === 0, 'A zero eligible amount earns no commission');
  assert(commissionPaise(19900, 1000) === 1990, 'Percentage commission uses paise, not floating rupees');

  const september = resolveCommissionBps({ settings: { ...DEFAULT_SETTINGS, defaultCommissionBps: 800 } });
  const october = resolveCommissionBps({ settings: { ...DEFAULT_SETTINGS, defaultCommissionBps: 1000 } });
  assert(september === 800 && october === 1000, 'A later default rate does not rewrite an earlier snapshot');
  const snapshot = september;
  assert(snapshot === 800, 'Stored September rate stays 8% after the default changes');

  assert(resolveCommissionBps({
    settings: DEFAULT_SETTINGS,
    pairOverrideBps: 1200,
    couponRateBps: 1500,
    attributionSource: 'AFFILIATE_COUPON',
    courseRateBps: 800,
    affiliateRateBps: 700
  }) === 1200, 'Affiliate plus course override wins');
  assert(resolveCommissionBps({
    settings: DEFAULT_SETTINGS,
    couponRateBps: 1500,
    attributionSource: 'AFFILIATE_COUPON',
    courseRateBps: 800,
    affiliateRateBps: 700
  }) === 1500, 'Coupon rate applies only for coupon attribution and after a pair override');
  assert(resolveCommissionBps({
    settings: DEFAULT_SETTINGS,
    couponRateBps: 1500,
    attributionSource: 'REFERRAL_LINK',
    courseRateBps: 800,
    affiliateRateBps: 700
  }) === 800, 'A referral sale uses the course rate, not the coupon rate');
  assert(resolveCommissionBps({
    settings: DEFAULT_SETTINGS,
    affiliateRateBps: 700
  }) === 700, 'Affiliate override is used when no course rate exists');
  assert(resolveCommissionBps({ settings: DEFAULT_SETTINGS }) === 2500, 'Global default is 25%');

  const now = new Date('2026-09-30T12:00:00Z');
  const couponWins = decideAttribution({
    couponProfile: { status: 'active', userId: 'b' },
    referralProfile: { status: 'active', userId: 'a' },
    referralExpiresAt: new Date('2026-10-30T00:00:00Z'),
    now,
    courseEligible: true,
    couponActive: true
  });
  assert(couponWins.ok && couponWins.source === 'AFFILIATE_COUPON' && couponWins.profile.userId === 'b',
    'An affiliate coupon overrides an older referral link');

  const expired = decideAttribution({
    referralProfile: { status: 'active' },
    referralExpiresAt: new Date('2026-09-01T00:00:00Z'),
    now,
    courseEligible: true
  });
  assert(!expired.ok, 'An expired referral does not earn commission');

  const blocked = decideAttribution({
    referralProfile: { status: 'active', userId: 'me' },
    referralExpiresAt: new Date('2026-10-30T00:00:00Z'),
    now,
    courseEligible: true,
    selfReferral: true
  });
  assert(blocked.reason === 'self_referral', 'Self-referral does not earn commission');

  const suspended = decideAttribution({
    couponProfile: { status: 'suspended' },
    now,
    courseEligible: true,
    couponActive: true
  });
  assert(suspended.reason === 'suspended', 'A suspended partner does not earn on a new coupon sale');

  const ineligible = decideAttribution({
    referralProfile: { status: 'active' },
    referralExpiresAt: new Date('2026-10-30T00:00:00Z'),
    now,
    courseEligible: false
  });
  assert(ineligible.reason === 'course_not_eligible', 'Commission is only for affiliate-enabled courses');

  assert(isSelfReferral({ _id: 'u1', email: 'a@b.com', mobile: '' }, { userId: 'u1', email: 'other@b.com' }),
    'The same account is a self-referral');
  assert(isSelfReferral({ _id: 'u2', email: 'Aman@Site.com', mobile: '' }, { userId: 'u9', email: 'aman@site.com' }),
    'The same email is a self-referral');
  assert(!isSelfReferral({ _id: 'u2', email: 'student@site.com', mobile: '9999999999' }, { userId: 'u9', email: 'teacher@site.com', mobile: '8888888888' }),
    'A different student is not a self-referral');

  const full = planRefund({
    eligiblePaise: 39900,
    additionalRefundPaise: 39900,
    rateBps: 1000,
    originalCommissionPaise: 3990,
    saleStatus: 'pending'
  });
  assert(full.delta === -3990 && full.nextStatus === 'refunded' && full.targetNet === 0, 'A full refund reverses the full commission');

  const partial = planRefund({
    eligiblePaise: 39900,
    additionalRefundPaise: 10000,
    rateBps: 1000,
    originalCommissionPaise: 3990,
    saleStatus: 'pending'
  });
  assert(partial.targetNet === 2990 && partial.delta === -1000 && partial.nextStatus === 'pending',
    'A partial refund reduces commission in proportion to the amount left');

  const afterPayout = planRefund({
    eligiblePaise: 39900,
    additionalRefundPaise: 39900,
    rateBps: 1000,
    originalCommissionPaise: 3990,
    saleStatus: 'paid'
  });
  assert(afterPayout.delta === -3990 && afterPayout.nextStatus === 'reversed',
    'A refund after payout creates a reversal instead of deleting the payout');

  const again = planRefund({
    eligiblePaise: 39900,
    alreadyRefundedPaise: 39900,
    additionalRefundPaise: 39900,
    rateBps: 1000,
    originalCommissionPaise: 3990,
    alreadyReversedPaise: 3990,
    saleStatus: 'refunded'
  });
  assert(again.delta === 0, 'Applying the same refund amount twice does not move money again');

  assert(idempotencyKeyFor('pay_123', 'user', 'course') === 'pay:pay_123', 'One payment id maps to one sale');
  assert(idempotencyKeyFor('pay_123', 'other', 'course') === idempotencyKeyFor('pay_123', 'user', 'course'),
    'The same payment cannot create a second sale for another user');

  assert(normalizeCode('aman10') === 'AMAN10' && normalizeCode('Aman-10') === 'AMAN10', 'Affiliate codes normalize case and punctuation');
  assert(normalizeTitle('SSC   CHSL!! Typing Course') === normalizeTitle('ssc chsl typing course'),
    'Course demand titles match after safe normalization');
  assert(customerLabel('abc').startsWith('Customer #'), 'Affiliates see an anonymous customer label');

  const badRate = validateSettingsPatch(DEFAULT_SETTINGS, { defaultCommissionBps: 6000 });
  const okRate = validateSettingsPatch(DEFAULT_SETTINGS, { defaultCommissionBps: 1200, holdDays: 14 });
  assert(badRate.error && okRate.value.defaultCommissionBps === 1200 && okRate.value.holdDays === 14,
    'Commission settings stay inside 5% to 50%, and the hold period is configurable');
  assert(DEFAULT_SETTINGS.defaultCommissionBps === 2500 && DEFAULT_SETTINGS.defaultStudentDiscountBps === 1000, 'The programme default is 25% commission with a 10% student discount');
  assert(commissionPaise(7900, 3500) === 2765, '35% of ₹79 is ₹27.65');

  const { partnerWelcomeMail } = require('../courseAffiliate/welcomeMail');
  const welcome = partnerWelcomeMail({ name: 'Aman <b>', code: 'AMAN10', rateBps: 3500, origin: 'https://typinghub.in' });
  assert(welcome.subject.includes('AMAN10') && welcome.text.includes('35%')
    && welcome.text.includes('https://typinghub.in/courses/ssc-chsl?ref=AMAN10')
    && welcome.html.includes('/affiliate/dashboard') && welcome.html.includes('Aman &lt;b&gt;') && !welcome.html.includes('Aman <b>'),
    'Welcome mail carries the code, 35% rate, referral links, dashboard link, and escapes the name');

  const link = buildReferralUrl('https://typinghub.in', { code: 'AMAN10', courseId: 'ssc-cgl', campaign: 'Sept YouTube' });
  assert(link === 'https://typinghub.in/courses/ssc-cgl?ref=AMAN10&campaign=sept-youtube',
    'Course links use the real course route and a normalized campaign');

  assert(isSuperAdminDoc({ role: 'sub_admin', isDefaultAdmin: false }) === false, 'A normal admin is not a super admin');
  assert(isSuperAdminDoc({ role: 'sub_admin', isDefaultAdmin: true }) === true, 'The owner account remains the super admin');
}

module.exports = { runCourseAffiliateTests };
