const crypto = require('crypto');
const mongoose = require('mongoose');
const Course = require('../models/Course');
const CourseCoupon = require('../models/CourseCoupon');
const User = require('../models/User');
const { timingSafeCompare } = require('../utils/secureCompare');
const logic = require('./logic');
const settlement = require('./settlement');
const { sendPartnerMail } = require('./mail');
const { partnerWelcomeMail } = require('./welcomeMail');
const partnerMails = require('./partnerMails');
const transactionalEmails = require('../utils/transactionalEmails');
const {
  CourseAffiliateSettings: Settings,
  CourseAffiliateApplication: Application,
  CourseAffiliateProfile: Profile,
  CourseAffiliateCourseConfig: CourseConfig,
  CourseAffiliatePairRate: PairRate,
  CourseAffiliateCoupon: Coupon,
  CourseAffiliateClick: Click,
  CourseAffiliateVisitor: Visitor,
  CourseAffiliateAttribution: Attribution,
  CourseAffiliateCheckoutIntent: Intent,
  CourseAffiliateRegistration: Registration,
  CourseAffiliateSale: Sale,
  CourseAffiliateLedger: Ledger,
  CourseAffiliatePayout: Payout,
  CourseDemand: Demand,
  CourseRequest: Request,
  CourseAffiliateAuditLog: AuditLog,
  CourseAffiliateFlag: Flag,
  CourseAffiliateNotification: Notification,
  CourseAffiliateWebhookEvent: WebhookEvent,
  CourseAffiliateRefundEvent: RefundEvent
} = require('./models');

let settingsCache = null;
let settingsAt = 0;

const OPEN_PAYOUT = ['requested', 'under_review', 'approved', 'processing'];
const COUNTABLE_SALE = { $nin: ['rejected', 'cancelled'] };

function publicOrigin() {
  return String(process.env.FRONTEND_URL || 'https://typinghub.in').replace(/\/$/, '');
}

// Partner-programme mail that must go out at most once per event (terms
// accepted, payout requested / rejected / paid, application rejected, course
// launched). The key is claimed in EmailLog first (see utils/transactionalEmails
// sendOnce), then the mail goes through sendPartnerMail. Fire-and-forget.
function partnerMailOnce(key, kind, to, mail) {
  if (!to) return;
  transactionalEmails.dispatch(() => transactionalEmails.sendOnce(key, kind, to, mail, {
    alwaysOn: true,
    send: (m) => sendPartnerMail(m.to, m.subject, m.text, m.html)
  }));
}

function bustSettings() {
  settingsCache = null;
}

async function getSettings() {
  if (settingsCache && Date.now() - settingsAt < 5000) return settingsCache;
  let doc = await Settings.findOne({ singleton: 'default' }).lean();
  if (!doc) {
    try {
      doc = (await Settings.create({ singleton: 'default' })).toObject();
    } catch (err) {
      if (err.code !== 11000) throw err;
      doc = await Settings.findOne({ singleton: 'default' }).lean();
    }
  }
  // One-time upgrade: a settings record still on the original untouched
  // defaults (10% inside 7–15%) moves to the current programme defaults. Rates an admin
  // has deliberately changed are left alone, and past sales keep their
  // snapshotted rate either way.
  if (doc && doc.defaultCommissionBps === 1000 && doc.minCommissionBps === 700 && doc.maxCommissionBps === 1500) {
    const upgrade = {
      defaultCommissionBps: logic.DEFAULT_SETTINGS.defaultCommissionBps,
      minCommissionBps: logic.ABS_MIN_BPS,
      maxCommissionBps: logic.ABS_MAX_BPS
    };
    await Settings.updateOne({ _id: doc._id }, { $set: upgrade });
    doc = { ...doc, ...upgrade };
  }
  settingsCache = doc;
  settingsAt = Date.now();
  return doc;
}

async function writeAudit(admin, action, targetType, targetId, previousValue, newValue, reason) {
  await AuditLog.create({
    actorId: admin ? admin._id : null,
    actorEmail: admin ? admin.email : '',
    action,
    targetType,
    targetId: targetId ? String(targetId) : '',
    previousValue: previousValue == null ? null : previousValue,
    newValue: newValue == null ? null : newValue,
    reason: logic.plainText(reason, 500)
  });
}

async function notify(audience, payload) {
  await Notification.create({
    audience,
    affiliateId: payload.affiliateId || null,
    type: payload.type,
    title: logic.plainText(payload.title, 140),
    body: logic.plainText(payload.body, 500),
    read: false
  });
}

async function flagOnce(affiliateId, type, message) {
  const since = new Date(Date.now() - 86400000);
  const existing = await Flag.findOne({ affiliateId, type, createdAt: { $gte: since } });
  if (existing) return existing;
  return Flag.create({ affiliateId, type, message: logic.plainText(message, 300), status: 'open' });
}

function presentPayoutMasked(profile) {
  const payout = profile && profile.payoutProfile ? profile.payoutProfile : {};
  return {
    method: payout.method || '',
    upiMasked: logic.maskUpi(payout.upiId),
    accountMasked: logic.maskAccount(payout.bankAccount),
    accountHolderName: payout.accountHolderName || '',
    ifsc: payout.ifsc || '',
    configured: Boolean(payout.method)
  };
}

function presentProfile(profile, { admin = false, self = false } = {}) {
  if (!profile) return null;
  const showContact = admin || self;
  const row = {
    id: profile._id,
    displayName: profile.displayName,
    email: showContact ? profile.email : undefined,
    mobile: showContact ? profile.mobile : undefined,
    partnerType: profile.partnerType,
    brandName: profile.brandName || '',
    youtubeUrl: profile.youtubeUrl || '',
    instagramUrl: profile.instagramUrl || '',
    telegramUrl: profile.telegramUrl || '',
    websiteUrl: profile.websiteUrl || '',
    primaryAudience: profile.primaryAudience || '',
    audienceSize: profile.audienceSize || '',
    niche: profile.niche || '',
    affiliateCode: profile.affiliateCode,
    status: profile.status,
    commissionRateOverrideBps: profile.commissionRateOverrideBps,
    approvedAt: profile.approvedAt,
    source: profile.source,
    termsAcceptedVersion: profile.termsAcceptedVersion || '',
    termsAcceptedAt: profile.termsAcceptedAt,
    payout: presentPayoutMasked(profile),
    counters: profile.counters || { clicks: 0, uniqueVisitors: 0, registrations: 0 },
    userLinked: Boolean(profile.userId)
  };
  if (admin) {
    row.email = profile.email;
    row.mobile = profile.mobile;
    row.internalNotes = profile.internalNotes || '';
    row.userId = profile.userId || null;
  }
  return row;
}

async function publicConfig() {
  const settings = await getSettings();
  const enabled = logic.programEnabled(settings);
  return {
    programEnabled: enabled,
    applicationsEnabled: enabled && settings.applicationsEnabled !== false,
    studentCourseRequestsEnabled: logic.courseRequestsEnabled(settings, 'student'),
    affiliateCourseRequestsEnabled: logic.courseRequestsEnabled(settings, 'affiliate'),
    partnershipEmail: logic.partnershipEmail(settings),
    defaultCommissionBps: settings.defaultCommissionBps,
    minCommissionBps: settings.minCommissionBps,
    maxCommissionBps: settings.maxCommissionBps,
    attributionWindowDays: settings.attributionWindowDays,
    holdDays: settings.holdDays,
    minimumPayoutPaise: settings.minimumPayoutPaise,
    defaultStudentDiscountBps: settings.defaultStudentDiscountBps ?? logic.DEFAULT_SETTINGS.defaultStudentDiscountBps,
    selfReferralAllowed: Boolean(settings.selfReferralAllowed),
    termsVersion: settings.termsVersion
  };
}

async function updateSettings(admin, patch) {
  const current = await getSettings();
  const validated = logic.validateSettingsPatch(current, patch || {});
  if (validated.error) return { error: validated.error, status: 400 };
  const doc = await Settings.findOneAndUpdate(
    { singleton: 'default' },
    { $set: validated.value },
    { new: true, upsert: true }
  );
  bustSettings();
  await writeAudit(admin, 'settings_changed', 'settings', doc._id, {
    defaultCommissionBps: current.defaultCommissionBps,
    holdDays: current.holdDays,
    attributionWindowDays: current.attributionWindowDays,
    minimumPayoutPaise: current.minimumPayoutPaise,
    programEnabled: current.programEnabled
  }, {
    defaultCommissionBps: doc.defaultCommissionBps,
    holdDays: doc.holdDays,
    attributionWindowDays: doc.attributionWindowDays,
    minimumPayoutPaise: doc.minimumPayoutPaise,
    programEnabled: doc.programEnabled
  });
  return { settings: await publicConfig() };
}

async function findCourse(idOrSlug) {
  if (!idOrSlug) return null;
  if (mongoose.Types.ObjectId.isValid(String(idOrSlug))) {
    const byId = await Course.findById(String(idOrSlug));
    if (byId) return byId;
  }
  return Course.findOne({ courseId: String(idOrSlug) });
}

async function codeTaken(code, exceptProfileId) {
  const profileQuery = { affiliateCode: code };
  if (exceptProfileId) profileQuery._id = { $ne: exceptProfileId };
  const [profile, coupon, platform] = await Promise.all([
    Profile.findOne(profileQuery).select('_id').lean(),
    Coupon.findOne({ code }).select('_id affiliateId').lean(),
    CourseCoupon.findOne({ code }).select('_id').lean()
  ]);
  if (platform) return true;
  if (profile) return true;
  if (coupon && (!exceptProfileId || String(coupon.affiliateId) !== String(exceptProfileId))) return true;
  return false;
}

async function ensurePrimaryCoupon(profile, code) {
  const existing = await Coupon.findOne({ affiliateId: profile._id, isPrimary: true });
  const active = profile.status === 'active';
  if (existing) {
    existing.code = code;
    existing.isActive = active;
    await existing.save();
    return existing;
  }
  // New coupons start with the programme's default student discount; the
  // owner can still change or remove it per coupon in the Coupons tab.
  const settings = await getSettings();
  const discountBps = Math.max(0, Math.min(5000, logic.truncInt(settings.defaultStudentDiscountBps ?? logic.DEFAULT_SETTINGS.defaultStudentDiscountBps) || 0));
  return Coupon.create({
    code,
    affiliateId: profile._id,
    isActive: active,
    isPrimary: true,
    discountType: discountBps > 0 ? 'percentage' : 'none',
    discountBps,
    discountPaise: 0,
    appliesTo: ['all'],
    maxUses: 0,
    perUserLimit: 0
  });
}

function couponLive(coupon, now = new Date()) {
  if (!coupon || coupon.isActive === false) return false;
  if (coupon.validFrom && now < new Date(coupon.validFrom)) return false;
  if (coupon.validTo && now > new Date(coupon.validTo)) return false;
  if (coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses) return false;
  return true;
}

function couponApplies(coupon, courseId) {
  const list = Array.isArray(coupon.appliesTo) ? coupon.appliesTo : [];
  if (!list.length || list.includes('all')) return true;
  return list.includes(String(courseId));
}

async function submitApplication(body) {
  const settings = await getSettings();
  if (!logic.programEnabled(settings) || settings.applicationsEnabled === false) {
    return { error: 'Affiliate program currently unavailable.', status: 403 };
  }
  const fullName = logic.plainText(body.fullName, 80);
  const email = logic.normalizeEmail(body.email);
  const mobile = logic.mobileDigits(body.mobile);
  const partnerType = String(body.partnerType || '');
  if (!fullName || !logic.validEmail(email) || !logic.validMobile(mobile)) {
    return { error: 'Name, email, and a 10-digit mobile number are required.', status: 400 };
  }
  if (!logic.PARTNER_TYPES.includes(partnerType)) {
    return { error: 'Choose a partner type.', status: 400 };
  }
  const youtubeUrl = logic.safeUrl(body.youtubeUrl);
  const instagramUrl = logic.safeUrl(body.instagramUrl);
  const telegramUrl = logic.safeUrl(body.telegramUrl);
  const websiteUrl = logic.safeUrl(body.websiteUrl);
  const brandName = logic.plainText(body.brandName, 120);
  if (!youtubeUrl && !instagramUrl && !telegramUrl && !websiteUrl && !brandName) {
    return { error: 'Add at least one channel, website, or coaching name.', status: 400 };
  }
  const pending = await Application.findOne({ email, status: 'pending' }).select('_id').lean();
  if (pending) return { error: 'Affiliate application already pending.', status: 409 };
  const existing = await Profile.findOne({ email, status: { $ne: 'rejected' } }).select('_id').lean();
  if (existing) return { error: 'An affiliate profile already exists for this email.', status: 409 };
  const preferred = logic.normalizeCode(body.preferredCode);
  const application = await Application.create({
    fullName,
    email,
    mobile,
    partnerType,
    youtubeUrl,
    instagramUrl,
    telegramUrl,
    websiteUrl,
    brandName,
    primaryAudience: logic.plainText(body.primaryAudience, 160),
    audienceSize: logic.plainText(body.audienceSize, 40),
    niche: logic.plainText(body.niche, 160),
    preferredCode: logic.isValidAffiliateCode(preferred) ? preferred : '',
    message: logic.plainText(body.message, 2000),
    status: 'pending',
    source: 'public_application'
  });
  await notify('super_admin', {
    type: 'application',
    title: 'New affiliate application',
    body: `${fullName} (${partnerType}) applied.`
  });
  {
    const mail = partnerMails.applicationReceivedMail({ name: fullName, origin: publicOrigin(), contactEmail: logic.partnershipEmail(await getSettings()) });
    sendPartnerMail(email, mail.subject, mail.text, mail.html).catch(() => {});
  }
  return { applicationId: application._id };
}

async function listApplications(query) {
  const { page, limit, skip } = logic.pageParams(query);
  const filter = {};
  if (query.status) filter.status = String(query.status);
  if (query.search) {
    const q = logic.escapeRegex(logic.plainText(query.search, 80));
    filter.$or = [{ fullName: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }, { preferredCode: new RegExp(q, 'i') }];
  }
  const [items, total] = await Promise.all([
    Application.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Application.countDocuments(filter)
  ]);
  return { items, page, limit, total };
}

async function createProfileRecord({ admin, user, source, fields, code, rate, notes, application }) {
  if (await codeTaken(code)) return { error: 'That affiliate code is already in use.', status: 409 };
  let profile;
  try {
    profile = await Profile.create({
      userId: user ? user._id : undefined,
      applicationId: application ? application._id : null,
      displayName: fields.displayName,
      email: fields.email,
      mobile: fields.mobile,
      partnerType: fields.partnerType,
      brandName: fields.brandName || '',
      youtubeUrl: fields.youtubeUrl || '',
      instagramUrl: fields.instagramUrl || '',
      telegramUrl: fields.telegramUrl || '',
      websiteUrl: fields.websiteUrl || '',
      primaryAudience: fields.primaryAudience || '',
      audienceSize: fields.audienceSize || '',
      niche: fields.niche || '',
      affiliateCode: code,
      status: 'pending_terms',
      commissionRateOverrideBps: rate,
      approvedAt: new Date(),
      approvedBy: admin._id,
      source,
      internalNotes: logic.plainText(notes, 2000)
    });
    await ensurePrimaryCoupon(profile, code);
  } catch (err) {
    if (profile) await Profile.deleteOne({ _id: profile._id });
    if (err.code === 11000) return { error: 'That affiliate code is already in use.', status: 409 };
    throw err;
  }
  return { profile };
}

