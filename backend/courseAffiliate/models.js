const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  singleton: { type: String, default: 'default', unique: true },
  programEnabled: { type: Boolean, default: true },
  applicationsEnabled: { type: Boolean, default: true },
  studentCourseRequestsEnabled: { type: Boolean, default: true },
  affiliateCourseRequestsEnabled: { type: Boolean, default: true },
  defaultCommissionBps: { type: Number, default: 2500 },
  defaultStudentDiscountBps: { type: Number, default: 1000 },
  minCommissionBps: { type: Number, default: 500 },
  maxCommissionBps: { type: Number, default: 5000 },
  attributionWindowDays: { type: Number, default: 30 },
  holdDays: { type: Number, default: 7 },
  minimumPayoutPaise: { type: Number, default: 50000 },
  selfReferralAllowed: { type: Boolean, default: false },
  partnershipEmail: { type: String, default: '' },
  termsVersion: { type: String, default: '2026-09-30' }
}, { timestamps: true });

const applicationSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  mobile: { type: String, required: true },
  partnerType: { type: String, required: true },
  youtubeUrl: { type: String, default: '' },
  instagramUrl: { type: String, default: '' },
  telegramUrl: { type: String, default: '' },
  websiteUrl: { type: String, default: '' },
  brandName: { type: String, default: '' },
  primaryAudience: { type: String, default: '' },
  audienceSize: { type: String, default: '' },
  niche: { type: String, default: '' },
  preferredCode: { type: String, default: '' },
  message: { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'suspended'],
    default: 'pending',
    index: true
  },
  internalNotes: { type: String, default: '' },
  source: {
    type: String,
    enum: ['public_application', 'super_admin', 'invite'],
    default: 'public_application'
  },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  profileId: { type: mongoose.Schema.Types.ObjectId, default: null }
}, { timestamps: true });
applicationSchema.index({ email: 1, status: 1 });
applicationSchema.index({ createdAt: -1 });

const profileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  applicationId: { type: mongoose.Schema.Types.ObjectId, default: null },
  displayName: { type: String, required: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  mobile: { type: String, default: '' },
  partnerType: { type: String, default: 'other' },
  brandName: { type: String, default: '' },
  youtubeUrl: { type: String, default: '' },
  instagramUrl: { type: String, default: '' },
  telegramUrl: { type: String, default: '' },
  websiteUrl: { type: String, default: '' },
  primaryAudience: { type: String, default: '' },
  audienceSize: { type: String, default: '' },
  niche: { type: String, default: '' },
  affiliateCode: { type: String, required: true },
  status: {
    type: String,
    enum: ['pending_terms', 'active', 'suspended', 'rejected'],
    default: 'pending_terms',
    index: true
  },
  commissionRateOverrideBps: { type: Number, default: null },
  approvedAt: { type: Date, default: null },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, default: null },
  payoutProfile: {
    method: { type: String, enum: ['upi', 'bank', ''], default: '' },
    upiId: { type: String, default: '' },
    accountHolderName: { type: String, default: '' },
    bankAccount: { type: String, default: '' },
    ifsc: { type: String, default: '' }
  },
  termsAcceptedVersion: { type: String, default: '' },
  termsAcceptedAt: { type: Date, default: null },
  termsAcceptedIp: { type: String, default: '' },
  // Password sign-up does not prove email ownership, so a profile is linked to
  // an account only after Google sign-in or this emailed one-time code.
  claimCodeHash: { type: String, default: '' },
  claimCodeExpiresAt: { type: Date, default: null },
  claimAttempts: { type: Number, default: 0 },
  source: {
    type: String,
    enum: ['public_application', 'super_admin', 'invite'],
    default: 'public_application'
  },
  internalNotes: { type: String, default: '' },
  counters: {
    clicks: { type: Number, default: 0 },
    uniqueVisitors: { type: Number, default: 0 },
    registrations: { type: Number, default: 0 }
  }
}, { timestamps: true });
profileSchema.index(
  { userId: 1 },
  { unique: true, partialFilterExpression: { userId: { $type: 'objectId' } } }
);
profileSchema.index(
  { affiliateCode: 1 },
  { unique: true, partialFilterExpression: { affiliateCode: { $type: 'string' } } }
);
profileSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { email: { $gt: '' } } }
);

const courseConfigSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, unique: true },
  affiliateEnabled: { type: Boolean, default: false },
  commissionRateBps: { type: Number, default: null },
  couponAllowed: { type: Boolean, default: true },
  referralAllowed: { type: Boolean, default: true }
}, { timestamps: true });

