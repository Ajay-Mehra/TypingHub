/**
 * Pure course-affiliate rules. No database, no I/O.
 * Money is integer paise. Commission rates are basis points (10% = 1000).
 */

const ABS_MIN_BPS = 500;
const ABS_MAX_BPS = 5000;
const HOLD_DAY_OPTIONS = [3, 7, 14, 30];
const IST_OFFSET_MS = Math.round(5.5 * 60 * 60 * 1000);
const TERMS_VERSION = '2026-09-30';

const PARTNER_TYPES = [
  'teacher',
  'youtuber',
  'coaching',
  'telegram',
  'instagram',
  'typing_teacher',
  'exam_educator',
  'website',
  'other'
];

const COURSE_PAGE_SLUGS = new Set([
  'ssc-cgl', 'ssc-chsl', 'rrb-ntpc', 'complete-typing-course',
  'junior-court-assistant', 'junior-assistant', 'superintendent',
  'up-police', 'bihar-police', 'aiims-crc', 'allahabad-high-court',
  'delhi-police-hcm', 'epfo-ssa', 'kvs-nvs', 'mp-cpct', 'banking-exam',
  'capf-hcm', 'dsssb-jja', 'dsssb-ldc', 'hprca-clerk',
  'hp-court-clerk', 'telangana-court-typist', 'ap-court-typist', 'csir-jsa',
  'emrs-jsa', 'wbpsc-clerkship', 'rsmssb-ldc', 'upsssc-ja',
  'psssb-clerk', 'district-court', 'delhi-high-court', 'patna-high-court',
  'rajasthan-high-court', 'punjab-haryana-high-court', 'bombay-high-court',
  'mp-high-court', 'uksssc-ja', 'mp-police-asi', 'bssc-inter-level', 'agniveer-clerk'
]);

const DEFAULT_SETTINGS = {
  programEnabled: true,
  applicationsEnabled: true,
  studentCourseRequestsEnabled: true,
  affiliateCourseRequestsEnabled: true,
  defaultCommissionBps: 2500,
  // Student discount put on each new partner coupon (0 = none).
  defaultStudentDiscountBps: 1000,
  minCommissionBps: ABS_MIN_BPS,
  maxCommissionBps: ABS_MAX_BPS,
  attributionWindowDays: 30,
  holdDays: 7,
  minimumPayoutPaise: 50000,
  selfReferralAllowed: false,
  partnershipEmail: '',
  termsVersion: TERMS_VERSION
};

function truncInt(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.trunc(n);
}

function rupeesToPaise(rupees) {
  const n = Number(rupees);
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100);
}

function commissionPaise(eligiblePaise, rateBps) {
  const base = Math.max(0, truncInt(eligiblePaise) || 0);
  const rate = truncInt(rateBps) || 0;
  if (base === 0 || rate <= 0) return 0;
  return Math.round((base * rate) / 10000);
}

function bpsToLabel(bps) {
  const n = (truncInt(bps) || 0) / 100;
  if (Number.isInteger(n)) return String(n);
  return n.toFixed(2).replace(/0$/, '').replace(/\.$/, '');
}

function normalizeCode(value) {
  return String(value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function isValidAffiliateCode(code) {
  return /^[A-Z0-9]{4,16}$/.test(code);
}

function normalizeTitle(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, 140);
}

function normalizeCampaign(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(value));
}

function validMobile(value) {
  return /^[0-9]{10}$/.test(String(value || '').replace(/\D/g, '').slice(-10))
    && String(value || '').replace(/\D/g, '').length >= 10
    && String(value || '').replace(/\D/g, '').slice(-10).length === 10;
}

function mobileDigits(value) {
  const digits = String(value || '').replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : '';
}

function clampCommissionBps(bps, settings = DEFAULT_SETTINGS) {
  const min = truncInt(settings.minCommissionBps) ?? ABS_MIN_BPS;
  const max = truncInt(settings.maxCommissionBps) ?? ABS_MAX_BPS;
  const n = truncInt(bps);
  if (n == null) return null;
  if (n < min || n > max) return null;
  return n;
}

function inAbsoluteCommissionRange(bps) {
  const n = truncInt(bps);
  return n != null && n >= ABS_MIN_BPS && n <= ABS_MAX_BPS;
}