// Branded welcome email with the partner's code, rate, ready-made referral
// links and promotion guidance. Fire-and-forget: a mail failure never blocks
// the approval.
function sendWelcomeMail(email, name, code, overrideBps, settings) {
  const mail = partnerWelcomeMail({
    name,
    code,
    rateBps: overrideBps || settings.defaultCommissionBps,
    settings,
    origin: publicOrigin(),
    contactEmail: logic.partnershipEmail(settings)
  });
  sendPartnerMail(email, mail.subject, mail.text, mail.html).catch(() => {});
}

function rateFromBody(body, settings) {
  if (!body) return { missing: true };
  const hasPercent = body.commissionPercent !== undefined && body.commissionPercent !== '' && body.commissionPercent !== null;
  const hasBps = body.commissionRateBps !== undefined && body.commissionRateBps !== '' && body.commissionRateBps !== null;
  if (!hasPercent && !hasBps) return { missing: true };
  const bps = hasPercent
    ? logic.clampCommissionBps(Math.round(Number(body.commissionPercent) * 100), settings)
    : logic.clampCommissionBps(body.commissionRateBps, settings);
  if (bps == null) return { error: 'Commission must stay inside the configured commission range.', status: 400 };
  return { bps };
}

async function approveApplication(admin, id, body) {
  const application = await Application.findById(id);
  if (!application) return { error: 'Application not found.', status: 404 };
  let reserved = await Profile.findOne({ applicationId: application._id });
  if (application.status === 'approved') {
    return reserved ? { profile: presentProfile(reserved, { admin: true }), duplicate: true }
      : { error: 'Approved application has no partner profile. Reconciliation required.', status: 409 };
  }
  if (application.status === 'suspended') return { error: 'Reactivate this partner from the affiliate list.', status: 409 };
  const settings = await getSettings();
  const code = reserved ? reserved.affiliateCode : logic.normalizeCode((body && body.affiliateCode) || application.preferredCode);
  if (!logic.isValidAffiliateCode(code)) {
    return { error: 'Enter a 4–16 character affiliate code using letters and numbers.', status: 400 };
  }
  const rated = rateFromBody(body, settings);
  if (rated.error) return rated;
  // No account is linked here: the partner proves the email by Google sign-in
  // or by the one-time code on their dashboard (see startClaim).
  let created = reserved ? { profile: reserved } : await createProfileRecord({
    admin,
    user: null,
    source: application.source || 'public_application',
    code,
    rate: rated.missing ? null : rated.bps,
    notes: body && body.notes,
    application,
    fields: {
      displayName: application.fullName,
      email: application.email,
      mobile: application.mobile,
      partnerType: application.partnerType,
      brandName: application.brandName,
      youtubeUrl: application.youtubeUrl,
      instagramUrl: application.instagramUrl,
      telegramUrl: application.telegramUrl,
      websiteUrl: application.websiteUrl,
      primaryAudience: application.primaryAudience,
      audienceSize: application.audienceSize,
      niche: application.niche
    }
  });
  if (created.error) {
    // A concurrent approval may already have reserved this application's
    // unique profile/email. Reuse only that profile, never an unrelated one.
    reserved = await Profile.findOne({ applicationId: application._id });
    if (!reserved) return created;
    created = { profile: reserved };
  }
  const approved = await Application.findOneAndUpdate({ _id: application._id, status: application.status }, {
    $set: { status: 'approved', profileId: created.profile._id,
      internalNotes: body && body.notes ? logic.plainText(body.notes, 2000) : application.internalNotes }
  }, { new: true });
  if (!approved) {
    const latest = await Application.findById(application._id);
    return latest && latest.status === 'approved' && String(latest.profileId) === String(created.profile._id)
      ? { profile: presentProfile(created.profile, { admin: true }), duplicate: true }
      : { error: 'Application changed during approval. Refresh before continuing.', status: 409 };
  }
  await writeAudit(admin, 'affiliate_approved', 'application', application._id, { status: 'pending' }, {
    status: 'approved',
    affiliateCode: created.profile.affiliateCode,
    commissionRateOverrideBps: created.profile.commissionRateOverrideBps
  }, body && body.notes);
  sendWelcomeMail(application.email, application.fullName, created.profile.affiliateCode, created.profile.commissionRateOverrideBps, settings);
  return { profile: presentProfile(created.profile, { admin: true }) };
}

async function rejectApplication(admin, id, body) {
  const application = await Application.findById(id);
  if (!application) return { error: 'Application not found.', status: 404 };
  if (application.status === 'approved') return { error: 'Approved partners are suspended from the affiliate list, not rejected here.', status: 409 };
  application.status = 'rejected';
  application.internalNotes = logic.plainText((body && body.notes) || application.internalNotes, 2000);
  await application.save();
  await writeAudit(admin, 'affiliate_rejected', 'application', application._id, null, { status: 'rejected' }, body && body.notes);
  partnerMailOnce(`affiliate_app_rejected:${application._id}`, 'affiliate_app_rejected', application.email,
    partnerMails.applicationRejectedMail({
      name: application.fullName,
      origin: publicOrigin(),
      contactEmail: logic.partnershipEmail(await getSettings())
    }));
  return { applicationId: application._id, status: application.status };
}

async function createAffiliate(admin, body) {
  const settings = await getSettings();
  const email = logic.normalizeEmail(body.email);
  const fullName = logic.plainText(body.fullName, 80);
  const mobile = logic.mobileDigits(body.mobile);
  const partnerType = String(body.partnerType || 'other');
  if (!fullName || !logic.validEmail(email) || !logic.validMobile(mobile)) {
    return { error: 'Name, email, and a 10-digit mobile number are required.', status: 400 };
  }
  if (!logic.PARTNER_TYPES.includes(partnerType)) return { error: 'Choose a partner type.', status: 400 };
  const existing = await Profile.findOne({ email, status: { $ne: 'rejected' } }).select('_id').lean();
  if (existing) return { error: 'An affiliate profile already exists for this email.', status: 409 };
  let code = logic.normalizeCode(body.affiliateCode);
  if (!code) {
    const base = logic.normalizeCode(fullName).slice(0, 8) || 'PARTNER';
    code = `${base}${String(Date.now()).slice(-3)}`.slice(0, 16);
  }
  if (!logic.isValidAffiliateCode(code)) {
    return { error: 'Enter a 4–16 character affiliate code using letters and numbers.', status: 400 };
  }
  const rated = rateFromBody(body, settings);
  if (rated.error) return rated;
  // No account is linked here: the partner proves the email by Google sign-in
  // or by the one-time code on their dashboard (see startClaim).
  const created = await createProfileRecord({
    admin,
    user: null,
    source: 'super_admin',
    code,
    rate: rated.missing ? null : rated.bps,
    notes: body.notes,
    fields: {
      displayName: fullName,
      email,
      mobile,
      partnerType,
      brandName: logic.plainText(body.brandName, 120),
      youtubeUrl: logic.safeUrl(body.youtubeUrl),
      instagramUrl: logic.safeUrl(body.instagramUrl),
      telegramUrl: logic.safeUrl(body.telegramUrl),
      websiteUrl: logic.safeUrl(body.websiteUrl)
    }
  });
  if (created.error) return created;
  await writeAudit(admin, 'affiliate_created', 'affiliate', created.profile._id, null, { affiliateCode: code, email }, body.notes);
  sendWelcomeMail(email, fullName, code, created.profile.commissionRateOverrideBps, settings);
  return { profile: presentProfile(created.profile, { admin: true }) };
}

async function setAffiliateStatus(admin, id, status, notes) {
  const profile = await Profile.findById(id);
  if (!profile) return { error: 'Affiliate not found.', status: 404 };
  const previous = profile.status;
  if (status === 'suspended') {
    profile.status = 'suspended';
    if (profile.applicationId) {
      await Application.updateOne({ _id: profile.applicationId }, { $set: { status: 'suspended' } });
    }
    await Coupon.updateMany({ affiliateId: profile._id }, { $set: { isActive: false } });
  } else if (status === 'active') {
    profile.status = profile.termsAcceptedVersion ? 'active' : 'pending_terms';
    if (profile.status === 'active') {
      await Coupon.updateOne({ affiliateId: profile._id, isPrimary: true }, { $set: { isActive: true } });
    }
    if (profile.applicationId) {
      await Application.updateOne({ _id: profile.applicationId }, { $set: { status: 'approved' } });
    }
  } else {
    return { error: 'Unsupported status.', status: 400 };
  }
  if (notes) profile.internalNotes = logic.plainText(notes, 2000);
  await profile.save();
  await writeAudit(admin, status === 'suspended' ? 'affiliate_suspended' : 'affiliate_reactivated', 'affiliate', profile._id,
    { status: previous }, { status: profile.status }, notes);
  if (status === 'suspended') {
    await notify('super_admin', { type: 'suspended', title: 'Affiliate suspended', body: profile.displayName, affiliateId: profile._id });
  }
  return { profile: presentProfile(profile, { admin: true }) };
}

async function updateAffiliateAdmin(admin, id, body) {
  const profile = await Profile.findById(id);
  if (!profile) return { error: 'Affiliate not found.', status: 404 };
  const settings = await getSettings();
  const previous = {
    affiliateCode: profile.affiliateCode,
    commissionRateOverrideBps: profile.commissionRateOverrideBps,
    internalNotes: profile.internalNotes
  };
  if (body.internalNotes !== undefined) profile.internalNotes = logic.plainText(body.internalNotes, 2000);
  if (body.affiliateCode) {
    const code = logic.normalizeCode(body.affiliateCode);
    if (!logic.isValidAffiliateCode(code)) {
      return { error: 'Enter a 4–16 character affiliate code using letters and numbers.', status: 400 };
    }
    if (code !== profile.affiliateCode && await codeTaken(code, profile._id)) {
      return { error: 'That affiliate code is already in use.', status: 409 };
    }
    profile.affiliateCode = code;
    await ensurePrimaryCoupon(profile, code);
  }
  if (body.clearCommissionOverride) {
    profile.commissionRateOverrideBps = null;
  } else {
    const rated = rateFromBody(body, settings);
    if (rated.error) return rated;
    if (!rated.missing) profile.commissionRateOverrideBps = rated.bps;
  }
  await profile.save();
  await writeAudit(admin, 'affiliate_updated', 'affiliate', profile._id, previous, {
    affiliateCode: profile.affiliateCode,
    commissionRateOverrideBps: profile.commissionRateOverrideBps
  }, body.reason);
  return { profile: presentProfile(profile, { admin: true }) };
}

async function setPairRate(admin, affiliateId, body) {
  const settings = await getSettings();
  const profile = await Profile.findById(affiliateId).select('_id').lean();
  if (!profile) return { error: 'Affiliate not found.', status: 404 };
  const course = await findCourse(body.courseId);
  if (!course) return { error: 'Course not found.', status: 404 };
  if (body.clear) {
    await PairRate.deleteOne({ affiliateId, course: course._id });
    await writeAudit(admin, 'pair_rate_cleared', 'pair_rate', `${affiliateId}:${course._id}`, null, { cleared: true });
    return { cleared: true };
  }
  const rated = rateFromBody(body, settings);
  if (rated.error || rated.missing) return rated.error ? rated : { error: 'Enter a commission rate.', status: 400 };
  const doc = await PairRate.findOneAndUpdate(
    { affiliateId, course: course._id },
    { $set: { rateBps: rated.bps } },
    { upsert: true, new: true }
  );
  await writeAudit(admin, 'pair_rate_set', 'pair_rate', doc._id, null, { rateBps: rated.bps, courseId: course.courseId });
  return { pairRate: { id: doc._id, courseId: course.courseId, rateBps: doc.rateBps } };
}

async function recordClick(input) {
  const settings = await getSettings();
  if (!logic.programEnabled(settings)) return { error: 'Affiliate program currently unavailable.', status: 403 };
  const code = logic.normalizeCode(input.code);
  if (!logic.isValidAffiliateCode(code)) return { error: 'Invalid affiliate code.', status: 404 };
  const profile = await Profile.findOne({ affiliateCode: code });
  if (!profile || profile.status === 'rejected' || profile.status === 'pending_terms') {
    return { error: 'Invalid affiliate code.', status: 404 };
  }
  if (profile.status === 'suspended') {
    await flagOnce(profile._id, 'suspended_traffic', 'A referral link was opened while this partner was suspended.');
    return { error: 'Affiliate suspended.', status: 403 };
  }
  const sessionId = logic.plainText(input.sessionId, 80) || crypto.randomBytes(8).toString('hex');
  const landingPage = logic.plainText(input.landingPage, 200);
  const rawCourseId = logic.plainText(input.courseId, 80);
  const courseId = rawCourseId === 'junior-court-assistant' ? 'supreme-court' : rawCourseId;
  const recent = await Click.findOne({
    affiliateId: profile._id,
    sessionId,
    landingPage,
    createdAt: { $gte: new Date(Date.now() - 30 * 60 * 1000) }
  }).select('_id').lean();
  if (!recent) {
    await Click.create({
      affiliateId: profile._id,
      code,
      landingPage,
      courseId,
      campaign: logic.normalizeCampaign(input.campaign),
      sessionId,
      referrer: logic.plainText(input.referrer, 300),
      utmSource: logic.plainText(input.utmSource, 80),
      utmMedium: logic.plainText(input.utmMedium, 80),
      utmCampaign: logic.plainText(input.utmCampaign, 80)
    });
    await Profile.updateOne({ _id: profile._id }, { $inc: { 'counters.clicks': 1 } });
    try {
      await Visitor.create({ affiliateId: profile._id, sessionId });
      await Profile.updateOne({ _id: profile._id }, { $inc: { 'counters.uniqueVisitors': 1 } });
    } catch (err) {
      if (err.code !== 11000) throw err;
    }
    const burst = await Click.countDocuments({
      affiliateId: profile._id,
      createdAt: { $gte: new Date(Date.now() - 3600000) }
    });
    if (burst >= 250) await flagOnce(profile._id, 'click_spike', 'Referral clicks spiked within one hour.');
  }
  const token = crypto.randomBytes(16).toString('hex');
  const expiresAt = new Date(Date.now() + settings.attributionWindowDays * 86400000);
  await Attribution.create({
    token,
    affiliateId: profile._id,
    code,
    sessionId,
    landingPage,
    courseId,
    campaign: logic.normalizeCampaign(input.campaign),
    expiresAt
  });
  return { token, expiresAt, cookieDays: settings.attributionWindowDays };
}

async function quoteAffiliateCoupon(course, rawCode, userId) {
  const settings = await getSettings();
  if (!logic.programEnabled(settings)) return null;
  const code = logic.normalizeCode(rawCode);
  if (!code) return null;
  const platform = await CourseCoupon.findOne({ code }).select('_id').lean();
  if (platform) return null;
  const coupon = await Coupon.findOne({ code }).lean();
  if (!coupon) return null;
  if (!couponLive(coupon)) return { error: 'Coupon expired.' };
  if (!couponApplies(coupon, course.courseId)) return { error: 'Coupon not valid for this course.' };
  const profile = await Profile.findById(coupon.affiliateId).lean();
  if (!profile || profile.status === 'suspended') return { error: 'Affiliate suspended.' };
  if (profile.status !== 'active') return { error: 'Invalid affiliate code.' };
  const config = await CourseConfig.findOne({ course: course._id }).lean();
  if (!config || !config.affiliateEnabled || config.couponAllowed === false) {
    return { error: 'Course not eligible for affiliate commission.' };
  }
  if (coupon.perUserLimit > 0 && userId) {
    const used = await Sale.countDocuments({ couponId: coupon._id, studentId: userId });
    if (used >= coupon.perUserLimit) return { error: 'Coupon usage limit reached.' };
  }
  const originalPaise = logic.rupeesToPaise(course.discountedPrice);
  let discountPaise = 0;
  if (coupon.discountType === 'percentage') discountPaise = logic.commissionPaise(originalPaise, coupon.discountBps);
  if (coupon.discountType === 'flat') discountPaise = Math.min(originalPaise, Math.max(0, coupon.discountPaise || 0));
  const finalPaise = Math.max(0, originalPaise - discountPaise);
  return {
    affiliateCoupon: coupon,
    code: coupon.code,
    discountAmount: discountPaise / 100,
    finalPrice: finalPaise / 100,
    amountInPaise: finalPaise,
    discountPaise
  };
}