const pairRateSchema = new mongoose.Schema({
  affiliateId: { type: mongoose.Schema.Types.ObjectId, required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  rateBps: { type: Number, required: true }
}, { timestamps: true });
pairRateSchema.index({ affiliateId: 1, course: 1 }, { unique: true });

const couponSchema = new mongoose.Schema({
  code: { type: String, required: true },
  affiliateId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  isActive: { type: Boolean, default: true },
  isPrimary: { type: Boolean, default: false },
  discountType: { type: String, enum: ['percentage', 'flat', 'none'], default: 'none' },
  discountBps: { type: Number, default: 0 },
  discountPaise: { type: Number, default: 0 },
  appliesTo: [{ type: String }],
  validFrom: { type: Date, default: null },
  validTo: { type: Date, default: null },
  maxUses: { type: Number, default: 0 },
  perUserLimit: { type: Number, default: 0 },
  usedCount: { type: Number, default: 0 },
  commissionRateBps: { type: Number, default: null }
}, { timestamps: true });
couponSchema.index(
  { code: 1 },
  { unique: true, partialFilterExpression: { code: { $type: 'string' } } }
);
couponSchema.index(
  { affiliateId: 1, isPrimary: 1 },
  { unique: true, partialFilterExpression: { isPrimary: true } }
);

const clickSchema = new mongoose.Schema({
  affiliateId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  code: { type: String, default: '' },
  landingPage: { type: String, default: '' },
  courseId: { type: String, default: '' },
  campaign: { type: String, default: '' },
  sessionId: { type: String, default: '' },
  referrer: { type: String, default: '' },
  utmSource: { type: String, default: '' },
  utmMedium: { type: String, default: '' },
  utmCampaign: { type: String, default: '' }
}, { timestamps: true });
clickSchema.index({ affiliateId: 1, sessionId: 1, createdAt: -1 });
clickSchema.index({ createdAt: -1 });

const visitorSchema = new mongoose.Schema({
  affiliateId: { type: mongoose.Schema.Types.ObjectId, required: true },
  sessionId: { type: String, required: true }
}, { timestamps: true });
visitorSchema.index({ affiliateId: 1, sessionId: 1 }, { unique: true });

const attributionSchema = new mongoose.Schema({
  token: { type: String, required: true, unique: true },
  affiliateId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  code: { type: String, default: '' },
  sessionId: { type: String, default: '' },
  landingPage: { type: String, default: '' },
  courseId: { type: String, default: '' },
  campaign: { type: String, default: '' },
  expiresAt: { type: Date, required: true }
}, { timestamps: true });
attributionSchema.index({ expiresAt: 1 });

const intentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  courseKey: { type: String, required: true },
  couponCode: { type: String, default: '' },
  attributionTokens: [{ type: String }],
  expiresAt: { type: Date, required: true }
}, { timestamps: true });
intentSchema.index({ userId: 1, courseKey: 1 }, { unique: true });

const registrationSchema = new mongoose.Schema({
  affiliateId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, required: true, unique: true },
  attributionId: { type: mongoose.Schema.Types.ObjectId, default: null }
}, { timestamps: true });

const saleSchema = new mongoose.Schema({
  affiliateId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, required: true },
  customerLabel: { type: String, default: '' },
  orderRef: { type: String, default: '' },
  idempotencyKey: { type: String, required: true },
  razorpayPaymentId: { type: String, default: '', index: true },
  razorpayOrderId: { type: String, default: '' },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: null },
  courseId: { type: String, default: '' },
  courseTitle: { type: String, default: '' },
  attributionSource: {
    type: String,
    enum: ['REFERRAL_LINK', 'AFFILIATE_COUPON', 'ADMIN_ADJUSTMENT'],
    required: true
  },
  couponId: { type: mongoose.Schema.Types.ObjectId, default: null },
  couponCode: { type: String, default: '' },
  campaign: { type: String, default: '' },
  originalAmountPaise: { type: Number, required: true },
  discountAmountPaise: { type: Number, default: 0 },
  eligibleAmountPaise: { type: Number, required: true },
  refundedAmountPaise: { type: Number, default: 0 },
  commissionRateBps: { type: Number, required: true },
  commissionAmountPaise: { type: Number, required: true },
  reversedCommissionPaise: { type: Number, default: 0 },
  netCommissionPaise: { type: Number, required: true },
  allocatedPaidPaise: { type: Number, default: 0 },
  commissionStatus: {
    type: String,
    enum: ['pending', 'available', 'paid', 'cancelled', 'refunded', 'reversed', 'rejected'],
    default: 'pending',
    index: true
  },
  reason: { type: String, default: '' },
  availableAt: { type: Date, default: null },
  purchasedAt: { type: Date, default: Date.now, index: true },
  processedRefundIds: [{ type: String }],
  pendingRefund: { type: mongoose.Schema.Types.Mixed, default: null },
  commissionReleasedAt: { type: Date, default: null },
  allocatedPayoutIds: [{ type: mongoose.Schema.Types.ObjectId }]
}, { timestamps: true });
saleSchema.index(
  { idempotencyKey: 1 },
  { unique: true, partialFilterExpression: { idempotencyKey: { $type: 'string' } } }
);
saleSchema.index({ courseId: 1, purchasedAt: -1 });
saleSchema.index({ couponCode: 1 });
saleSchema.index({ orderRef: 1 });