/**
 * 1. Affiliate + course override
 * 2. Coupon rate, only when the sale is attributed by that affiliate coupon
 * 3. Course affiliate rate
 * 4. Affiliate default override
 * 5. Global default
 * The returned rate is snapshotted onto the sale. Later setting changes do not apply.
 */
function resolveCommissionBps({
  settings = DEFAULT_SETTINGS,
  pairOverrideBps = null,
  couponRateBps = null,
  attributionSource = null,
  courseRateBps = null,
  affiliateRateBps = null
} = {}) {
  if (inAbsoluteCommissionRange(pairOverrideBps)) return truncInt(pairOverrideBps);
  if (attributionSource === 'AFFILIATE_COUPON' && inAbsoluteCommissionRange(couponRateBps)) {
    return truncInt(couponRateBps);
  }
  if (inAbsoluteCommissionRange(courseRateBps)) return truncInt(courseRateBps);
  if (inAbsoluteCommissionRange(affiliateRateBps)) return truncInt(affiliateRateBps);
  return inAbsoluteCommissionRange(settings.defaultCommissionBps)
    ? truncInt(settings.defaultCommissionBps)
    : DEFAULT_SETTINGS.defaultCommissionBps;
}

function decideAttribution({
  couponProfile = null,
  referralProfile = null,
  referralExpiresAt = null,
  now = new Date(),
  courseEligible = false,
  referralAllowed = true,
  couponAllowed = true,
  couponActive = false,
  selfReferral = false,
  selfReferralAllowed = false
} = {}) {
  if (!courseEligible) return { ok: false, reason: 'course_not_eligible' };

  const couponOk = Boolean(
    couponActive && couponAllowed && couponProfile && couponProfile.status === 'active'
  );
  const referralLive = referralExpiresAt && new Date(referralExpiresAt).getTime() > new Date(now).getTime();
  const referralOk = Boolean(
    referralAllowed && referralLive && referralProfile && referralProfile.status === 'active'
  );

  let profile = null;
  let source = null;
  if (couponOk) {
    profile = couponProfile;
    source = 'AFFILIATE_COUPON';
  } else if (referralOk) {
    profile = referralProfile;
    source = 'REFERRAL_LINK';
  } else if (couponProfile && couponProfile.status === 'suspended') {
    return { ok: false, reason: 'suspended', profile: couponProfile };
  } else if (referralProfile && referralProfile.status === 'suspended') {
    return { ok: false, reason: 'suspended', profile: referralProfile };
  } else {
    return { ok: false, reason: 'no_valid_attribution' };
  }

  if (selfReferral && !selfReferralAllowed) {
    return { ok: false, reason: 'self_referral', profile, source };
  }
  return { ok: true, profile, source };
}

function isSelfReferral(user, affiliate) {
  if (!user || !affiliate) return false;
  if (affiliate.userId && user._id && String(affiliate.userId) === String(user._id)) return true;
  const userEmail = normalizeEmail(user.email);
  const affiliateEmail = normalizeEmail(affiliate.email);
  if (userEmail && affiliateEmail && userEmail === affiliateEmail) return true;
  const userMobile = mobileDigits(user.mobile);
  const affiliateMobile = mobileDigits(affiliate.mobile);
  return Boolean(userMobile && affiliateMobile && userMobile === affiliateMobile);
}

function planRefund({
  eligiblePaise,
  alreadyRefundedPaise = 0,
  additionalRefundPaise = 0,
  rateBps,
  originalCommissionPaise,
  alreadyReversedPaise = 0,
  saleStatus
}) {
  const eligible = Math.max(0, truncInt(eligiblePaise) || 0);
  const add = Math.max(0, truncInt(additionalRefundPaise) || 0);
  const nextRefunded = Math.min(eligible, Math.max(0, truncInt(alreadyRefundedPaise) || 0) + add);
  const remaining = Math.max(0, eligible - nextRefunded);
  const targetNet = commissionPaise(remaining, rateBps);
  const original = Math.max(0, truncInt(originalCommissionPaise) || 0);
  const reversed = Math.max(0, truncInt(alreadyReversedPaise) || 0);
  const currentNet = original - reversed;
  const delta = targetNet - currentNet;
  const nextReversed = original - targetNet;
  let nextStatus = saleStatus;
  if (remaining === 0 && original > 0) {
    nextStatus = saleStatus === 'paid' || saleStatus === 'reversed' ? 'reversed' : 'refunded';
  }
  return { nextRefunded, remaining, targetNet, currentNet, delta, nextReversed, nextStatus };
}