async function consumeAffiliateCoupon(couponId, userId) {
  const coupon = await Coupon.findById(couponId);
  if (!coupon || !couponLive(coupon)) return null;
  if (coupon.perUserLimit > 0 && userId) {
    const used = await Sale.countDocuments({ couponId: coupon._id, studentId: userId });
    if (used >= coupon.perUserLimit) return null;
  }
  const query = { _id: coupon._id, isActive: true };
  if (coupon.maxUses > 0) query.usedCount = { $lt: coupon.maxUses };
  return Coupon.findOneAndUpdate(query, { $inc: { usedCount: 1 } }, { new: true });
}

async function rollbackAffiliateCoupon(couponId) {
  if (!couponId) return;
  await Coupon.updateOne({ _id: couponId, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } });
}

async function stampCheckoutIntent({ userId, courseKey, couponCode, tokens }) {
  if (!userId || !courseKey) return;
  const settings = await getSettings();
  const expiresAt = new Date(Date.now() + (settings.attributionWindowDays || 30) * 86400000);
  await Intent.updateOne(
    { userId, courseKey: String(courseKey) },
    {
      $set: {
        couponCode: logic.normalizeCode(couponCode),
        attributionTokens: (tokens || []).slice(0, 5),
        expiresAt
      }
    },
    { upsert: true }
  );
}

async function loadDecision({ user, course, couponCode, tokens, couponVerified = false }) {
  const settings = await getSettings();
  const code = logic.normalizeCode(couponCode);
  let coupon = null;
  let couponProfile = null;
  if (code) {
    const platform = await CourseCoupon.findOne({ code }).select('_id').lean();
    if (!platform) {
      coupon = await Coupon.findOne({ code }).lean();
      if (coupon) couponProfile = await Profile.findById(coupon.affiliateId).lean();
    }
  }
  const config = await CourseConfig.findOne({ course: course._id }).lean();
  let referral = null;
  if (tokens && tokens.length) {
    referral = await Attribution.findOne({ token: { $in: tokens }, expiresAt: { $gt: new Date() } })
      .sort({ createdAt: -1 })
      .lean();
  }
  const referralProfile = referral ? await Profile.findById(referral.affiliateId).lean() : null;
  // couponVerified: this payment was priced with this coupon (server order or
  // a use consumed here). Its own use can take usedCount to maxUses, which must
  // not strip the partner of the very sale that used it.
  const couponUsable = coupon && (couponVerified ? coupon.isActive !== false : couponLive(coupon));
  let decision = logic.decideAttribution({
    couponProfile,
    referralProfile,
    referralExpiresAt: referral ? referral.expiresAt : null,
    courseEligible: Boolean(config && config.affiliateEnabled),
    referralAllowed: config ? config.referralAllowed !== false : false,
    couponAllowed: config ? config.couponAllowed !== false : false,
    couponActive: Boolean(couponUsable && couponApplies(coupon, course.courseId)),
    selfReferral: false,
    selfReferralAllowed: Boolean(settings.selfReferralAllowed)
  });
  if (decision.ok && logic.isSelfReferral(user, decision.profile) && !settings.selfReferralAllowed) {
    decision = { ok: false, reason: 'self_referral', profile: decision.profile, source: decision.source };
  }
  return { settings, coupon, config, referral, decision };
}

async function ensureCommissionLedger(sale) {
  if (!sale || sale.commissionAmountPaise <= 0 || sale.commissionStatus === 'rejected') return;
  const existing = await Ledger.findOne({ saleId: sale._id, type: 'SALE_COMMISSION' }).select('_id').lean();
  if (existing) return;
  try {
    await Ledger.create({
      affiliateId: sale.affiliateId,
      type: 'SALE_COMMISSION',
      amountPaise: sale.commissionAmountPaise,
      direction: 'credit',
      status: sale.commissionStatus === 'pending' ? 'pending' : (sale.commissionStatus === 'available' || sale.commissionStatus === 'paid' ? 'available' : sale.commissionStatus),
      saleId: sale._id,
      availableAt: sale.availableAt,
      description: `Commission on ${sale.courseTitle}`
    });
  } catch (err) {
    if (err.code !== 11000) throw err;
  }
}

async function recordVerifiedCourseSale({
  user,
  course,
  couponCode,
  razorpayPaymentId,
  razorpayOrderId,
  eligiblePaise,
  originalPaise,
  tokens,
  couponVerified = false
}) {
  const settings = await getSettings();
  if (!logic.programEnabled(settings)) return { skipped: true, reason: 'program_disabled' };
  if (!user || !course) return { skipped: true, reason: 'missing_purchase' };
  const key = logic.idempotencyKeyFor(razorpayPaymentId, user._id, course._id);
  const existing = await Sale.findOne({ idempotencyKey: key });
  if (existing) {
    await ensureCommissionLedger(existing);
    return { sale: await applyRecordedRefunds(existing), duplicate: true };
  }
  const intent = await Intent.findOne({
    userId: user._id,
    courseKey: course.courseId,
    expiresAt: { $gt: new Date() }
  }).lean();
  const merged = logic.collectAttributionTokens(null, [...(tokens || []), ...((intent && intent.attributionTokens) || [])]);
  const loaded = await loadDecision({ user, course, couponCode, tokens: merged, couponVerified });
  const { decision, coupon, config, referral } = loaded;
  if (!decision.ok && decision.reason === 'self_referral') {
    await flagOnce(decision.profile._id, 'self_referral', 'A partner purchase matched their own referral or coupon.');
    try {
      const sale = await Sale.create({
        affiliateId: decision.profile._id,
        studentId: user._id,
        customerLabel: logic.customerLabel(user._id),
        orderRef: logic.orderLabel(razorpayPaymentId, key),
        idempotencyKey: key,
        razorpayPaymentId: razorpayPaymentId || '',
        razorpayOrderId: razorpayOrderId || '',
        course: course._id,
        courseId: course.courseId,
        courseTitle: course.title,
        attributionSource: decision.source || 'REFERRAL_LINK',
        couponCode: logic.normalizeCode(couponCode),
        originalAmountPaise: originalPaise,
        discountAmountPaise: Math.max(0, originalPaise - eligiblePaise),
        eligibleAmountPaise: eligiblePaise,
        commissionRateBps: 0,
        commissionAmountPaise: 0,
        netCommissionPaise: 0,
        commissionStatus: 'rejected',
        reason: 'self_referral',
        purchasedAt: new Date()
      });
      return { sale, rejected: true };
    } catch (err) {
      if (err.code === 11000) return { duplicate: true, sale: await Sale.findOne({ idempotencyKey: key }) };
      throw err;
    }
  }
  if (!decision.ok && decision.reason === 'suspended' && decision.profile) {
    await flagOnce(decision.profile._id, 'suspended_traffic', 'A purchase arrived for a suspended partner.');
    return { skipped: true, reason: 'suspended' };
  }
  if (!decision.ok) return { skipped: true, reason: decision.reason || 'no_valid_attribution' };

  const pair = await PairRate.findOne({ affiliateId: decision.profile._id, course: course._id }).lean();
  const rateBps = logic.resolveCommissionBps({
    settings,
    pairOverrideBps: pair ? pair.rateBps : null,
    couponRateBps: coupon ? coupon.commissionRateBps : null,
    attributionSource: decision.source,
    courseRateBps: config ? config.commissionRateBps : null,
    affiliateRateBps: decision.profile.commissionRateOverrideBps
  });
  const commissionAmountPaise = logic.commissionPaise(eligiblePaise, rateBps);
  const availableAt = new Date(Date.now() + (settings.holdDays || 7) * 86400000);
  const discountAmountPaise = Math.max(0, originalPaise - eligiblePaise);
  try {
    let sale = await Sale.create({
      affiliateId: decision.profile._id,
      studentId: user._id,
      customerLabel: logic.customerLabel(user._id),
      orderRef: logic.orderLabel(razorpayPaymentId, key),
      idempotencyKey: key,
      razorpayPaymentId: razorpayPaymentId || '',
      razorpayOrderId: razorpayOrderId || '',
      course: course._id,
      courseId: course.courseId,
      courseTitle: course.title,
      attributionSource: decision.source,
      couponId: decision.source === 'AFFILIATE_COUPON' && coupon ? coupon._id : null,
      couponCode: decision.source === 'AFFILIATE_COUPON' && coupon ? coupon.code : '',
      campaign: referral && String(referral.affiliateId) === String(decision.profile._id) ? (referral.campaign || '') : '',
      originalAmountPaise: originalPaise,
      discountAmountPaise,
      eligibleAmountPaise: eligiblePaise,
      commissionRateBps: rateBps,
      commissionAmountPaise,
      reversedCommissionPaise: 0,
      netCommissionPaise: commissionAmountPaise,
      commissionStatus: commissionAmountPaise > 0 ? 'pending' : 'cancelled',
      reason: commissionAmountPaise > 0 ? '' : 'zero_eligible_amount',
      availableAt,
      purchasedAt: new Date()
    });
    await ensureCommissionLedger(sale);
    sale = await applyRecordedRefunds(sale);
    await notify('affiliate', {
      affiliateId: decision.profile._id,
      type: 'sale',
      title: 'New course sale',
      body: `${course.title} · ${sale.orderRef} · commission ${sale.commissionStatus}`
    });
    // Only the request that created the sale gets here (a racing duplicate
    // lands in the 11000 branch below), and the email is keyed on the sale id.
    // The partner sees the course, amounts and anonymised order reference; no
    // student name or email.
    const partner = decision.profile;
    if (!sale.refundedAmountPaise) transactionalEmails.dispatch(() => transactionalEmails.sendPartnerSaleEmail({
      profile: { email: partner.email, displayName: partner.displayName },
      sale,
      rateLabel: logic.bpsToLabel(rateBps)
    }));
    return { sale, duplicate: false };
  } catch (err) {
    if (err.code === 11000) {
      const sale = await Sale.findOne({ idempotencyKey: key });
      if (sale) {
        await ensureCommissionLedger(sale);
        return { sale: await applyRecordedRefunds(sale), duplicate: true };
      }
    }
    throw err;
  }
}

async function releaseDueCommissions(scope = {}) {
  await recoverRecordedRefunds(scope);
  await settlement.recover(scope);
  await settlement.releaseDue(scope);
}

async function ledgerSummary(affiliateId) {
  const match = affiliateId ? { affiliateId } : {};
  await releaseDueCommissions(match);
  const rows = await Ledger.aggregate([
    { $match: match },
    { $group: { _id: { status: '$status', type: '$type' }, amount: { $sum: '$amountPaise' } } }
  ]);
  return reduceLedgerRows(rows);
}

/** Balances for several partners at once, for the Super Admin partner table. */
async function ledgerByAffiliate(ids) {
  if (!ids.length) return new Map();
  await releaseDueCommissions({ affiliateId: { $in: ids } });
  const rows = await Ledger.aggregate([
    { $match: { affiliateId: { $in: ids } } },
    { $group: { _id: { affiliateId: '$affiliateId', status: '$status', type: '$type' }, amount: { $sum: '$amountPaise' } } }
  ]);
  const grouped = new Map();
  for (const row of rows) {
    const key = String(row._id.affiliateId);
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push({ _id: { status: row._id.status, type: row._id.type }, amount: row.amount });
  }
  const result = new Map();
  for (const [key, list] of grouped) result.set(key, reduceLedgerRows(list));
  return result;
}

function reduceLedgerRows(rows) {
  const summary = {
    pendingPaise: 0,
    availablePaise: 0,
    paidPaise: 0,
    lifetimeEarnedPaise: 0,
    refundAdjustmentPaise: 0
  };
  for (const row of rows) {
    if (row._id.status === 'pending') summary.pendingPaise += row.amount;
    if (row._id.status === 'available') summary.availablePaise += row.amount;
    // A payout is a negative ledger row. It must come out of the payable
    // balance, otherwise the same commission can be requested and paid again.
    if (row._id.type === 'PAYOUT' && row._id.status === 'paid') {
      summary.paidPaise += Math.abs(row.amount);
      summary.availablePaise += row.amount;
    }
    if (row._id.type === 'SALE_COMMISSION') summary.lifetimeEarnedPaise += row.amount;
    if (row._id.type === 'BONUS' && row.amount > 0) summary.lifetimeEarnedPaise += row.amount;
    if (row._id.type === 'REFUND_REVERSAL' || row._id.type === 'REVERSAL') summary.refundAdjustmentPaise += row.amount;
  }
  summary.outstandingPaise = summary.pendingPaise + summary.availablePaise;
  return summary;
}

async function applyRecordedRefunds(sale) {
  if (!sale.razorpayPaymentId) return sale;
  const pending = await RefundEvent.find({ paymentId: sale.razorpayPaymentId, appliedAt: null }).sort({ createdAt: 1 });
  for (const refund of pending) {
    const result = await applySaleRefund({ saleId: sale._id, amountPaise: refund.amountPaise, reference: refund.reference });
    if (result.error) throw new Error(result.error);
    await RefundEvent.updateOne({ _id: refund._id }, { $set: { appliedAt: new Date() } });
  }
  return pending.length ? Sale.findById(sale._id) : sale;
}

async function recoverRecordedRefunds(scope = {}) {
  let batch;
  do {
    batch = await RefundEvent.aggregate([
      { $match: { appliedAt: null } },
      { $lookup: { from: Sale.collection.name, localField: 'paymentId', foreignField: 'razorpayPaymentId', as: 'sales' } },
      { $unwind: '$sales' },
      ...(scope.affiliateId ? [{ $match: { 'sales.affiliateId': scope.affiliateId } }] : []),
      { $limit: 200 }
    ]);
    for (const row of batch) await applyRecordedRefunds(row.sales);
  } while (batch.length === 200);
}

async function recordRefundEvent({ paymentId, amountPaise, reference }) {
  const ref = logic.plainText(reference, 80);
  const payment = logic.plainText(paymentId, 120);
  const amount = logic.truncInt(amountPaise);
  if (!ref || !payment || !(amount > 0)) throw new Error('Refund event is missing its reference, payment or amount.');
  try {
    await RefundEvent.updateOne({ reference: ref }, { $setOnInsert: { reference: ref, paymentId: payment, amountPaise: amount } }, { upsert: true });
  } catch (err) { if (err.code !== 11000) throw err; }
  const saved = await RefundEvent.findOne({ reference: ref }).lean();
  if (!saved || saved.paymentId !== payment || saved.amountPaise !== amount) throw new Error('Refund event conflicts with its recorded amount; reconciliation required.');
  const sale = await Sale.findOne({ razorpayPaymentId: payment });
  if (sale) await applyRecordedRefunds(sale);
  return { queued: !sale };
}

