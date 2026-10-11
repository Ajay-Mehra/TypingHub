/**
 * What a buyer already holds for a course, and the end date a new purchase
 * would give. Shared by the checkout order (courseController.createCourseOrder)
 * and the enrolment (userController.finalizeCoursePurchase), so the date the
 * checkout shows is the date the purchase saves.
 *
 * Pure functions: callers pass the user's entitlement rows and the course ids.
 */

const ALL_ACCESS_COURSE_ID = 'all-courses-access';

const timeOf = (value) => {
  if (!value) return null;
  const t = new Date(value).getTime();
  return Number.isFinite(t) ? t : null;
};

/** A row with no end date never expires (legacy and admin grants). */
const isLiveRow = (row, now = Date.now()) => {
  if (!row) return false;
  const end = timeOf(row.expiresAt);
  return end === null || end >= now;
};

const rowFor = (entitlements, courseObjectId) => {
  if (!courseObjectId) return null;
  const key = String(courseObjectId);
  return (entitlements || []).find((row) => row && row.course && String(row.course) === key) || null;
};

/**
 * New end date for a purchase: an early renewal adds the period to the access
 * still left; otherwise it runs from `now`. Mirrors the renewal in
 * userController (setMonth on the later of now and the current end).
 */
const extendExpiry = (currentExpiry, validityMonths, now = new Date()) => {
  const months = Number(validityMonths) > 0 ? Number(validityMonths) : 12;
  const current = timeOf(currentExpiry);
  const base = current !== null && current > now.getTime() ? new Date(current) : new Date(now.getTime());
  base.setMonth(base.getMonth() + months);
  return base;
};

/**
 * @param {object} input
 * @param {Array} input.entitlements    user.courseEntitlements
 * @param {Array} input.purchasedCourses user.purchasedCourses (legacy ids)
 * @param {*} input.courseObjectId      the course being bought
 * @param {*} input.passObjectId        the All Courses Access course (or null)
 * @param {number} input.validityMonths the course's validity
 * @returns {{ alreadyOwned: boolean, coveredByPass: boolean, lifetime: boolean,
 *   currentExpiry: Date|null, accessUntil: Date, blocked: boolean }}
 *   `blocked`: paying would buy nothing (live pass covers it, or lifetime access).
 */
const describeExistingAccess = ({
  entitlements = [],
  purchasedCourses = [],
  courseObjectId,
  passObjectId = null,
  validityMonths,
  now = new Date()
}) => {
  const at = now.getTime();
  const direct = rowFor(entitlements, courseObjectId);
  const legacyLifetime = !direct && (purchasedCourses || []).some((id) => id && String(id) === String(courseObjectId));
  const isPass = passObjectId && String(passObjectId) === String(courseObjectId);
  const passRow = !isPass ? rowFor(entitlements, passObjectId) : null;

  const directLive = isLiveRow(direct, at);
  const directEnd = direct ? timeOf(direct.expiresAt) : null;
  const passLive = isLiveRow(passRow, at);
  const passEnd = passRow ? timeOf(passRow.expiresAt) : null;

  // Pass covers the course when it is live and lasts at least as long as the
  // course's own access (a missing end date means no end).
  const passOutlasts = passLive && (
    !directLive || passEnd === null || (directEnd !== null && passEnd >= directEnd)
  );

  if (legacyLifetime || (direct && directLive && directEnd === null)) {
    return { alreadyOwned: true, coveredByPass: false, lifetime: true, currentExpiry: null, accessUntil: null, blocked: true };
  }
  if (passOutlasts) {
    return {
      alreadyOwned: true,
      coveredByPass: true,
      lifetime: passEnd === null,
      currentExpiry: passEnd === null ? null : new Date(passEnd),
      accessUntil: passEnd === null ? null : new Date(passEnd),
      blocked: true
    };
  }
  if (direct && directLive) {
    return {
      alreadyOwned: true,
      coveredByPass: false,
      lifetime: false,
      currentExpiry: new Date(directEnd),
      accessUntil: extendExpiry(direct.expiresAt, validityMonths, now),
      blocked: false
    };
  }
  return {
    alreadyOwned: false,
    coveredByPass: false,
    lifetime: false,
    currentExpiry: null,
    accessUntil: extendExpiry(null, validityMonths, now),
    blocked: false
  };
};

module.exports = { ALL_ACCESS_COURSE_ID, isLiveRow, extendExpiry, describeExistingAccess };