function idempotencyKeyFor(paymentId, userId, courseId) {
  const payment = String(paymentId || '').trim();
  if (payment) return `pay:${payment}`;
  return `free:${userId}:${courseId}`;
}

function customerLabel(userId) {
  const hex = String(userId || '').replace(/[^a-f0-9]/gi, '').slice(-6) || '0000';
  const n = parseInt(hex, 16) % 10000;
  return `Customer #${String(n).padStart(4, '0')}`;
}

function orderLabel(paymentId, saleId) {
  const raw = String(paymentId || saleId || '').replace(/[^a-z0-9]/gi, '').toUpperCase();
  return `THC${raw.slice(-8) || 'COURSE'}`;
}

function collectAttributionTokens(req, extra) {
  const found = [];
  const push = (value) => {
    const token = String(value || '').trim().toLowerCase();
    if (/^[a-f0-9]{32}$/.test(token) && !found.includes(token)) found.push(token);
  };
  if (Array.isArray(extra)) extra.forEach(push);
  else push(extra);
  if (req) {
    push(req.cookies && req.cookies.th_cref);
    const header = req.headers ? (req.headers['x-course-ref'] || req.headers['X-Course-Ref']) : '';
    push(header);
    push(req.body && req.body.attributionToken);
  }
  return found;
}

function istParts(date) {
  const shifted = new Date(date.getTime() + IST_OFFSET_MS);
  return {
    y: shifted.getUTCFullYear(),
    m: shifted.getUTCMonth(),
    d: shifted.getUTCDate()
  };
}

function istStart(year, month, day) {
  return new Date(Date.UTC(year, month, day) - IST_OFFSET_MS);
}

function resolveRange(preset, from, to, now = new Date()) {
  const { y, m, d } = istParts(now);
  const startToday = istStart(y, m, d);
  const startTomorrow = istStart(y, m, d + 1);
  switch (preset) {
    case 'today':
      return { from: startToday, to: startTomorrow };
    case 'yesterday':
      return { from: istStart(y, m, d - 1), to: startToday };
    case '7d':
      return { from: new Date(now.getTime() - 7 * 86400000), to: now };
    case '30d':
      return { from: new Date(now.getTime() - 30 * 86400000), to: now };
    case 'this_month':
      return { from: istStart(y, m, 1), to: startTomorrow };
    case 'last_month':
      return { from: istStart(y, m - 1, 1), to: istStart(y, m, 1) };
    case 'custom': {
      const start = new Date(from);
      const end = new Date(to);
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
        return { error: 'Invalid date range' };
      }
      return { from: start, to: end };
    }
    case 'lifetime':
    default:
      return { from: null, to: null };
  }
}

function rangeMatch(range, field = 'purchasedAt') {
  if (!range || (!range.from && !range.to)) return {};
  const clause = {};
  if (range.from) clause.$gte = range.from;
  if (range.to) clause.$lt = range.to;
  return { [field]: clause };
}

function buildReferralUrl(origin, { code, courseId, campaign } = {}) {
  const base = String(origin || 'https://typinghub.in').replace(/\/$/, '');
  const slug = String(courseId || '');
  const pageSlug = slug === 'supreme-court' ? 'junior-court-assistant' : slug;
  const path = pageSlug && COURSE_PAGE_SLUGS.has(pageSlug) ? `/courses/${pageSlug}` : '/typing-course';
  const url = new URL(path, `${base}/`);
  if (slug && !COURSE_PAGE_SLUGS.has(pageSlug)) url.searchParams.set('course', slug);
  if (code) url.searchParams.set('ref', code);
  const camp = normalizeCampaign(campaign);
  if (camp) url.searchParams.set('campaign', camp);
  return url.toString();
}

function maskUpi(upi) {
  const value = String(upi || '');
  const at = value.indexOf('@');
  if (at < 1) return value ? '••••' : '';
  return `${value.slice(0, 2)}•••${value.slice(at)}`;
}

function maskAccount(account) {
  const digits = String(account || '').replace(/\s/g, '');
  if (!digits) return '';
  return `••••${digits.slice(-4)}`;
}