async function applySaleRefund({ saleId, paymentId, amountPaise, reference, admin }) {
  if (saleId && !mongoose.Types.ObjectId.isValid(String(saleId))) return { error: 'Sale not found.', status: 404 };
  const found = saleId
    ? await Sale.findById(saleId).select('_id').lean()
    : await Sale.findOne({ razorpayPaymentId: String(paymentId || '') }).select('_id').lean();
  if (!found) return saleId ? { error: 'Sale not found.', status: 404 } : { ignored: true };
  const ref = logic.plainText(reference, 80);
  if (!ref) return { error: 'A refund reference is required so the adjustment is not applied twice.', status: 400 };
  const additional = Math.max(0, logic.truncInt(amountPaise) || 0);
  if (additional <= 0) return { error: 'Refund amount must be greater than zero.', status: 400 };
  let sale;
  let plan;
  let previousStatus;
  // A bounded compare-and-swap loop serialises different refunds on one sale.
  // The amount update and durable recovery plan are one atomic document write.
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const current = await Sale.findById(found._id);
    if (current.pendingRefund) {
      await settlement.resumeRefund(current);
      continue;
    }
    if ((current.processedRefundIds || []).includes(ref)) return { sale: current, duplicate: true };
    plan = logic.planRefund({ eligiblePaise: current.eligibleAmountPaise,
      alreadyRefundedPaise: current.refundedAmountPaise, additionalRefundPaise: additional,
      rateBps: current.commissionRateBps, originalCommissionPaise: current.commissionAmountPaise,
      alreadyReversedPaise: current.reversedCommissionPaise, saleStatus: current.commissionStatus });
    previousStatus = current.commissionStatus;
    const ledgerStatus = previousStatus === 'paid' || previousStatus === 'available'
      || current.commissionReleasedAt ? 'available' : (plan.nextStatus === 'refunded' ? 'refunded' : 'pending');
    sale = await Sale.findOneAndUpdate({ _id: current._id, pendingRefund: null,
      processedRefundIds: { $ne: ref }, commissionStatus: previousStatus,
      refundedAmountPaise: current.refundedAmountPaise,
      reversedCommissionPaise: current.reversedCommissionPaise }, { $set: {
      refundedAmountPaise: plan.nextRefunded, reversedCommissionPaise: plan.nextReversed,
      netCommissionPaise: plan.targetNet, commissionStatus: plan.nextStatus,
      pendingRefund: { reference: ref, amountPaise: additional, deltaPaise: plan.delta,
        previousStatus, ledgerStatus, startedAt: new Date() }
    } }, { new: true });
    if (sale) break;
  }
  if (!sale) return { error: 'This sale is being updated. Retry the same refund reference.', status: 409 };
  sale = await settlement.resumeRefund(sale);
  const since = new Date(Date.now() - 30 * 86400000);
  const refunds = await Sale.countDocuments({
    affiliateId: sale.affiliateId,
    refundedAmountPaise: { $gt: 0 },
    updatedAt: { $gte: since }
  });
  if (refunds >= 3) {
    await flagOnce(sale.affiliateId, 'repeated_refunds', 'This partner has several refunded course sales in 30 days.');
  }
  await writeAudit(admin, 'refund_commission_adjusted', 'sale', sale._id,
    { status: previousStatus }, { status: sale.commissionStatus, deltaPaise: plan.delta, reference: ref });
  await notify('affiliate', {
    affiliateId: sale.affiliateId,
    type: 'refund',
    title: 'Commission adjusted after refund',
    body: `${sale.orderRef} was adjusted by a course refund.`
  });
  await notify('super_admin', {
    type: 'refund',
    title: 'Refund commission adjustment',
    body: `${sale.orderRef} · ${plan.delta} paise`,
    affiliateId: sale.affiliateId
  });
  return { sale, deltaPaise: plan.delta };
}

async function balancesFor(affiliateId) {
  return ledgerSummary(affiliateId);
}

async function acceptTerms(profile, req) {
  const settings = await getSettings();
  if (profile.status === 'suspended' || profile.status === 'rejected') {
    return { error: 'This partner profile cannot accept terms while suspended.', status: 403 };
  }
  profile.termsAcceptedVersion = settings.termsVersion;
  profile.termsAcceptedAt = new Date();
  profile.termsAcceptedIp = String((req && req.ip) || '').slice(0, 64);
  if (profile.status === 'pending_terms') profile.status = 'active';
  await profile.save();
  await Coupon.updateOne({ affiliateId: profile._id, isPrimary: true }, { $set: { isActive: true } });
  // One confirmation per accepted terms version.
  if (profile.status === 'active') {
    partnerMailOnce(`affiliate_terms:${profile._id}:${settings.termsVersion}`, 'affiliate_terms', profile.email,
      partnerMails.termsAcceptedMail({
        name: profile.displayName,
        code: profile.affiliateCode,
        rateLabel: logic.bpsToLabel(profile.commissionRateOverrideBps || settings.defaultCommissionBps),
        termsVersion: settings.termsVersion,
        acceptedAt: profile.termsAcceptedAt,
        origin: publicOrigin(),
        contactEmail: logic.partnershipEmail(settings)
      }));
  }
  return { profile: presentProfile(profile, { self: true }) };
}

async function updateOwnProfile(profile, body) {
  if (body.displayName !== undefined) profile.displayName = logic.plainText(body.displayName, 80) || profile.displayName;
  if (body.mobile !== undefined) {
    const mobile = logic.mobileDigits(body.mobile);
    if (!logic.validMobile(mobile)) return { error: 'Enter a 10-digit mobile number.', status: 400 };
    profile.mobile = mobile;
  }
  profile.brandName = body.brandName !== undefined ? logic.plainText(body.brandName, 120) : profile.brandName;
  if (body.youtubeUrl !== undefined) profile.youtubeUrl = logic.safeUrl(body.youtubeUrl);
  if (body.instagramUrl !== undefined) profile.instagramUrl = logic.safeUrl(body.instagramUrl);
  if (body.telegramUrl !== undefined) profile.telegramUrl = logic.safeUrl(body.telegramUrl);
  if (body.websiteUrl !== undefined) profile.websiteUrl = logic.safeUrl(body.websiteUrl);
  if (body.primaryAudience !== undefined) profile.primaryAudience = logic.plainText(body.primaryAudience, 160);
  if (body.audienceSize !== undefined) profile.audienceSize = logic.plainText(body.audienceSize, 40);
  if (body.niche !== undefined) profile.niche = logic.plainText(body.niche, 160);
  await profile.save();
  return { profile: presentProfile(profile, { self: true }) };
}

function validatePayoutProfile(body) {
  const method = body.method === 'bank' ? 'bank' : (body.method === 'upi' ? 'upi' : '');
  if (!method) return { error: 'Choose UPI or bank transfer.', status: 400 };
  if (method === 'upi') {
    const upiId = logic.plainText(body.upiId, 80);
    if (!/^[\w.\-]{2,}@[A-Za-z]{2,}$/.test(upiId)) return { error: 'Enter a valid UPI ID.', status: 400 };
    return { value: { method, upiId, accountHolderName: '', bankAccount: '', ifsc: '' } };
  }
  const accountHolderName = logic.plainText(body.accountHolderName, 80);
  const bankAccount = String(body.bankAccount || '').replace(/\s/g, '');
  const ifsc = String(body.ifsc || '').trim().toUpperCase();
  if (accountHolderName.length < 2) return { error: 'Enter the account holder name.', status: 400 };
  if (!/^[0-9]{9,18}$/.test(bankAccount)) return { error: 'Enter a valid bank account number.', status: 400 };
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc)) return { error: 'Enter a valid IFSC.', status: 400 };
  return { value: { method, upiId: '', accountHolderName, bankAccount, ifsc } };
}

async function savePayoutProfile(profile, body) {
  if (profile.status !== 'active') return { error: 'Accept the partner terms before adding payout details.', status: 403 };
  const parsed = validatePayoutProfile(body || {});
  if (parsed.error) return parsed;
  profile.payoutProfile = parsed.value;
  await profile.save();
  return { payout: presentPayoutMasked(profile) };
}

async function requestPayout(profile, body) {
  const settings = await getSettings();
  if (profile.status !== 'active') return { error: 'Affiliate suspended.', status: 403 };
  if (!profile.payoutProfile || !profile.payoutProfile.method) {
    return { error: 'Add a payout method before requesting a payout.', status: 400 };
  }
  const open = await Payout.findOne({ affiliateId: profile._id, status: { $in: OPEN_PAYOUT } }).select('_id').lean();
  if (open) return { error: 'Payout request already pending.', status: 409 };
  const summary = await ledgerSummary(profile._id);
  const amount = body && body.amountPaise != null ? logic.truncInt(body.amountPaise) : summary.availablePaise;
  if (amount == null || amount <= 0) return { error: 'Insufficient payout balance.', status: 400 };
  if (amount > summary.availablePaise) return { error: 'Insufficient payout balance.', status: 400 };
  if (amount < settings.minimumPayoutPaise) {
    const short = settings.minimumPayoutPaise - summary.availablePaise;
    return {
      error: short > 0
        ? `Earn ₹${(short / 100).toFixed(2)} more before requesting a payout.`
        : 'The requested amount is below the minimum payout.',
      status: 400
    };
  }
  const snap = profile.payoutProfile;
  let payout;
  try {
    payout = await Payout.create({
      affiliateId: profile._id,
      amountPaise: amount,
      status: 'requested',
      method: snap.method,
      destinationSnapshot: {
        upiId: snap.upiId || '',
        accountHolderName: snap.accountHolderName || '',
        bankAccount: snap.bankAccount || '',
        ifsc: snap.ifsc || ''
      },
      requestedAt: new Date(),
      openFor: profile._id
    });
  } catch (err) {
    if (err.code === 11000) return { error: 'Payout request already pending.', status: 409 };
    throw err;
  }
  await notify('super_admin', {
    type: 'payout',
    title: 'New payout request',
    body: `${profile.displayName} requested a payout.`,
    affiliateId: profile._id
  });
  {
    const adminMail = partnerMails.payoutRequestedAdminMail({
      name: profile.displayName,
      code: profile.affiliateCode,
      amountPaise: amount,
      method: snap.method,
      origin: publicOrigin()
    });
    sendPartnerMail(logic.partnershipEmail(settings), adminMail.subject, adminMail.text, adminMail.html).catch(() => {});
  }
  const presented = presentPayout(payout, { full: false });
  partnerMailOnce(`affiliate_payout_requested:${payout._id}`, 'affiliate_payout_requested', profile.email,
    partnerMails.payoutRequestedMail({
      name: profile.displayName,
      amountPaise: amount,
      method: snap.method,
      destinationMasked: presented.destinationMasked,
      requestedAt: payout.requestedAt,
      origin: publicOrigin(),
      contactEmail: logic.partnershipEmail(settings)
    }));
  return { payout: presented };
}

function presentPayout(payout, { full = false, affiliate = null } = {}) {
  const dest = payout.destinationSnapshot || {};
  return {
    id: payout._id,
    affiliateId: payout.affiliateId,
    affiliateName: affiliate ? affiliate.displayName : undefined,
    affiliateCode: affiliate ? affiliate.affiliateCode : undefined,
    amountPaise: payout.amountPaise,
    paidAmountPaise: payout.paidAmountPaise || 0,
    status: payout.status,
    method: payout.method,
    destinationMasked: payout.method === 'upi' ? logic.maskUpi(dest.upiId) : logic.maskAccount(dest.bankAccount),
    destination: full ? {
      upiId: dest.upiId || '',
      accountHolderName: dest.accountHolderName || '',
      bankAccount: dest.bankAccount || '',
      ifsc: dest.ifsc || ''
    } : undefined,
    requestedAt: payout.requestedAt,
    paidAt: payout.paidAt,
    utr: payout.utr || '',
    note: full ? (payout.note || '') : ''
  };
}

async function markPayout(admin, id, body) {
  if (!mongoose.Types.ObjectId.isValid(String(id))) return { error: 'Payout not found.', status: 404 };
  const current = await Payout.findById(id).lean();
  if (!current) return { error: 'Payout not found.', status: 404 };
  const action = String(body.action || '');
  // Every transition is a conditional update on an open status, so two clicks
  // (or two Super Admin tabs) cannot both move the same payout.
  const transition = async (set, closes) => {
    const update = { $set: set };
    if (closes) update.$unset = { openFor: 1 };
    return Payout.findOneAndUpdate({ _id: current._id, status: { $in: OPEN_PAYOUT } }, update, { new: true });
  };
  if (action === 'reject' || action === 'cancel') {
    const status = action === 'reject' ? 'rejected' : 'cancelled';
    const payout = await transition({ status, note: logic.plainText(body.note, 500), processedBy: admin._id }, true);
    if (!payout) return { error: 'This payout can no longer be changed.', status: 409 };
    await writeAudit(admin, action === 'reject' ? 'payout_rejected' : 'payout_cancelled', 'payout', payout._id,
      { status: current.status }, { status: payout.status }, body.note);
    if (action === 'reject') {
      const owner = await Profile.findById(payout.affiliateId).select('email displayName').lean();
      if (owner && owner.email) {
        const settings = await getSettings();
        partnerMailOnce(`affiliate_payout_rejected:${payout._id}`, 'affiliate_payout_rejected', owner.email,
          partnerMails.payoutRejectedMail({
            name: owner.displayName,
            amountPaise: payout.amountPaise,
            requestedAt: payout.requestedAt,
            origin: publicOrigin(),
            contactEmail: logic.partnershipEmail(settings)
          }));
      }
    }
    return { payout: presentPayout(payout, { full: true }) };
  }
  if (action === 'review' || action === 'approve' || action === 'processing') {
    const map = { review: 'under_review', approve: 'approved', processing: 'processing' };
    const set = { status: map[action] };
    if (body.note) set.note = logic.plainText(body.note, 500);
    const payout = await transition(set, false);
    if (!payout) return { error: 'This payout can no longer be changed.', status: 409 };
    await writeAudit(admin, 'payout_status', 'payout', payout._id, { status: current.status }, { status: payout.status }, body.note);
    return { payout: presentPayout(payout, { full: true }) };
  }
  if (action !== 'paid') return { error: 'Unsupported payout action.', status: 400 };
  if (current.status === 'paid') {
    const repaired = await settlement.resumePayout(current);
    return { payout: presentPayout(repaired, { full: true }), duplicate: true };
  }
  if (!OPEN_PAYOUT.includes(current.status)) return { error: 'This payout can no longer be marked paid.', status: 409 };
  const paidAmount = logic.truncInt(body.paidAmountPaise != null && body.paidAmountPaise !== '' ? body.paidAmountPaise : current.amountPaise);
  if (paidAmount == null || paidAmount <= 0) return { error: 'Enter the paid amount.', status: 400 };
  const utr = logic.plainText(body.utr, 80);
  if (!utr) return { error: 'Enter the UTR or transaction reference.', status: 400 };
  const paidAt = body.paidAt ? new Date(body.paidAt) : new Date();
  if (Number.isNaN(paidAt.getTime())) return { error: 'Payment date is not valid.', status: 400 };
  const paidSet = {
    status: 'paid',
    settlementVersion: 1,
    allocationPlan: await settlement.payoutPlan(current.affiliateId, paidAmount),
    paidAmountPaise: paidAmount,
    paidAt,
    utr,
    note: logic.plainText(body.note, 500),
    processedBy: admin._id
  };
  if (body.method === 'upi' || body.method === 'bank') paidSet.method = body.method;
  let payout = await transition(paidSet, false);
  if (!payout) {
    const latest = await Payout.findById(current._id).lean();
    if (latest && latest.status === 'paid') {
      const repaired = await settlement.resumePayout(latest);
      return { payout: presentPayout(repaired, { full: true }), duplicate: true };
    }
    return { error: 'This payout can no longer be marked paid.', status: 409 };
  }
  payout = await settlement.resumePayout(payout);
  await writeAudit(admin, 'payout_marked_paid', 'payout', payout._id, null, { paidAmountPaise: paidAmount, utr }, body.note);
  const profile = await Profile.findById(payout.affiliateId).select('email displayName').lean();
  if (profile && profile.email) {
    const settings = await getSettings();
    partnerMailOnce(`affiliate_payout_paid:${payout._id}`, 'affiliate_payout_paid', profile.email,
      partnerMails.payoutPaidMail({
        name: profile.displayName,
        amountPaise: paidAmount,
        utr,
        paidAt,
        method: payout.method,
        origin: publicOrigin(),
        contactEmail: logic.partnershipEmail(settings)
      }));
  }
  return { payout: presentPayout(payout, { full: true }) };
}