const ledgerSchema = new mongoose.Schema({
  affiliateId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  type: {
    type: String,
    enum: ['SALE_COMMISSION', 'REFUND_REVERSAL', 'PAYOUT', 'BONUS', 'MANUAL_ADJUSTMENT', 'CORRECTION', 'REVERSAL'],
    required: true
  },
  amountPaise: { type: Number, required: true },
  direction: { type: String, enum: ['credit', 'debit'], required: true },
  status: {
    type: String,
    enum: ['pending', 'available', 'paid', 'cancelled', 'refunded', 'reversed', 'rejected'],
    default: 'pending',
    index: true
  },
  saleId: { type: mongoose.Schema.Types.ObjectId, default: null },
  payoutId: { type: mongoose.Schema.Types.ObjectId, default: null },
  refundKey: { type: String, default: '' },
  availableAt: { type: Date, default: null },
  description: { type: String, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, default: null }
}, { timestamps: true });
ledgerSchema.index(
  { saleId: 1, type: 1 },
  { unique: true, partialFilterExpression: { type: 'SALE_COMMISSION', saleId: { $type: 'objectId' } } }
);
ledgerSchema.index(
  { refundKey: 1 },
  { unique: true, partialFilterExpression: { refundKey: { $gt: '' } } }
);
ledgerSchema.index(
  { payoutId: 1 },
  { unique: true, partialFilterExpression: { payoutId: { $type: 'objectId' }, type: 'PAYOUT' } }
);
ledgerSchema.index({ affiliateId: 1, createdAt: -1 });

const payoutSchema = new mongoose.Schema({
  affiliateId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  amountPaise: { type: Number, required: true },
  paidAmountPaise: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['requested', 'under_review', 'approved', 'processing', 'paid', 'rejected', 'cancelled'],
    default: 'requested',
    index: true
  },
  method: { type: String, enum: ['upi', 'bank'], required: true },
  destinationSnapshot: {
    upiId: { type: String, default: '' },
    accountHolderName: { type: String, default: '' },
    bankAccount: { type: String, default: '' },
    ifsc: { type: String, default: '' }
  },
  requestedAt: { type: Date, default: Date.now },
  paidAt: { type: Date, default: null },
  settlementVersion: { type: Number, default: 0 },
  settlementCompleteAt: { type: Date, default: null },
  allocationPlan: [{ saleId: mongoose.Schema.Types.ObjectId, amountPaise: Number }],
  utr: { type: String, default: '' },
  note: { type: String, default: '' },
  processedBy: { type: mongoose.Schema.Types.ObjectId, default: null },
  // Set only while the request is open. The unique index below stops two
  // simultaneous requests from both being created.
  openFor: { type: mongoose.Schema.Types.ObjectId, default: undefined }
}, { timestamps: true });
payoutSchema.index({ createdAt: -1 });
payoutSchema.index(
  { openFor: 1 },
  { unique: true, partialFilterExpression: { openFor: { $type: 'objectId' } } }
);

const demandSchema = new mongoose.Schema({
  canonicalTitle: { type: String, required: true },
  normalizedTitle: { type: String, required: true },
  targetExam: { type: String, default: '' },
  studentRequestCount: { type: Number, default: 0 },
  affiliateRequestCount: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['new', 'reviewing', 'planned', 'launching_soon', 'launched', 'not_planned', 'archived'],
    default: 'new',
    index: true
  },
  linkedCourseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: null },
  launchedAt: { type: Date, default: null },
  internalNotes: { type: String, default: '' },
  lastRequestedAt: { type: Date, default: Date.now },
  notifiedThresholds: [{ type: Number }],
  statusHistory: [{
    status: String,
    at: { type: Date, default: Date.now },
    by: { type: mongoose.Schema.Types.ObjectId, default: null }
  }]
}, { timestamps: true });
demandSchema.index(
  { normalizedTitle: 1 },
  { unique: true, partialFilterExpression: { normalizedTitle: { $gt: '' } } }
);

const requestSchema = new mongoose.Schema({
  requesterType: { type: String, enum: ['student', 'affiliate'], required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  affiliateId: { type: mongoose.Schema.Types.ObjectId, default: null },
  requestedTitle: { type: String, required: true },
  normalizedTitle: { type: String, required: true },
  targetExam: { type: String, default: '' },
  description: { type: String, default: '' },
  reason: { type: String, default: '' },
  audienceDemand: { type: String, default: '' },
  referenceLink: { type: String, default: '' },
  canonicalDemandId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true }
}, { timestamps: true });
requestSchema.index({ userId: 1, normalizedTitle: 1 });
requestSchema.index({ createdAt: -1 });