function csvCell(value) {
  const raw = String(value == null ? '' : value);
  // Actual numeric amounts remain numbers in spreadsheets (including refund
  // debits). Text that could be interpreted as a formula stays escaped.
  const numeric = typeof value === 'number' && Number.isFinite(value);
  const safe = !numeric && /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

function pageParams(query = {}) {
  const page = Math.max(1, truncInt(query.page) || 1);
  const limit = Math.min(50, Math.max(1, truncInt(query.limit) || 20));
  return { page, limit, skip: (page - 1) * limit };
}

function escapeRegex(value) {
  return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function plainText(value, max) {
  return String(value || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function safeUrl(value) {
  const raw = plainText(value, 300);
  if (!raw) return '';
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
    return url.toString().slice(0, 300);
  } catch (err) {
    return '';
  }
}

function partnershipEmail(settings = {}) {
  return String(
    settings.partnershipEmail
    || process.env.PARTNERSHIP_EMAIL
    || process.env.CONTACT_INBOX
    // The visible sender (support@typinghub.in), never a raw 'Name <gmail>' value.
    || require('../utils/mailer').senderAddress()
    || ''
  ).trim();
}

function programEnabled(settings) {
  const env = String(process.env.AFFILIATE_PROGRAM_ENABLED || '').trim().toLowerCase();
  if (env === 'false' || env === '0' || env === 'off') return false;
  if (env === 'true' || env === '1' || env === 'on') return true;
  return settings.programEnabled !== false;
}

function courseRequestsEnabled(settings, kind) {
  const env = String(process.env.COURSE_REQUESTS_ENABLED || '').trim().toLowerCase();
  if (env === 'false' || env === '0' || env === 'off') return false;
  if (env === 'true' || env === '1' || env === 'on') {
    return kind === 'affiliate'
      ? settings.affiliateCourseRequestsEnabled !== false
      : settings.studentCourseRequestsEnabled !== false;
  }
  return kind === 'affiliate'
    ? settings.affiliateCourseRequestsEnabled !== false
    : settings.studentCourseRequestsEnabled !== false;
}

// rateBps: the partner's own rate when known, so the terms never quote a
// fixed programme number that differs from what that partner earns.
function termsDocument(settings = DEFAULT_SETTINGS, rateBps = null) {
  const email = partnershipEmail(settings) || 'the partnership address shown in your dashboard';
  const ownRate = Number.isFinite(Number(rateBps)) && Number(rateBps) > 0 ? bpsToLabel(Number(rateBps)) : null;
  const min = bpsToLabel(settings.minCommissionBps || ABS_MIN_BPS);
  const max = bpsToLabel(settings.maxCommissionBps || ABS_MAX_BPS);
  const hold = settings.holdDays || 7;
  const windowDays = settings.attributionWindowDays || 30;
  const payout = ((settings.minimumPayoutPaise || 50000) / 100).toFixed(0);
  return {
    version: settings.termsVersion || TERMS_VERSION,
    paragraphs: [
      `TypingHub course partners earn commission only on verified, captured payments for courses TypingHub has marked affiliate-enabled. Free tests, competitions, certificates, and shop products do not earn commission.`,
      `${ownRate ? `Your commission rate is ${ownRate}%` : 'Your commission rate is the rate shown in your partner dashboard'}, applied to the eligible amount the student actually paid after discounts. TypingHub sets each partner\'s rate, and may set a different rate for a specific course or coupon, between ${min}% and ${max}%. The rate used on a sale is saved with that sale and does not change if rates change later.`,
      `A referral link is remembered for ${windowDays} days. The latest valid referral is used unless the student enters a different affiliate coupon at checkout. That coupon decides the partner. One course order pays at most one partner.`,
      `New commission stays pending for ${hold} days. After that, if the purchase has not been refunded, it becomes available for payout. The minimum payout is ₹${payout}. TypingHub pays partners manually by UPI or bank transfer.`,
      'Refunds reduce commission in proportion to the eligible amount that remains. If a commission was already paid, the refund creates a negative balance on the partner ledger. History is not deleted.',
      'You cannot earn commission by buying a course through your own link or coupon. Suspended partners keep their history, but new referrals do not earn commission.',
      'When you promote TypingHub and earn commission, disclose the affiliate or commercial relationship in the way the platform requires, for example Affiliate, Ad, Sponsored, or Paid Promotion.',
      `TypingHub may withhold payouts, disable a code, or suspend a partner for fraud, repeated self-purchases, or abuse. Questions go to ${email}.`
    ]
  };
}

function validateSettingsPatch(current, patch) {
  const next = { ...current };
  if (patch.programEnabled !== undefined) next.programEnabled = Boolean(patch.programEnabled);
  if (patch.applicationsEnabled !== undefined) next.applicationsEnabled = Boolean(patch.applicationsEnabled);
  if (patch.studentCourseRequestsEnabled !== undefined) {
    next.studentCourseRequestsEnabled = Boolean(patch.studentCourseRequestsEnabled);
  }
  if (patch.affiliateCourseRequestsEnabled !== undefined) {
    next.affiliateCourseRequestsEnabled = Boolean(patch.affiliateCourseRequestsEnabled);
  }
  if (patch.selfReferralAllowed !== undefined) next.selfReferralAllowed = Boolean(patch.selfReferralAllowed);
  if (patch.partnershipEmail !== undefined) {
    const email = normalizeEmail(patch.partnershipEmail);
    if (email && !validEmail(email)) return { error: 'Partner contact email is not valid.' };
    next.partnershipEmail = email;
  }
  const min = patch.minCommissionBps !== undefined ? truncInt(patch.minCommissionBps) : next.minCommissionBps;
  const max = patch.maxCommissionBps !== undefined ? truncInt(patch.maxCommissionBps) : next.maxCommissionBps;
  if (!inAbsoluteCommissionRange(min) || !inAbsoluteCommissionRange(max) || min > max) {
    return { error: 'Commission bounds must stay between 5% and 50%.' };
  }
  next.minCommissionBps = min;
  next.maxCommissionBps = max;
  if (patch.defaultCommissionBps !== undefined || patch.minCommissionBps !== undefined || patch.maxCommissionBps !== undefined) {
    const rate = clampCommissionBps(
      patch.defaultCommissionBps !== undefined ? patch.defaultCommissionBps : next.defaultCommissionBps,
      next
    );
    if (rate == null) return { error: 'Default commission must stay inside the configured commission range.' };
    next.defaultCommissionBps = rate;
  }
  if (patch.defaultStudentDiscountBps !== undefined) {
    const bps = truncInt(patch.defaultStudentDiscountBps);
    if (bps == null || bps < 0 || bps > 5000) return { error: 'Default student discount must be between 0% and 50%.' };
    next.defaultStudentDiscountBps = bps;
  }
  if (patch.attributionWindowDays !== undefined) {
    const days = truncInt(patch.attributionWindowDays);
    if (days == null || days < 1 || days > 90) return { error: 'Attribution window must be between 1 and 90 days.' };
    next.attributionWindowDays = days;
  }
  if (patch.holdDays !== undefined) {
    const days = truncInt(patch.holdDays);
    if (!HOLD_DAY_OPTIONS.includes(days)) return { error: 'Commission hold must be 3, 7, 14, or 30 days.' };
    next.holdDays = days;
  }
  if (patch.minimumPayoutPaise !== undefined) {
    const paise = truncInt(patch.minimumPayoutPaise);
    if (paise == null || paise < 0 || paise > 10000000) return { error: 'Minimum payout is not valid.' };
    next.minimumPayoutPaise = paise;
  }
  return { value: next };
}

module.exports = {
  ABS_MIN_BPS,
  ABS_MAX_BPS,
  HOLD_DAY_OPTIONS,
  TERMS_VERSION,
  PARTNER_TYPES,
  COURSE_PAGE_SLUGS,
  DEFAULT_SETTINGS,
  truncInt,
  rupeesToPaise,
  commissionPaise,
  bpsToLabel,
  normalizeCode,
  isValidAffiliateCode,
  normalizeTitle,
  normalizeCampaign,
  normalizeEmail,
  validEmail,
  validMobile,
  mobileDigits,
  clampCommissionBps,
  inAbsoluteCommissionRange,
  resolveCommissionBps,
  decideAttribution,
  isSelfReferral,
  planRefund,
  idempotencyKeyFor,
  customerLabel,
  orderLabel,
  collectAttributionTokens,
  resolveRange,
  rangeMatch,
  buildReferralUrl,
  maskUpi,
  maskAccount,
  csvCell,
  pageParams,
  escapeRegex,
  plainText,
  safeUrl,
  partnershipEmail,
  programEnabled,
  courseRequestsEnabled,
  termsDocument,
  validateSettingsPatch
};