async function manualAdjustment(admin, body) {
  const profile = await Profile.findById(body.affiliateId);
  if (!profile) return { error: 'Affiliate not found.', status: 404 };
  const type = String(body.type || '');
  if (!['BONUS', 'MANUAL_ADJUSTMENT', 'CORRECTION', 'REVERSAL'].includes(type)) {
    return { error: 'Choose an adjustment type.', status: 400 };
  }
  const reason = logic.plainText(body.reason, 500);
  if (reason.length < 8) return { error: 'Enter a reason of at least 8 characters.', status: 400 };
  let amount = logic.truncInt(body.amountPaise);
  if (amount == null || amount === 0) return { error: 'Enter a non-zero amount in paise.', status: 400 };
  if (type === 'BONUS') amount = Math.abs(amount);
  if (type === 'REVERSAL') amount = -Math.abs(amount);
  const entry = await Ledger.create({
    affiliateId: profile._id,
    type,
    amountPaise: amount,
    direction: amount >= 0 ? 'credit' : 'debit',
    status: 'available',
    description: reason,
    createdBy: admin._id
  });
  await writeAudit(admin, 'manual_adjustment', 'ledger', entry._id, null, { type, amountPaise: amount }, reason);
  return { entryId: entry._id, amountPaise: amount, type };
}

const UNLINKED = { $or: [{ userId: { $exists: false } }, { userId: null }] };
const CLAIM_TTL_MS = 15 * 60 * 1000;
const CLAIM_MAX_ATTEMPTS = 5;
const hashClaimCode = (code) => crypto.createHash('sha256').update(String(code)).digest('hex');

/**
 * Links a partner profile to an account whose email ownership is proven.
 * Only Google sign-in (email_verified) calls this; password sign-up does not
 * verify email, so it goes through startClaim/verifyClaim instead.
 */
async function linkAffiliateAccount(user, { emailVerified = false } = {}) {
  if (!user || !user.email || !emailVerified) return;
  const email = logic.normalizeEmail(user.email);
  const alreadyLinked = await Profile.exists({ userId: user._id });
  if (alreadyLinked) return;
  await Profile.updateOne(
    { email, ...UNLINKED },
    { $set: { userId: user._id, claimCodeHash: '', claimCodeExpiresAt: null, claimAttempts: 0 } }
  );
}

async function claimStatus(user) {
  const linked = await Profile.exists({ userId: user._id });
  if (linked) return { linked: true, claimable: false };
  const email = logic.normalizeEmail(user.email);
  const profile = email ? await Profile.findOne({ email, ...UNLINKED }).select('_id').lean() : null;
  return { linked: false, claimable: Boolean(profile), email: profile ? email : '' };
}

async function startClaim(user) {
  const email = logic.normalizeEmail(user.email);
  if (!email) return { error: 'Add an email to your TypingHub account first.', status: 400 };
  if (await Profile.exists({ userId: user._id })) return { error: 'This account is already linked to a partner profile.', status: 409 };
  const profile = await Profile.findOne({ email, ...UNLINKED });
  if (!profile) return { error: 'No partner profile is waiting for this email.', status: 404 };
  const code = String(crypto.randomInt(100000, 1000000));
  profile.claimCodeHash = hashClaimCode(code);
  profile.claimCodeExpiresAt = new Date(Date.now() + CLAIM_TTL_MS);
  profile.claimAttempts = 0;
  await profile.save();
  if (process.env.NODE_ENV === 'development') console.log(`[course affiliate] partner link code for ${email}: ${code}`);
  const codeMail = partnerMails.linkCodeMail({ name: profile.displayName, code, origin: publicOrigin() });
  const mail = await sendPartnerMail(email, codeMail.subject, codeMail.text, codeMail.html);
  return { sent: Boolean(mail && mail.sent), email };
}

async function verifyClaim(user, rawCode) {
  const email = logic.normalizeEmail(user.email);
  const code = String(rawCode || '').replace(/\D/g, '');
  const profile = email ? await Profile.findOne({ email, ...UNLINKED }) : null;
  if (!profile || !profile.claimCodeHash) return { error: 'Request a new code first.', status: 400 };
  if (!profile.claimCodeExpiresAt || profile.claimCodeExpiresAt.getTime() < Date.now()
    || (profile.claimAttempts || 0) >= CLAIM_MAX_ATTEMPTS) {
    profile.claimCodeHash = '';
    await profile.save();
    return { error: 'That code has expired. Request a new one.', status: 400 };
  }
  if (code.length !== 6 || !timingSafeCompare(profile.claimCodeHash, hashClaimCode(code))) {
    await Profile.updateOne({ _id: profile._id }, { $inc: { claimAttempts: 1 } });
    return { error: 'That code is not correct.', status: 400 };
  }
  const result = await Profile.updateOne(
    { _id: profile._id, ...UNLINKED },
    { $set: { userId: user._id, claimCodeHash: '', claimCodeExpiresAt: null, claimAttempts: 0 } }
  );
  if (!result.modifiedCount) return { error: 'This partner profile is already linked.', status: 409 };
  return { linked: true };
}

/** Owner fallback when email is unavailable: link after checking identity outside the site. */
async function adminLinkAccount(admin, id) {
  if (!mongoose.Types.ObjectId.isValid(String(id))) return { error: 'Affiliate not found.', status: 404 };
  const profile = await Profile.findById(id);
  if (!profile) return { error: 'Affiliate not found.', status: 404 };
  if (profile.userId) return { error: 'This partner is already linked to an account.', status: 409 };
  const user = await User.findOne({ email: profile.email }).select('_id email').lean();
  if (!user) return { error: 'No TypingHub account uses this partner email yet.', status: 404 };
  if (await Profile.exists({ userId: user._id })) return { error: 'That account is already linked to another partner.', status: 409 };
  profile.userId = user._id;
  profile.claimCodeHash = '';
  await profile.save();
  await writeAudit(admin, 'affiliate_account_linked', 'affiliate', profile._id, null, { userId: String(user._id) });
  return { profile: presentProfile(profile, { admin: true }) };
}

async function attachReferralRegistration(user, req) {
  if (!user) return;
  const tokens = logic.collectAttributionTokens(req);
  if (!tokens.length) return;
  const attribution = await Attribution.findOne({ token: { $in: tokens }, expiresAt: { $gt: new Date() } }).sort({ createdAt: -1 });
  if (!attribution) return;
  try {
    await Registration.create({
      affiliateId: attribution.affiliateId,
      userId: user._id,
      attributionId: attribution._id
    });
    await Profile.updateOne({ _id: attribution.affiliateId }, { $inc: { 'counters.registrations': 1 } });
  } catch (err) {
    if (err.code !== 11000) throw err;
  }
}

async function promotableCourses(profile) {
  const settings = await getSettings();
  const configs = await CourseConfig.find({ affiliateEnabled: true }).lean();
  const courses = await Course.find({ _id: { $in: configs.map((row) => row.course) }, isActive: true }).lean();
  const coupon = await Coupon.findOne({ affiliateId: profile._id, isPrimary: true }).lean();
  const pairs = await PairRate.find({ affiliateId: profile._id, course: { $in: courses.map((row) => row._id) } }).lean();
  const pairMap = new Map(pairs.map((row) => [String(row.course), row.rateBps]));
  const configMap = new Map(configs.map((row) => [String(row.course), row]));
  return courses.map((course) => {
    const config = configMap.get(String(course._id));
    const originalPaise = logic.rupeesToPaise(course.discountedPrice);
    const active = logic.programEnabled(settings) && profile.status === 'active';
    const referralAllowed = active && config.referralAllowed !== false;
    const couponAvailable = active && config.couponAllowed !== false && couponLive(coupon)
      && couponApplies(coupon, course.courseId);
    let discountPaise = 0;
    if (couponAvailable) {
      if (coupon.discountType === 'percentage') discountPaise = logic.commissionPaise(originalPaise, coupon.discountBps);
      if (coupon.discountType === 'flat') discountPaise = Math.min(originalPaise, coupon.discountPaise || 0);
    }
    const rateInput = { settings, pairOverrideBps: pairMap.get(String(course._id)) ?? null,
      courseRateBps: config.commissionRateBps, affiliateRateBps: profile.commissionRateOverrideBps };
    const referralRate = logic.resolveCommissionBps(rateInput);
    const couponRate = couponAvailable ? logic.resolveCommissionBps({ ...rateInput,
      attributionSource: 'AFFILIATE_COUPON', couponRateBps: coupon.commissionRateBps }) : null;
    const linkEstimate = referralAllowed ? logic.commissionPaise(originalPaise, referralRate) : null;
    const couponEstimate = couponAvailable ? logic.commissionPaise(Math.max(0, originalPaise - discountPaise), couponRate) : null;
    return {
      courseId: course.courseId, title: course.title, pricePaise: originalPaise,
      studentDiscountPaise: discountPaise,
      commissionRateBps: couponRate ?? referralRate,
      estimatedCommissionPaise: couponEstimate ?? linkEstimate ?? 0,
      estimatedReferralCommissionPaise: linkEstimate, estimatedCouponCommissionPaise: couponEstimate,
      referralCommissionRateBps: referralRate, couponCommissionRateBps: couponRate,
      couponAvailable, referralAllowed, couponCode: couponAvailable ? coupon.code : '',
      referralUrl: logic.buildReferralUrl(publicOrigin(), { code: profile.affiliateCode, courseId: course.courseId })
    };
  });
}

async function buildLink(profile, body) {
  if (!logic.programEnabled(await getSettings()) || profile.status !== 'active') return { error: 'Partner links are currently unavailable.', status: 403 };
  const courseId = logic.plainText(body.courseId, 80);
  if (courseId) {
    const course = await Course.findOne({ courseId, isActive: true }).select('_id').lean();
    if (!course) return { error: 'Course not found.', status: 404 };
    const config = await CourseConfig.findOne({ course: course._id, affiliateEnabled: true, referralAllowed: { $ne: false } }).select('_id').lean();
    if (!config) return { error: 'Course not eligible for affiliate commission.', status: 400 };
  }
  const campaign = logic.normalizeCampaign(body.campaign);
  return {
    url: logic.buildReferralUrl(publicOrigin(), {
      code: profile.affiliateCode,
      courseId: courseId || '',
      campaign
    }),
    campaign
  };
}

function presentSaleAffiliate(sale) {
  return {
    id: sale._id,
    orderRef: sale.orderRef,
    courseTitle: sale.courseTitle,
    courseId: sale.courseId,
    purchasedAt: sale.purchasedAt,
    eligibleAmountPaise: sale.eligibleAmountPaise,
    discountAmountPaise: sale.discountAmountPaise,
    commissionRateBps: sale.commissionRateBps,
    commissionAmountPaise: sale.commissionAmountPaise,
    netCommissionPaise: sale.netCommissionPaise,
    refundedAmountPaise: sale.refundedAmountPaise,
    status: sale.commissionStatus,
    attributionSource: sale.attributionSource,
    customerLabel: sale.customerLabel,
    availableAt: sale.availableAt
  };
}

async function listAffiliateSales(profile, query) {
  const { page, limit, skip } = logic.pageParams(query);
  const range = logic.resolveRange(query.range || 'lifetime', query.from, query.to);
  if (range.error) return { error: range.error, status: 400 };
  const filter = { affiliateId: profile._id, ...logic.rangeMatch(range) };
  if (query.status) filter.commissionStatus = String(query.status);
  const [items, total] = await Promise.all([
    Sale.find(filter).sort({ purchasedAt: -1 }).skip(skip).limit(limit).lean(),
    Sale.countDocuments(filter)
  ]);
  return { items: items.map(presentSaleAffiliate), page, limit, total };
}

async function affiliateAnalytics(profile, query) {
  const range = logic.resolveRange(query.range || '30d', query.from, query.to);
  if (range.error) return { error: range.error, status: 400 };
  const clickFilter = { affiliateId: profile._id, ...logic.rangeMatch(range, 'createdAt') };
  const saleFilter = { affiliateId: profile._id, commissionStatus: COUNTABLE_SALE, ...logic.rangeMatch(range) };
  const [clicks, sessions, registrations, sales, byCourse] = await Promise.all([
    Click.countDocuments(clickFilter),
    Click.distinct('sessionId', clickFilter),
    Registration.countDocuments({ affiliateId: profile._id, ...logic.rangeMatch(range, 'createdAt') }),
    Sale.aggregate([
      { $match: saleFilter },
      { $group: { _id: null, orders: { $sum: 1 }, revenue: { $sum: '$eligibleAmountPaise' }, commission: { $sum: '$netCommissionPaise' } } }
    ]),
    Sale.aggregate([
      { $match: saleFilter },
      { $group: {
        _id: '$courseId',
        title: { $first: '$courseTitle' },
        orders: { $sum: 1 },
        revenue: { $sum: '$eligibleAmountPaise' },
        commission: { $sum: '$netCommissionPaise' }
      } },
      { $sort: { revenue: -1 } }
    ])
  ]);
  const uniqueVisitors = sessions.filter(Boolean).length;
  const orders = sales[0] ? sales[0].orders : 0;
  const clickByCourse = await Click.aggregate([
    { $match: { ...clickFilter, courseId: { $gt: '' } } },
    { $group: { _id: '$courseId', clicks: { $sum: 1 } } }
  ]);
  const clickMap = new Map(clickByCourse.map((row) => [row._id, row.clicks]));
  return {
    range,
    clicks,
    uniqueVisitors,
    registrations,
    purchases: orders,
    revenuePaise: sales[0] ? sales[0].revenue : 0,
    commissionPaise: sales[0] ? sales[0].commission : 0,
    conversionRate: uniqueVisitors ? Number(((orders / uniqueVisitors) * 100).toFixed(2)) : 0,
    courses: byCourse.map((row) => ({
      courseId: row._id,
      title: row.title,
      clicks: clickMap.get(row._id) || 0,
      purchases: row.orders,
      revenuePaise: row.revenue,
      commissionPaise: row.commission,
      conversionRate: (clickMap.get(row._id) || 0)
        ? Number(((row.orders / clickMap.get(row._id)) * 100).toFixed(2))
        : 0
    }))
  };
}