const auditSchema = new mongoose.Schema({
  actorId: { type: mongoose.Schema.Types.ObjectId, default: null },
  actorEmail: { type: String, default: '' },
  action: { type: String, required: true, index: true },
  targetType: { type: String, default: '' },
  targetId: { type: String, default: '' },
  previousValue: { type: mongoose.Schema.Types.Mixed, default: null },
  newValue: { type: mongoose.Schema.Types.Mixed, default: null },
  reason: { type: String, default: '' }
}, { timestamps: true });
auditSchema.index({ createdAt: -1 });

const flagSchema = new mongoose.Schema({
  affiliateId: { type: mongoose.Schema.Types.ObjectId, default: null, index: true },
  type: { type: String, required: true },
  message: { type: String, default: '' },
  status: { type: String, enum: ['open', 'reviewed'], default: 'open' },
  saleId: { type: mongoose.Schema.Types.ObjectId, default: null }
}, { timestamps: true });
flagSchema.index({ createdAt: -1, status: 1 });

const notificationSchema = new mongoose.Schema({
  audience: { type: String, enum: ['super_admin', 'affiliate'], required: true },
  affiliateId: { type: mongoose.Schema.Types.ObjectId, default: null },
  type: { type: String, required: true },
  title: { type: String, required: true },
  body: { type: String, default: '' },
  read: { type: Boolean, default: false }
}, { timestamps: true });
notificationSchema.index({ audience: 1, read: 1, createdAt: -1 });
notificationSchema.index({ affiliateId: 1, createdAt: -1 });

const webhookSchema = new mongoose.Schema({
  eventId: { type: String, required: true, unique: true },
  eventType: { type: String, default: '' },
  // Existing rows predate resumable delivery and remain completed. New claims
  // explicitly enter processing; an abandoned lease can be reclaimed on retry.
  status: { type: String, enum: ['processing', 'completed'], default: 'completed' },
  leaseToken: { type: String, default: '' },
  leaseExpiresAt: { type: Date, default: null },
  completedAt: { type: Date, default: null }
}, { timestamps: true });

// Refunds can arrive before their captured-payment webhook. Store only the
// signed event's identifiers/amount, never customer data or the full payload.
const refundEventSchema = new mongoose.Schema({
  reference: { type: String, required: true, unique: true },
  paymentId: { type: String, required: true, index: true },
  amountPaise: { type: Number, required: true },
  appliedAt: { type: Date, default: null }
}, { timestamps: true });
refundEventSchema.index({ appliedAt: 1, paymentId: 1 });

function model(name, schema) {
  return mongoose.models[name] || mongoose.model(name, schema);
}

module.exports = {
  CourseAffiliateSettings: model('CourseAffiliateSettings', settingsSchema),
  CourseAffiliateApplication: model('CourseAffiliateApplication', applicationSchema),
  CourseAffiliateProfile: model('CourseAffiliateProfile', profileSchema),
  CourseAffiliateCourseConfig: model('CourseAffiliateCourseConfig', courseConfigSchema),
  CourseAffiliatePairRate: model('CourseAffiliatePairRate', pairRateSchema),
  CourseAffiliateCoupon: model('CourseAffiliateCoupon', couponSchema),
  CourseAffiliateClick: model('CourseAffiliateClick', clickSchema),
  CourseAffiliateVisitor: model('CourseAffiliateVisitor', visitorSchema),
  CourseAffiliateAttribution: model('CourseAffiliateAttribution', attributionSchema),
  CourseAffiliateCheckoutIntent: model('CourseAffiliateCheckoutIntent', intentSchema),
  CourseAffiliateRegistration: model('CourseAffiliateRegistration', registrationSchema),
  CourseAffiliateSale: model('CourseAffiliateSale', saleSchema),
  CourseAffiliateLedger: model('CourseAffiliateLedger', ledgerSchema),
  CourseAffiliatePayout: model('CourseAffiliatePayout', payoutSchema),
  CourseDemand: model('CourseDemand', demandSchema),
  CourseRequest: model('CourseRequest', requestSchema),
  CourseAffiliateAuditLog: model('CourseAffiliateAuditLog', auditSchema),
  CourseAffiliateFlag: model('CourseAffiliateFlag', flagSchema),
  CourseAffiliateNotification: model('CourseAffiliateNotification', notificationSchema),
  CourseAffiliateWebhookEvent: model('CourseAffiliateWebhookEvent', webhookSchema),
  CourseAffiliateRefundEvent: model('CourseAffiliateRefundEvent', refundEventSchema)
};
