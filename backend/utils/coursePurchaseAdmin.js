/**
 * Admin purchaser-desk helpers. These decide grant behaviour without rewriting
 * live or legacy access. evaluateEntitlement stays the source of truth for
 * whether a student can open a course; this module only lists rows and
 * describes a safe grant mutation.
 */

const courseKey = (value) => {
  if (!value) return '';
  if (typeof value === 'object' && value._id) return String(value._id);
  return String(value);
};

const findEntitlement = (user, courseMongoId) => {
  const key = String(courseMongoId);
  return (user.courseEntitlements || []).find((entry) => entry && courseKey(entry.course) === key) || null;
};

const hasLegacyPurchase = (user, courseMongoId) => {
  const key = String(courseMongoId);
  return (user.purchasedCourses || []).some((id) => courseKey(id) === key);
};

const entitlementStatus = (entitlement, now = Date.now()) => {
  if (!entitlement) return null;
  if (!entitlement.expiresAt) return 'legacy';
  if (new Date(entitlement.expiresAt).getTime() < now) return 'expired';
  return 'live';
};

const flattenUserPurchases = (user, now = Date.now()) => {
  const rows = [];
  const seen = new Set();

  for (const entitlement of user.courseEntitlements || []) {
    const key = courseKey(entitlement.course);
    if (!key) continue;
    seen.add(key);
    const courseDoc = entitlement.course && typeof entitlement.course === 'object' ? entitlement.course : null;
    rows.push({
      userId: String(user._id || ''),
      name: user.name || '',
      email: user.email || '',
      mobile: user.mobile || '',
      courseMongoId: key,
      courseId: courseDoc?.courseId || '',
      courseTitle: courseDoc?.title || 'Unknown course',
      purchasedAt: entitlement.purchasedAt || null,
      expiresAt: entitlement.expiresAt || null,
      amountPaid: Number(entitlement.amountPaid) || 0,
      razorpayPaymentId: entitlement.razorpayPaymentId || '',
      status: entitlementStatus(entitlement, now),
      grantNote: entitlement.grantNote || null,
      grantedByEmail: entitlement.grantedByEmail || null,
      grantedAt: entitlement.grantedAt || null
    });
  }

  for (const purchased of user.purchasedCourses || []) {
    const key = courseKey(purchased);
    if (!key || seen.has(key)) continue;
    const courseDoc = purchased && typeof purchased === 'object' && purchased.title ? purchased : null;
    rows.push({
      userId: String(user._id || ''),
      name: user.name || '',
      email: user.email || '',
      mobile: user.mobile || '',
      courseMongoId: key,
      courseId: courseDoc?.courseId || '',
      courseTitle: courseDoc?.title || 'Unknown course',
      purchasedAt: null,
      expiresAt: null,
      amountPaid: 0,
      razorpayPaymentId: '',
      status: 'legacy',
      grantNote: null,
      grantedByEmail: null,
      grantedAt: null
    });
  }

  return rows;
};

/**
 * already-lifetime: entitlement exists with no expiresAt — do not add one.
 * already-legacy: only purchasedCourses — do not convert to an expiring row.
 * already-live: entitlement still valid — leave dates alone.
 * extend: entitlement expired — refresh expiresAt only.
 * create: no record — add purchasedCourses + entitlement.
 */
const decideGrant = (user, course, now = Date.now()) => {
  const entitlement = findEntitlement(user, course._id);
  if (entitlement) {
    if (!entitlement.expiresAt) {
      return { action: 'already-lifetime', entitlement };
    }
    if (new Date(entitlement.expiresAt).getTime() >= now) {
      return { action: 'already-live', entitlement };
    }
    return { action: 'extend', entitlement };
  }
  if (hasLegacyPurchase(user, course._id)) {
    return { action: 'already-legacy' };
  }
  return { action: 'create' };
};

const computeExpiresAt = (validityMonths, from = new Date()) => {
  const months = Number(validityMonths);
  const expiresAt = new Date(from.getTime());
  expiresAt.setMonth(expiresAt.getMonth() + months);
  return expiresAt;
};

const applyGrant = ({
  user,
  course,
  decision,
  validityMonths,
  now = new Date(),
  paymentId = null,
  amountPaid = 0,
  grantNote = null,
  admin = null
}) => {
  if (
    decision.action === 'already-lifetime'
    || decision.action === 'already-legacy'
    || decision.action === 'already-live'
  ) {
    return {
      mutated: false,
      action: decision.action,
      expiresAt: decision.entitlement?.expiresAt || null
    };
  }

  const expiresAt = computeExpiresAt(validityMonths, now);
  const audit = {
    grantedBy: admin?._id || null,
    grantedByEmail: admin?.email || null,
    grantNote: grantNote || null,
    grantedAt: now
  };

  if (decision.action === 'extend') {
    const entitlement = decision.entitlement;
    entitlement.expiresAt = expiresAt;
    if (paymentId) entitlement.razorpayPaymentId = paymentId;
    if (Number.isFinite(Number(amountPaid))) entitlement.amountPaid = Number(amountPaid);
    entitlement.grantedBy = audit.grantedBy;
    entitlement.grantedByEmail = audit.grantedByEmail;
    entitlement.grantNote = audit.grantNote;
    entitlement.grantedAt = audit.grantedAt;
    return { mutated: true, action: 'extend', expiresAt };
  }

  if (!Array.isArray(user.purchasedCourses)) user.purchasedCourses = [];
  if (!user.purchasedCourses.some((id) => courseKey(id) === String(course._id))) {
    user.purchasedCourses.push(course._id);
  }
  if (!Array.isArray(user.courseEntitlements)) user.courseEntitlements = [];
  user.courseEntitlements.push({
    course: course._id,
    purchasedAt: now,
    expiresAt,
    razorpayPaymentId: paymentId || null,
    amountPaid: Number(amountPaid) || 0,
    ...audit
  });
  return { mutated: true, action: 'create', expiresAt };
};

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const alreadyHasAccessMessage = (action) => {
  if (action === 'already-legacy') {
    return 'This student already has legacy lifetime access. Nothing was changed.';
  }
  if (action === 'already-lifetime') {
    return 'This student already has lifetime access. Nothing was changed.';
  }
  return 'This student already has live access. Nothing was changed.';
};

module.exports = {
  courseKey,
  flattenUserPurchases,
  decideGrant,
  computeExpiresAt,
  applyGrant,
  escapeRegex,
  alreadyHasAccessMessage
};