async function dashboardFor(profile) {
  const [summary, coupon, courses, notifications, saleTotals, openPayout] = await Promise.all([
    ledgerSummary(profile._id),
    Coupon.findOne({ affiliateId: profile._id, isPrimary: true }).lean(),
    promotableCourses(profile),
    Notification.find({ affiliateId: profile._id }).sort({ createdAt: -1 }).limit(8).select('title body type createdAt read').lean(),
    Sale.aggregate([
      { $match: { affiliateId: profile._id, commissionStatus: COUNTABLE_SALE } },
      { $group: { _id: null, orders: { $sum: 1 }, revenue: { $sum: '$eligibleAmountPaise' } } }
    ]),
    Payout.findOne({ affiliateId: profile._id, status: { $in: OPEN_PAYOUT } }).select('amountPaise status requestedAt').lean()
  ]);
  const saleCount = saleTotals[0] ? saleTotals[0].orders : 0;
  const config = await publicConfig();
  return {
    profile: presentProfile(profile, { self: true }),
    program: config,
    referralUrl: logic.buildReferralUrl(publicOrigin(), { code: profile.affiliateCode }),
    coupon: coupon ? {
      code: coupon.code,
      isActive: config.programEnabled && profile.status === 'active' && couponLive(coupon),
      availabilityLabel: !config.programEnabled ? 'Program paused'
        : profile.status !== 'active' ? 'Partner inactive'
          : coupon.isActive === false ? 'Off'
            : coupon.validFrom && new Date(coupon.validFrom) > new Date() ? 'Not started'
              : coupon.validTo && new Date(coupon.validTo) < new Date() ? 'Expired'
                : coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses ? 'Limit reached' : 'Available',
      discountType: coupon.discountType,
      discountBps: coupon.discountBps,
      discountPaise: coupon.discountPaise
    } : null,
    balances: summary,
    salesCount: saleCount,
    revenuePaise: saleTotals[0] ? saleTotals[0].revenue : 0,
    openPayout: openPayout ? { amountPaise: openPayout.amountPaise, status: openPayout.status, requestedAt: openPayout.requestedAt } : null,
    courses,
    notifications,
    showOnboarding: saleCount === 0,
    termsAccepted: profile.termsAcceptedVersion === config.termsVersion && profile.status === 'active'
  };
}

async function submitCourseRequest({ user, affiliate, body }) {
  const settings = await getSettings();
  const kind = affiliate ? 'affiliate' : 'student';
  if (!logic.courseRequestsEnabled(settings, kind)) {
    return { error: 'Course requests are currently unavailable.', status: 403 };
  }
  const title = logic.plainText(body.requestedTitle || body.courseName, 140);
  const normalized = logic.normalizeTitle(title);
  if (normalized.length < 3) return { error: 'Enter the course name you need.', status: 400 };
  const mine = await Request.findOne({ userId: user._id, normalizedTitle: normalized }).select('canonicalDemandId').lean();
  if (mine) {
    return { alreadyMine: true, message: 'You have already requested this course.', demandId: mine.canonicalDemandId };
  }
  let demand = await Demand.findOne({ normalizedTitle: normalized });
  if (!demand) {
    try {
      demand = await Demand.create({
        canonicalTitle: title,
        normalizedTitle: normalized,
        targetExam: logic.plainText(body.targetExam, 120),
        status: 'new',
        statusHistory: [{ status: 'new', at: new Date() }]
      });
    } catch (err) {
      if (err.code !== 11000) throw err;
      demand = await Demand.findOne({ normalizedTitle: normalized });
    }
  }
  await Request.create({
    requesterType: kind,
    userId: user._id,
    affiliateId: affiliate ? affiliate._id : null,
    requestedTitle: title,
    normalizedTitle: normalized,
    targetExam: logic.plainText(body.targetExam, 120),
    description: logic.plainText(body.description, 1000),
    reason: logic.plainText(body.reason, 1000),
    audienceDemand: logic.plainText(body.audienceDemand, 120),
    referenceLink: logic.safeUrl(body.referenceLink),
    canonicalDemandId: demand._id
  });
  const counts = await recountDemand(demand._id);
  const total = counts.students + counts.affiliates;
  await maybeDemandAlert(demand, total);
  return {
    created: true,
    demandId: demand._id,
    total,
    message: total > 1
      ? 'Thanks — other students have requested this course too. Your request has been added.'
      : 'Your course request has been sent to TypingHub.'
  };
}

async function recountDemand(demandId) {
  const [students, affiliates, last] = await Promise.all([
    Request.countDocuments({ canonicalDemandId: demandId, requesterType: 'student' }),
    Request.countDocuments({ canonicalDemandId: demandId, requesterType: 'affiliate' }),
    Request.findOne({ canonicalDemandId: demandId }).sort({ createdAt: -1 }).select('createdAt').lean()
  ]);
  await Demand.updateOne({ _id: demandId }, {
    $set: {
      studentRequestCount: students,
      affiliateRequestCount: affiliates,
      lastRequestedAt: last ? last.createdAt : new Date()
    }
  });
  return { students, affiliates };
}

async function maybeDemandAlert(demand, total) {
  const marks = [10, 25, 50, 100];
  const fresh = marks.find((mark) => total >= mark && !(demand.notifiedThresholds || []).includes(mark));
  if (!fresh) return;
  await Demand.updateOne({ _id: demand._id }, { $addToSet: { notifiedThresholds: fresh } });
  await notify('super_admin', {
    type: 'demand',
    title: 'High course demand',
    body: `${demand.canonicalTitle} now has ${total} requests.`
  });
}

const DEMAND_SORTS = {
  most_requested: { studentRequestCount: -1, affiliateRequestCount: -1 },
  newest: { createdAt: -1 },
  last_updated: { updatedAt: -1 },
  student: { studentRequestCount: -1 },
  affiliate: { affiliateRequestCount: -1 }
};

async function listDemands(query) {
  const { page, limit, skip } = logic.pageParams(query);
  const filter = {};
  if (query.status) filter.status = String(query.status);
  if (query.search) {
    filter.canonicalTitle = new RegExp(logic.escapeRegex(logic.plainText(query.search, 80)), 'i');
  }
  // Trend = requests in the last 30 days. "Fastest growing" ranks by it.
  const since = new Date(Date.now() - 30 * 86400000);
  const recentRows = await Request.aggregate([
    { $match: { createdAt: { $gte: since } } },
    { $group: { _id: '$canonicalDemandId', recent: { $sum: 1 } } }
  ]);
  const recent = new Map(recentRows.map((row) => [String(row._id), row.recent]));
  let items;
  let total;
  if (query.sort === 'fastest') {
    const all = await Demand.find(filter).limit(2000).lean();
    all.sort((a, b) => (recent.get(String(b._id)) || 0) - (recent.get(String(a._id)) || 0)
      || new Date(b.lastRequestedAt) - new Date(a.lastRequestedAt));
    total = all.length;
    items = all.slice(skip, skip + limit);
  } else {
    const sort = DEMAND_SORTS[query.sort] || DEMAND_SORTS.most_requested;
    [items, total] = await Promise.all([
      Demand.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Demand.countDocuments(filter)
    ]);
  }
  const withUnique = await Promise.all(items.map(async (item) => {
    const uniqueUsers = await Request.distinct('userId', { canonicalDemandId: item._id });
    return {
      ...item,
      id: item._id,
      total: (item.studentRequestCount || 0) + (item.affiliateRequestCount || 0),
      uniqueUsers: uniqueUsers.length,
      last30Days: recent.get(String(item._id)) || 0
    };
  }));
  return { items: withUnique, page, limit, total };
}

async function demandDetail(id) {
  const demand = await Demand.findById(id).lean();
  if (!demand) return { error: 'Course demand not found.', status: 404 };
  const requests = await Request.find({ canonicalDemandId: id }).sort({ createdAt: -1 }).limit(100).lean();
  const userIds = requests.map((row) => row.userId);
  const users = await User.find({ _id: { $in: userIds } }).select('name email').lean();
  const names = new Map(users.map((user) => [String(user._id), user]));
  let linkedCourse = null;
  if (demand.linkedCourseId) {
    linkedCourse = await Course.findById(demand.linkedCourseId).select('courseId title').lean();
  }
  return {
    demand: { ...demand, id: demand._id, total: (demand.studentRequestCount || 0) + (demand.affiliateRequestCount || 0) },
    requests: requests.map((row) => ({
      id: row._id,
      requesterType: row.requesterType,
      requestedTitle: row.requestedTitle,
      targetExam: row.targetExam,
      description: row.description,
      reason: row.reason,
      audienceDemand: row.audienceDemand,
      referenceLink: row.referenceLink,
      createdAt: row.createdAt,
      requesterName: names.get(String(row.userId)) ? names.get(String(row.userId)).name : ''
    })),
    linkedCourse
  };
}

async function updateDemand(admin, id, body) {
  const demand = await Demand.findById(id);
  if (!demand) return { error: 'Course demand not found.', status: 404 };
  const allowed = ['new', 'reviewing', 'planned', 'launching_soon', 'launched', 'not_planned', 'archived'];
  const previous = demand.status;
  if (body.canonicalTitle) {
    const title = logic.plainText(body.canonicalTitle, 140);
    const normalized = logic.normalizeTitle(title);
    if (normalized.length < 3) return { error: 'Enter a course name.', status: 400 };
    const clash = await Demand.findOne({ normalizedTitle: normalized, _id: { $ne: demand._id } }).select('_id').lean();
    if (clash) return { error: 'Another demand record already uses that name. Merge them instead.', status: 409 };
    demand.canonicalTitle = title;
    demand.normalizedTitle = normalized;
  }
  if (body.targetExam !== undefined) demand.targetExam = logic.plainText(body.targetExam, 120);
  if (body.internalNotes !== undefined) demand.internalNotes = logic.plainText(body.internalNotes, 2000);
  if (body.status) {
    if (!allowed.includes(body.status)) return { error: 'Unknown demand status.', status: 400 };
    demand.status = body.status;
    demand.statusHistory.push({ status: body.status, at: new Date(), by: admin._id });
  }
  if (body.linkedCourseId) {
    const course = await findCourse(body.linkedCourseId);
    if (!course) return { error: 'Course not found.', status: 404 };
    demand.linkedCourseId = course._id;
    if (body.status === 'launched' || demand.status === 'launched') {
      demand.status = 'launched';
      demand.launchedAt = demand.launchedAt || new Date();
      await announceLaunch(demand, course);
    }
  }
  await demand.save();
  await writeAudit(admin, 'course_demand_updated', 'demand', demand._id, { status: previous }, { status: demand.status });
  return { demand };
}

async function announceLaunch(demand, course) {
  const config = await CourseConfig.findOne({ course: course._id }).lean();
  const requests = await Request.find({ canonicalDemandId: demand._id }).limit(150).lean();
  const affiliateIds = [...new Set(requests.filter((row) => row.affiliateId).map((row) => String(row.affiliateId)))];
  for (const affiliateId of affiliateIds) {
    await notify('affiliate', {
      affiliateId,
      type: 'course_launched',
      title: 'Your requested course is now available',
      body: config && config.affiliateEnabled
        ? `${course.title} can be promoted from your course list.`
        : `${course.title} is on TypingHub. Promotion opens when TypingHub enables it for partners.`
    });
  }
  const studentIds = requests.filter((row) => row.requesterType === 'student').map((row) => row.userId).slice(0, 100);
  const students = await User.find({ _id: { $in: studentIds } }).select('email name').lean();
  for (const student of students) {
    if (!student.email) continue;
    // Keyed per demand and student: saving an already-launched demand again
    // must not email the same students twice.
    partnerMailOnce(`course_launch:${demand._id}:${student._id}`, 'course_launch', student.email,
      partnerMails.courseLaunchedMail({ name: student.name, courseTitle: course.title, origin: publicOrigin() }));
  }
}

async function mergeDemands(admin, body) {
  const source = await Demand.findById(body.sourceId);
  const target = await Demand.findById(body.targetId);
  if (!source || !target) return { error: 'Course demand not found.', status: 404 };
  if (String(source._id) === String(target._id)) return { error: 'Choose two different requests.', status: 400 };
  await Request.updateMany({ canonicalDemandId: source._id }, { $set: { canonicalDemandId: target._id } });
  await recountDemand(target._id);
  await Demand.deleteOne({ _id: source._id });
  await writeAudit(admin, 'course_demand_merged', 'demand', target._id, { source: source.canonicalTitle }, { target: target.canonicalTitle });
  return { targetId: target._id };
}

async function setCourseAffiliateConfig(admin, body) {
  const course = await findCourse(body.courseId);
  if (!course) return { error: 'Course not found.', status: 404 };
  const settings = await getSettings();
  let rate = null;
  if (body.commissionPercent !== undefined && body.commissionPercent !== null && body.commissionPercent !== '') {
    const rated = rateFromBody(body, settings);
    if (rated.error) return rated;
    rate = rated.bps;
  } else if (body.clearCommission) {
    rate = null;
  } else if (body.keepCommission) {
    const existing = await CourseConfig.findOne({ course: course._id }).lean();
    rate = existing ? existing.commissionRateBps : null;
  }
  const previous = await CourseConfig.findOne({ course: course._id }).lean();
  const doc = await CourseConfig.findOneAndUpdate(
    { course: course._id },
    {
      $set: {
        affiliateEnabled: Boolean(body.affiliateEnabled),
        commissionRateBps: rate,
        couponAllowed: body.couponAllowed !== false,
        referralAllowed: body.referralAllowed !== false
      }
    },
    { upsert: true, new: true }
  );
  await writeAudit(admin, 'course_affiliate_changed', 'course', course._id, previous, {
    affiliateEnabled: doc.affiliateEnabled,
    commissionRateBps: doc.commissionRateBps
  });
  return { courseId: course.courseId, config: doc };
}

async function listCourseConfigs() {
  const [courses, configs] = await Promise.all([
    Course.find().sort({ title: 1 }).select('courseId title discountedPrice isActive').lean(),
    CourseConfig.find().lean()
  ]);
  const map = new Map(configs.map((row) => [String(row.course), row]));
  return courses.map((course) => {
    const config = map.get(String(course._id));
    return {
      id: course._id,
      courseId: course.courseId,
      title: course.title,
      pricePaise: logic.rupeesToPaise(course.discountedPrice),
      isActive: course.isActive,
      affiliateEnabled: Boolean(config && config.affiliateEnabled),
      commissionRateBps: config ? config.commissionRateBps : null,
      couponAllowed: config ? config.couponAllowed !== false : true,
      referralAllowed: config ? config.referralAllowed !== false : true
    };
  });
}

