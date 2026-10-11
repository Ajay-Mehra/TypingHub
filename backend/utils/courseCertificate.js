/**
 * Re-issuing the Complete Typing Course certificate on a better Level 30 pass.
 *
 * Design (the safer of "new certificate" and "update in place"): the learner
 * keeps ONE course certificate. Its certificate id and verification code
 * never change, so every link, QR and printed copy keeps working; its speed,
 * accuracy and issue date are replaced by the better server-scored result,
 * and the replaced numbers are appended to `revisions`, which verification
 * lists as previousResults so an older printout still checks out. Names are
 * never changed here, and a revoked certificate is never re-issued. The
 * unique (user, course) index on certificates stays as it is.
 *
 * Called when a certificate is claimed again (certificateController) and
 * right after a passed Level 30 attempt (courseLevelAttempts.finishAttempt).
 */
const Certificate = require('../models/Certificate');
const CourseLevelAttempt = require('../models/CourseLevelAttempt');

// Same values as utils/courseLevelAttempts.js COURSE_ID, LEVEL and PASS
// (kept here so this module needs only the models; tests/course_v2.test.js
// checks they match).
const COURSE_ID = 'complete-typing-course';
const LEVEL = 30;
const MIN_ACCURACY = 95;
const MAX_REVISIONS = 20;

/**
 * Updates `existing` when `best` (a passed CourseLevelAttempt) has a higher
 * net WPM at MIN_ACCURACY or better. Resolves the updated certificate, or
 * null when nothing is better (or another request upgraded it first).
 */
async function upgradeCourseCertificate(existing, best, { now = new Date() } = {}) {
  if (!existing || existing.courseId !== COURSE_ID || existing.isActive === false) return null;
  if (!best || !best.passed || !(Number(best.netSpeed) > Number(existing.typingSpeed)) || Number(best.accuracy) < MIN_ACCURACY) return null;
  const updated = await Certificate.findOneAndUpdate(
    // Conditional on the numbers just read, so two requests record one revision.
    { _id: existing._id, typingSpeed: existing.typingSpeed, isActive: { $ne: false } },
    {
      $set: {
        typingSpeed: best.netSpeed,
        accuracy: best.accuracy,
        testDate: now,
        testResults: [{ testNumber: LEVEL, wpm: best.netSpeed, accuracy: best.accuracy, errors: best.mistakes || 0 }]
      },
      $push: {
        revisions: {
          $each: [{ typingSpeed: existing.typingSpeed, accuracy: existing.accuracy, testDate: existing.testDate, replacedAt: now }],
          $slice: -MAX_REVISIONS
        }
      }
    },
    { new: true }
  );
  if (!updated) return null;
  if (best._id) {
    await CourseLevelAttempt.updateOne({ _id: best._id, certificateId: null }, { $set: { certificateId: updated.certificateId } }).catch(() => {});
  }
  return updated;
}

/** After a passed Level 30 attempt: re-issue the learner's certificate if they already have one. Never throws. */
async function upgradeAfterPass({ userId, attempt, now = new Date() }) {
  try {
    const existing = await Certificate.findOne({ userId: String(userId), certificateType: 'course_completion', courseId: COURSE_ID });
    return existing ? await upgradeCourseCertificate(existing, attempt, { now }) : null;
  } catch (err) {
    console.error('Course certificate re-issue after a Level 30 pass failed:', err && err.message);
    return null;
  }
}

module.exports = { COURSE_ID, LEVEL, MIN_ACCURACY, MAX_REVISIONS, upgradeCourseCertificate, upgradeAfterPass };