async function upsertCoupon(admin, body) {
  const profile = await Profile.findById(body.affiliateId);
  if (!profile) return { error: 'Affiliate not found.', status: 404 };
  const settings = await getSettings();
  const code = logic.normalizeCode(body.code || profile.affiliateCode);
  if (!logic.isValidAffiliateCode(code)) return { error: 'Coupon code must be 4–16 letters or numbers.', status: 400 };
  if (await codeTaken(code, profile._id)) return { error: 'That coupon code is already in use.', status: 409 };
  const discountType = ['percentage', 'flat', 'none'].includes(body.discountType) ? body.discountType : 'none';
  let discountBps = 0;
  let discountPaise = 0;
  if (discountType === 'percentage') {
    const percent = Number(body.discountPercent);
    if (!Number.isFinite(percent) || percent < 0 || percent > 100) return { error: 'Student discount percent must be from 0 to 100.', status: 400 };
    discountBps = Math.round(percent * 100);
  }
  if (discountType === 'flat') {
    discountPaise = logic.rupeesToPaise(body.discountRupees);
    if (discountPaise < 0) return { error: 'Student discount amount is not valid.', status: 400 };
  }
  let commissionRateBps = null;
  if (body.commissionPercent !== undefined && body.commissionPercent !== '' && body.commissionPercent !== null) {
    const rated = rateFromBody(body, settings);
    if (rated.error) return rated;
    commissionRateBps = rated.bps;
  }
  const payload = {
    code,
    affiliateId: profile._id,
    isActive: body.isActive !== false,
    isPrimary: true,
    discountType,
    discountBps,
    discountPaise,
    appliesTo: Array.isArray(body.appliesTo) && body.appliesTo.length ? body.appliesTo.map(String).slice(0, 40) : ['all'],
    validFrom: body.validFrom ? new Date(body.validFrom) : null,
    validTo: body.validTo ? new Date(body.validTo) : null,
    maxUses: Math.max(0, logic.truncInt(body.maxUses) || 0),
    perUserLimit: Math.max(0, logic.truncInt(body.perUserLimit) || 0),
    commissionRateBps
  };
  if (payload.validFrom && payload.validTo && payload.validTo <= payload.validFrom) {
    return { error: 'Coupon expiry must be after the start date.', status: 400 };
  }
  const previous = await Coupon.findOne({ affiliateId: profile._id, isPrimary: true }).lean();
  const coupon = await Coupon.findOneAndUpdate(
    { affiliateId: profile._id, isPrimary: true },
    { $set: payload },
    { upsert: true, new: true }
  );
  if (profile.affiliateCode !== code) {
    profile.affiliateCode = code;
    await profile.save();
  }
  await writeAudit(admin, 'coupon_changed', 'coupon', coupon._id, previous && { code: previous.code, discountType: previous.discountType }, payload);
  return { coupon: presentCoupon(coupon) };
}

function presentCoupon(coupon) {
  if (!coupon) return null;
  return {
    id: coupon._id,
    code: coupon.code,
    affiliateId: coupon.affiliateId,
    isActive: coupon.isActive,
    discountType: coupon.discountType,
    discountBps: coupon.discountBps,
    discountPaise: coupon.discountPaise,
    appliesTo: coupon.appliesTo || [],
    validFrom: coupon.validFrom,
    validTo: coupon.validTo,
    maxUses: coupon.maxUses,
    perUserLimit: coupon.perUserLimit,
    usedCount: coupon.usedCount,
    commissionRateBps: coupon.commissionRateBps
  };
}

async function listCoupons(query) {
  const { page, limit, skip } = logic.pageParams(query);
  const filter = {};
  if (query.active === 'true') filter.isActive = true;
  if (query.search) filter.code = new RegExp(logic.escapeRegex(logic.normalizeCode(query.search) || logic.plainText(query.search, 40)), 'i');
  const [items, total] = await Promise.all([
    Coupon.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Coupon.countDocuments(filter)
  ]);
  const partners = await Profile.find({ _id: { $in: items.map((row) => row.affiliateId) } }).select('displayName status').lean();
  const names = new Map(partners.map((row) => [String(row._id), row]));
  return {
    items: items.map((row) => {
      const partner = names.get(String(row.affiliateId));
      return { ...presentCoupon(row), affiliateName: partner ? partner.displayName : '', affiliateStatus: partner ? partner.status : '' };
    }),
    page,
    limit,
    total
  };
}

async function listProfiles(query, { forExport = false } = {}) {
  const { page, limit, skip } = forExport
    ? { page: 1, limit: 5000, skip: 0 } : logic.pageParams(query);
  const filter = {};
  if (query.status) filter.status = String(query.status);
  if (query.search) {
    const q = logic.escapeRegex(logic.plainText(query.search, 80));
    filter.$or = [
      { displayName: new RegExp(q, 'i') },
      { affiliateCode: new RegExp(q, 'i') },
      { email: new RegExp(q, 'i') }
    ];
  }
  const sortKey = String(query.sort || 'newest');
  let items;
  let total;
  if (['revenue', 'orders', 'commission', 'clicks'].includes(sortKey)) {
    const grouped = await Sale.aggregate([
      { $match: { commissionStatus: COUNTABLE_SALE } },
      { $group: { _id: '$affiliateId', orders: { $sum: 1 }, revenue: { $sum: '$eligibleAmountPaise' }, commission: { $sum: '$netCommissionPaise' } } }
    ]);
    const profiles = await Profile.find(filter).lean();
    const stats = new Map(grouped.map((row) => [String(row._id), row]));
    const ranked = profiles.map((profile) => ({
      profile,
      orders: stats.get(String(profile._id)) ? stats.get(String(profile._id)).orders : 0,
      revenue: stats.get(String(profile._id)) ? stats.get(String(profile._id)).revenue : 0,
      commission: stats.get(String(profile._id)) ? stats.get(String(profile._id)).commission : 0,
      clicks: profile.counters ? profile.counters.clicks : 0
    }));
    const field = sortKey === 'orders' ? 'orders' : sortKey === 'commission' ? 'commission' : sortKey === 'clicks' ? 'clicks' : 'revenue';
    ranked.sort((a, b) => b[field] - a[field]);
    total = ranked.length;
    const pageRows = ranked.slice(skip, skip + limit);
    const balances = await ledgerByAffiliate(pageRows.map((row) => row.profile._id));
    items = pageRows.map((row) => partnerRow(row.profile, row, balances));
    return { items, page, limit, total };
  }
  const mongoSort = sortKey === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
  const [rows, count] = await Promise.all([
    Profile.find(filter).sort(mongoSort).skip(skip).limit(limit).lean(),
    Profile.countDocuments(filter)
  ]);
  total = count;
  const ids = rows.map((row) => row._id);
  const grouped = await Sale.aggregate([
    { $match: { affiliateId: { $in: ids }, commissionStatus: COUNTABLE_SALE } },
    { $group: { _id: '$affiliateId', orders: { $sum: 1 }, revenue: { $sum: '$eligibleAmountPaise' }, commission: { $sum: '$netCommissionPaise' } } }
  ]);
  const stats = new Map(grouped.map((row) => [String(row._id), row]));
  const balances = await ledgerByAffiliate(ids);
  items = rows.map((profile) => partnerRow(profile, stats.get(String(profile._id)), balances));
  return { items, page, limit, total };
}

function partnerRow(profile, stat, balances) {
  const orders = stat ? stat.orders : 0;
  const counters = profile.counters || {};
  const balance = balances.get(String(profile._id)) || { paidPaise: 0, outstandingPaise: 0, availablePaise: 0, pendingPaise: 0 };
  return {
    ...presentProfile(profile, { admin: true }),
    orders,
    revenuePaise: stat ? stat.revenue : 0,
    commissionPaise: stat ? stat.commission : 0,
    paidPaise: balance.paidPaise,
    pendingPaise: balance.pendingPaise,
    availablePaise: balance.availablePaise,
    outstandingPaise: balance.outstandingPaise,
    conversionRate: counters.uniqueVisitors ? Number(((orders / counters.uniqueVisitors) * 100).toFixed(2)) : 0,
    createdAt: profile.createdAt
  };
}

async function directStats(range) {
  const purchased = {};
  if (range && (range.from || range.to)) {
    purchased['courseEntitlements.purchasedAt'] = {};
    if (range.from) purchased['courseEntitlements.purchasedAt'].$gte = range.from;
    if (range.to) purchased['courseEntitlements.purchasedAt'].$lt = range.to;
  }
  const rows = await User.aggregate([
    { $unwind: '$courseEntitlements' },
    { $match: purchased },
    { $project: { paymentId: '$courseEntitlements.razorpayPaymentId', amount: '$courseEntitlements.amountPaid' } }
  ]);
  const paymentIds = rows.map((row) => row.paymentId).filter(Boolean);
  const linked = paymentIds.length
    ? await Sale.find({ razorpayPaymentId: { $in: paymentIds } }).select('razorpayPaymentId').lean()
    : [];
  const affiliatePays = new Set(linked.map((row) => row.razorpayPaymentId));
  let orders = 0;
  let revenue = 0;
  for (const row of rows) {
    if (row.paymentId && affiliatePays.has(row.paymentId)) continue;
    const paise = logic.rupeesToPaise(row.amount || 0);
    if (paise <= 0) continue;
    orders += 1;
    revenue += paise;
  }
  return { orders, revenuePaise: revenue };
}

async function adminOverview(query) {
  const range = logic.resolveRange(query.range || 'this_month', query.from, query.to);
  if (range.error) return { error: range.error, status: 400 };
  await releaseDueCommissions();
  const saleMatch = { commissionStatus: COUNTABLE_SALE, ...logic.rangeMatch(range) };
  const today = logic.resolveRange('today');
  const month = logic.resolveRange('this_month');
  const [counts, saleAgg, liability, ordersToday, ordersMonth, direct, notifications] = await Promise.all([
    Promise.all([
      Profile.countDocuments({ status: { $ne: 'rejected' } }),
      Profile.countDocuments({ status: 'active' }),
      Application.countDocuments({ status: 'pending' }),
      Payout.countDocuments({ status: { $in: OPEN_PAYOUT } }),
      Request.countDocuments({ createdAt: { $gte: new Date(Date.now() - 30 * 86400000) } }),
      Demand.countDocuments({ status: { $in: ['new', 'reviewing'] } }),
      Flag.countDocuments({ status: 'open' })
    ]),
    Sale.aggregate([
      { $match: saleMatch },
      { $group: {
        _id: null,
        orders: { $sum: 1 },
        revenue: { $sum: '$eligibleAmountPaise' },
        commission: { $sum: '$netCommissionPaise' },
        refunded: { $sum: '$refundedAmountPaise' }
      } }
    ]),
    ledgerSummary(null),
    Sale.countDocuments({ commissionStatus: COUNTABLE_SALE, ...logic.rangeMatch(today) }),
    Sale.countDocuments({ commissionStatus: COUNTABLE_SALE, ...logic.rangeMatch(month) }),
    directStats(range),
    Notification.find({ audience: 'super_admin', read: false }).sort({ createdAt: -1 }).limit(8).lean()
  ]);
  const sale = saleAgg[0] || { orders: 0, revenue: 0, commission: 0, refunded: 0 };
  const visitors = await Click.distinct('sessionId', logic.rangeMatch(range, 'createdAt'));
  const uniqueVisitors = visitors.filter(Boolean).length;
  return {
    range: { preset: query.range || 'this_month', from: range.from, to: range.to },
    cards: {
      totalAffiliates: counts[0],
      activeAffiliates: counts[1],
      pendingApplications: counts[2],
      ordersToday,
      ordersThisMonth: ordersMonth,
      affiliateOrders: sale.orders,
      affiliateRevenuePaise: sale.revenue,
      directOrders: direct.orders,
      directRevenuePaise: direct.revenuePaise,
      commissionPendingPaise: liability.pendingPaise,
      commissionAvailablePaise: liability.availablePaise,
      commissionPaidPaise: liability.paidPaise,
      outstandingPaise: liability.outstandingPaise,
      refundAdjustmentPaise: liability.refundAdjustmentPaise,
      pendingPayouts: counts[3],
      recentCourseRequests: counts[4],
      pendingCourseDemands: counts[5],
      openFlags: counts[6],
      affiliateRefundedPaise: sale.refunded,
      affiliateNetRevenuePaise: sale.revenue - sale.refunded,
      affiliateCommissionCostPaise: sale.commission,
      // What TypingHub keeps from partner-referred sales after refunds and commission, before other costs.
      affiliateKeptPaise: sale.revenue - sale.refunded - sale.commission,
      uniqueVisitors,
      conversionRate: uniqueVisitors ? Number(((sale.orders / uniqueVisitors) * 100).toFixed(2)) : 0
    },
    notifications
  };
}

async function adminCoursePerformance(query) {
  const range = logic.resolveRange(query.range || 'lifetime', query.from, query.to);
  if (range.error) return { error: range.error, status: 400 };
  const rows = await Sale.aggregate([
    { $match: { commissionStatus: COUNTABLE_SALE, ...logic.rangeMatch(range) } },
    { $group: {
      _id: { courseId: '$courseId', affiliateId: '$affiliateId' },
      title: { $first: '$courseTitle' },
      orders: { $sum: 1 },
      revenue: { $sum: '$eligibleAmountPaise' },
      commission: { $sum: '$netCommissionPaise' }
    } },
    { $sort: { revenue: -1 } }
  ]);
  const byCourse = new Map();
  for (const row of rows) {
    const key = row._id.courseId || 'course';
    if (!byCourse.has(key)) {
      byCourse.set(key, {
        courseId: key,
        title: row.title,
        affiliateOrders: 0,
        affiliateRevenuePaise: 0,
        commissionPaise: 0,
        topAffiliateId: row._id.affiliateId,
        topRevenue: row.revenue
      });
    }
    const bucket = byCourse.get(key);
    bucket.affiliateOrders += row.orders;
    bucket.affiliateRevenuePaise += row.revenue;
    bucket.commissionPaise += row.commission;
  }
  const topIds = [...byCourse.values()].map((row) => row.topAffiliateId).filter(Boolean);
  const profiles = await Profile.find({ _id: { $in: topIds } }).select('displayName').lean();
  const names = new Map(profiles.map((row) => [String(row._id), row.displayName]));
  const purchased = {};
  if (range.from || range.to) {
    purchased['courseEntitlements.purchasedAt'] = {};
    if (range.from) purchased['courseEntitlements.purchasedAt'].$gte = range.from;
    if (range.to) purchased['courseEntitlements.purchasedAt'].$lt = range.to;
  }
  const entitlementRows = await User.aggregate([
    { $unwind: '$courseEntitlements' },
    { $match: purchased },
    { $lookup: { from: 'courses', localField: 'courseEntitlements.course', foreignField: '_id', as: 'courseDoc' } },
    { $unwind: '$courseDoc' },
    { $group: { _id: '$courseDoc.courseId', orders: { $sum: 1 }, title: { $first: '$courseDoc.title' } } }
  ]);
  for (const row of entitlementRows) {
    const key = row._id || 'course';
    if (!byCourse.has(key)) {
      byCourse.set(key, {
        courseId: key,
        title: row.title,
        affiliateOrders: 0,
        affiliateRevenuePaise: 0,
        commissionPaise: 0,
        topAffiliateId: null,
        topRevenue: 0
      });
    }
    const bucket = byCourse.get(key);
    bucket.directOrders = Math.max(0, row.orders - bucket.affiliateOrders);
  }
  return {
    courses: [...byCourse.values()].map((row) => ({
      ...row,
      directOrders: row.directOrders || 0,
      topAffiliate: names.get(String(row.topAffiliateId)) || ''
    }))
  };
}

async function listAdminSales(query) {
  const { page, limit, skip } = logic.pageParams(query);
  const range = logic.resolveRange(query.range || 'lifetime', query.from, query.to);
  if (range.error) return { error: range.error, status: 400 };
  const filter = { ...logic.rangeMatch(range) };
  if (query.status) filter.commissionStatus = String(query.status);
  if (query.affiliateId) {
    if (!mongoose.Types.ObjectId.isValid(String(query.affiliateId))) return { error: 'Affiliate not found.', status: 400 };
    filter.affiliateId = new mongoose.Types.ObjectId(String(query.affiliateId));
  }
  if (query.courseId) filter.courseId = String(query.courseId);
  if (query.source) filter.attributionSource = String(query.source);
  if (query.search) {
    const pattern = new RegExp(logic.escapeRegex(logic.plainText(query.search, 80)), 'i');
    const partners = await Profile.find({ $or: [{ displayName: pattern }, { affiliateCode: pattern }] }).select('_id').limit(50).lean();
    filter.$or = [
      { orderRef: pattern },
      { courseTitle: pattern },
      { couponCode: pattern },
      { razorpayPaymentId: pattern },
      { affiliateId: { $in: partners.map((row) => row._id) } }
    ];
  }
  const [items, total] = await Promise.all([
    Sale.find(filter).sort({ purchasedAt: -1 }).skip(skip).limit(limit).lean(),
    Sale.countDocuments(filter)
  ]);
  const users = await User.find({ _id: { $in: items.map((row) => row.studentId) } }).select('name email').lean();
  const affiliates = await Profile.find({ _id: { $in: items.map((row) => row.affiliateId) } }).select('displayName affiliateCode').lean();
  const userMap = new Map(users.map((row) => [String(row._id), row]));
  const affiliateMap = new Map(affiliates.map((row) => [String(row._id), row]));
  return {
    items: items.map((sale) => ({
      ...presentSaleAffiliate(sale),
      originalAmountPaise: sale.originalAmountPaise,
      razorpayPaymentId: sale.razorpayPaymentId,
      razorpayOrderId: sale.razorpayOrderId,
      couponCode: sale.couponCode,
      student: userMap.get(String(sale.studentId)) || null,
      affiliate: affiliateMap.get(String(sale.affiliateId)) || null
    })),
    page,
    limit,
    total
  };
}

async function listPayouts(query, { full = false } = {}) {
  const { page, limit, skip } = logic.pageParams(query);
  const filter = {};
  if (query.status === 'open') filter.status = { $in: OPEN_PAYOUT };
  else if (query.status) filter.status = String(query.status);
  if (query.affiliateId) {
    if (!mongoose.Types.ObjectId.isValid(String(query.affiliateId))) return { items: [], page, limit, total: 0 };
    filter.affiliateId = new mongoose.Types.ObjectId(String(query.affiliateId));
  }
  const [items, total] = await Promise.all([
    Payout.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Payout.countDocuments(filter)
  ]);
  const profiles = await Profile.find({ _id: { $in: items.map((row) => row.affiliateId) } }).select('displayName affiliateCode').lean();
  const map = new Map(profiles.map((row) => [String(row._id), row]));
  const summaries = full ? await Promise.all(items.map((row) => ledgerSummary(row.affiliateId))) : [];
  return {
    items: items.map((row, index) => ({
      ...presentPayout(row, { full, affiliate: map.get(String(row.affiliateId)) }),
      availablePaise: full ? summaries[index].availablePaise : undefined
    })),
    page,
    limit,
    total
  };
}

async function listAudit(query) {
  const { page, limit, skip } = logic.pageParams(query);
  const [items, total] = await Promise.all([
    AuditLog.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    AuditLog.countDocuments()
  ]);
  return { items, page, limit, total };
}

async function listFlags(query) {
  const { page, limit, skip } = logic.pageParams(query);
  const filter = {};
  if (query.status) filter.status = String(query.status);
  const [items, total] = await Promise.all([
    Flag.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Flag.countDocuments(filter)
  ]);
  return { items, page, limit, total };
}

async function reviewFlag(admin, id) {
  const flag = await Flag.findByIdAndUpdate(id, { status: 'reviewed' }, { new: true });
  if (!flag) return { error: 'Flag not found.', status: 404 };
  await writeAudit(admin, 'flag_reviewed', 'flag', flag._id, { status: 'open' }, { status: 'reviewed' });
  return { flag };
}

async function myCourseRequests(user) {
  const items = await Request.find({ userId: user._id }).sort({ createdAt: -1 }).limit(50).lean();
  const demands = await Demand.find({ _id: { $in: items.map((row) => row.canonicalDemandId) } }).lean();
  const map = new Map(demands.map((row) => [String(row._id), row]));
  return items.map((row) => ({
    id: row._id,
    requestedTitle: row.requestedTitle,
    targetExam: row.targetExam,
    createdAt: row.createdAt,
    status: map.get(String(row.canonicalDemandId)) ? map.get(String(row.canonicalDemandId)).status : 'new'
  }));
}

async function monthlyStatement(profile, month) {
  const match = /^(\d{4})-(\d{2})$/.exec(String(month || ''));
  if (!match) return { error: 'Choose a month as YYYY-MM.', status: 400 };
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  if (monthIndex < 0 || monthIndex > 11) return { error: 'Choose a month as YYYY-MM.', status: 400 };
  const offset = Math.round(5.5 * 60 * 60 * 1000);
  const from = new Date(Date.UTC(year, monthIndex, 1) - offset);
  const to = new Date(Date.UTC(year, monthIndex + 1, 1) - offset);
  const range = { from, to };
  const summary = await ledgerSummary(profile._id);
  const [analytics, paid, activity] = await Promise.all([
    affiliateAnalytics(profile, { range: 'custom', from: from.toISOString(), to: to.toISOString() }),
    Payout.aggregate([
      { $match: { affiliateId: profile._id, status: 'paid', ...logic.rangeMatch(range, 'paidAt') } },
      { $group: { _id: null, amount: { $sum: '$paidAmountPaise' } } }
    ]),
    Ledger.aggregate([
      { $match: { affiliateId: profile._id, type: { $in: ['SALE_COMMISSION', 'REFUND_REVERSAL'] },
        ...logic.rangeMatch(range, 'createdAt') } },
      { $group: { _id: '$type', amount: { $sum: '$amountPaise' } } }
    ])
  ]);
  // Report the activity recorded in this month. A later refund is a debit in
  // its own month rather than silently rewriting the earlier statement.
  const activityByType = new Map(activity.map(row => [row._id, row.amount]));
  const refundAdjustment = activityByType.get('REFUND_REVERSAL') || 0;
  return {
    partner: profile.displayName,
    month,
    clicks: analytics.clicks,
    orders: analytics.purchases,
    revenuePaise: analytics.revenuePaise,
    refundAdjustmentPaise: refundAdjustment,
    commissionPaise: (activityByType.get('SALE_COMMISSION') || 0) + refundAdjustment,
    paidPaise: paid[0] ? paid[0].amount : 0,
    availablePaise: summary.availablePaise
  };
}

function csv(rows) {
  return rows.map((row) => row.map(logic.csvCell).join(',')).join('\n');
}

async function exportAdmin(kind, query) {
  const range = logic.resolveRange(query.range || 'lifetime', query.from, query.to);
  if (range.error) return { error: range.error, status: 400 };
  if (kind === 'sales') {
    const items = await Sale.find({ ...logic.rangeMatch(range) }).sort({ purchasedAt: -1 }).limit(5000).lean();
    const body = csv([
      ['Order', 'Course', 'Paid paise', 'Commission paise', 'Rate bps', 'Status', 'Source', 'Payment', 'Purchased'],
      ...items.map((sale) => [sale.orderRef, sale.courseTitle, sale.eligibleAmountPaise, sale.netCommissionPaise, sale.commissionRateBps, sale.commissionStatus, sale.attributionSource, sale.razorpayPaymentId, sale.purchasedAt ? new Date(sale.purchasedAt).toISOString() : ''])
    ]);
    return { filename: 'affiliate-sales.csv', body };
  }
  if (kind === 'payouts') {
    const items = await Payout.find(logic.rangeMatch(range, 'createdAt')).sort({ createdAt: -1 }).limit(5000).lean();
    const body = csv([
      ['Payout', 'Requested amount paise', 'Paid amount paise', 'Status', 'Method', 'UTR', 'Requested', 'Paid'],
      ...items.map((row) => [row._id, row.amountPaise, row.status === 'paid' ? row.paidAmountPaise : 0, row.status, row.method, row.utr, row.requestedAt ? new Date(row.requestedAt).toISOString() : '', row.paidAt ? new Date(row.paidAt).toISOString() : ''])
    ]);
    return { filename: 'affiliate-payouts.csv', body };
  }
  if (kind === 'demand') {
    const items = await Demand.find().sort({ studentRequestCount: -1 }).limit(5000).lean();
    const body = csv([
      ['Course', 'Exam', 'Students', 'Affiliates', 'Status'],
      ...items.map((row) => [row.canonicalTitle, row.targetExam, row.studentRequestCount, row.affiliateRequestCount, row.status])
    ]);
    return { filename: 'course-demand.csv', body };
  }
  const profiles = await listProfiles({ ...query, sort: 'revenue' }, { forExport: true });
  const body = csv([
    ['Partner', 'Code', 'Status', 'Orders', 'Revenue paise', 'Commission paise', 'Clicks'],
    ...profiles.items.map((row) => [row.displayName, row.affiliateCode, row.status, row.orders, row.revenuePaise, row.commissionPaise, row.counters ? row.counters.clicks : 0])
  ]);
  return { filename: 'affiliate-performance.csv', body };
}

async function exportMine(profile, kind) {
  if (kind === 'payouts') {
    const items = await Payout.find({ affiliateId: profile._id }).sort({ createdAt: -1 }).limit(2000).lean();
    return {
      filename: 'my-payouts.csv',
      body: csv([
        ['Payout', 'Requested amount paise', 'Paid amount paise', 'Status', 'UTR', 'Requested', 'Paid'],
        ...items.map((row) => [row._id, row.amountPaise, row.status === 'paid' ? row.paidAmountPaise : 0, row.status, row.utr, row.requestedAt ? new Date(row.requestedAt).toISOString() : '', row.paidAt ? new Date(row.paidAt).toISOString() : ''])
      ])
    };
  }
  if (kind === 'commissions') {
    await ledgerSummary(profile._id);
    const entries = await Ledger.find({ affiliateId: profile._id }).sort({ createdAt: -1 }).limit(5000).lean();
    return {
      filename: 'my-commissions.csv',
      body: csv([
        ['Entry', 'Type', 'Signed amount paise', 'Status', 'Description', 'Recorded'],
        ...entries.map(row => [row._id, row.type, row.amountPaise, row.status, row.description,
          row.createdAt ? new Date(row.createdAt).toISOString() : ''])
      ])
    };
  }
  const items = await Sale.find({ affiliateId: profile._id }).sort({ purchasedAt: -1 }).limit(5000).lean();
  return {
    filename: 'my-sales.csv',
    body: csv([
      ['Order', 'Course', 'Eligible paise', 'Rate bps', 'Commission paise', 'Net paise', 'Status', 'Source', 'Date'],
      ...items.map((sale) => [sale.orderRef, sale.courseTitle, sale.eligibleAmountPaise, sale.commissionRateBps, sale.commissionAmountPaise, sale.netCommissionPaise, sale.commissionStatus, sale.attributionSource, sale.purchasedAt ? new Date(sale.purchasedAt).toISOString() : ''])
    ])
  };
}

function verifyWebhook(req) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return { ok: false, status: 503, error: 'Webhook secret is not configured.' };
  if (!req.rawBody) return { ok: false, status: 400, error: 'Missing webhook body.' };
  const expected = crypto.createHmac('sha256', secret).update(req.rawBody).digest('hex');
  if (!timingSafeCompare(expected, req.get('x-razorpay-signature') || '')) {
    return { ok: false, status: 400, error: 'Invalid webhook signature.' };
  }
  return { ok: true };
}

/**
 * Razorpay does not copy order notes onto the payment entity, and payment notes
 * can be set from the browser checkout. The order was created by this server,
 * so its amount and notes are the trusted record of price, user, course and coupon.
 */
async function fetchCourseOrder(orderId) {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!orderId || !keyId || !keySecret) return null;
  const Razorpay = require('razorpay');
  const order = await new Razorpay({ key_id: keyId, key_secret: keySecret }).orders.fetch(String(orderId));
  if (!order) return null;
  return { id: order.id, amount: Number(order.amount), notes: order.notes || {} };
}

/** The affiliate coupon a checkout used, for counting a use after enrolment. */
async function affiliateCouponByCode(rawCode) {
  const code = logic.normalizeCode(rawCode);
  if (!code) return null;
  return Coupon.findOne({ code }).select('_id').lean();
}

async function claimWebhook(eventId, eventType) {
  const leaseToken = crypto.randomBytes(16).toString('hex');
  const leaseExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
  try {
    await WebhookEvent.create({ eventId, eventType: eventType || '', status: 'processing',
      leaseToken, leaseExpiresAt });
    return { duplicate: false, leaseToken };
  } catch (err) {
    if (err.code !== 11000) throw err;
  }
  const reclaimed = await WebhookEvent.findOneAndUpdate({ eventId, status: 'processing',
    leaseExpiresAt: { $lte: new Date() } }, { $set: { leaseToken, leaseExpiresAt } }, { new: true });
  if (reclaimed) return { duplicate: false, leaseToken };
  const existing = await WebhookEvent.findOne({ eventId }).lean();
  // Old schema rows have no status. Preserve their existing duplicate policy;
  // guessing which old deliveries crashed would replay historical events.
  if (existing && existing.status !== 'processing') return { duplicate: true };
  return { busy: true };
}

async function completeWebhook(eventId, leaseToken) {
  const result = await WebhookEvent.updateOne({ eventId, status: 'processing', leaseToken }, {
    $set: { status: 'completed', completedAt: new Date(), leaseExpiresAt: null }
  });
  if (!result.matchedCount) throw new Error('Webhook lease changed before completion; retry delivery.');
}

async function releaseWebhook(eventId, leaseToken) {
  if (!leaseToken) return;
  await WebhookEvent.deleteOne({ eventId, status: 'processing', leaseToken });
}

async function markNotificationsRead(audience, affiliateId) {
  const filter = { audience, read: false };
  if (affiliateId) filter.affiliateId = affiliateId;
  await Notification.updateMany(filter, { $set: { read: true } });
  return { updated: true };
}

module.exports = {
  getSettings,
  publicConfig,
  updateSettings,
  submitApplication,
  listApplications,
  approveApplication,
  rejectApplication,
  createAffiliate,
  setAffiliateStatus,
  updateAffiliateAdmin,
  setPairRate,
  recordClick,
  quoteAffiliateCoupon,
  consumeAffiliateCoupon,
  rollbackAffiliateCoupon,
  stampCheckoutIntent,
  recordVerifiedCourseSale,
  applySaleRefund,
  recordRefundEvent,
  acceptTerms,
  updateOwnProfile,
  savePayoutProfile,
  requestPayout,
  markPayout,
  manualAdjustment,
  linkAffiliateAccount,
  claimStatus,
  startClaim,
  verifyClaim,
  adminLinkAccount,
  fetchCourseOrder,
  affiliateCouponByCode,
  attachReferralRegistration,
  promotableCourses,
  buildLink,
  listAffiliateSales,
  affiliateAnalytics,
  dashboardFor,
  submitCourseRequest,
  listDemands,
  demandDetail,
  updateDemand,
  mergeDemands,
  setCourseAffiliateConfig,
  listCourseConfigs,
  upsertCoupon,
  listCoupons,
  listProfiles,
  adminOverview,
  adminCoursePerformance,
  listAdminSales,
  listPayouts,
  listAudit,
  listFlags,
  reviewFlag,
  myCourseRequests,
  monthlyStatement,
  exportAdmin,
  exportMine,
  verifyWebhook,
  claimWebhook,
  completeWebhook,
  releaseWebhook,
  presentProfile,
  balancesFor,
  ledgerSummary,
  markNotificationsRead,
  termsFor: async () => logic.termsDocument(await getSettings())
};
