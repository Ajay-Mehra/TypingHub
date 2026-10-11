/**
 * "Your course access ends soon" reminder, sent once per entitlement expiry
 * date, COURSE_EXPIRY_REMINDER_DAYS (default 7) days before it ends.
 *
 * Same guards as the live-exam announcer: off under DISABLE_BACKGROUND_JOBS
 * or NODE_ENV=test, off when mail is not configured, and off with
 * COURSE_EXPIRY_REMINDERS=false. The send is claimed in EmailLog with a key
 * that includes the expiry date, so several PM2 instances never send the same
 * reminder twice, and a renewal (new expiry date) earns a new reminder.
 */
const transactionalEmails = require('./transactionalEmails');
const mailer = require('./mailer');

const ALL_ACCESS_COURSE_ID = 'all-courses-access';
const DEFAULT_INTERVAL_MS = 60 * 60 * 1000;
// Users with a course ending in the next few days; far above current volume.
const BATCH_LIMIT = 2000;
let timer = null;

function reminderDays(env = process.env) {
  const days = Number(env.COURSE_EXPIRY_REMINDER_DAYS);
  return Number.isFinite(days) && days >= 1 && days <= 30 ? Math.floor(days) : 7;
}

/**
 * Pure: entitlements of `user` that end inside (now, now + days].
 */
function dueEntitlements(user, now = new Date(), days = 7) {
  const start = now.getTime();
  const end = start + days * 86400000;
  return (user.courseEntitlements || []).filter((row) => {
    if (!row || !row.expiresAt) return false;
    const t = new Date(row.expiresAt).getTime();
    return t > start && t <= end;
  });
}

/**
 * Pure: true when a live All Courses Access pass that ends after `row` (or
 * never) keeps the course open, so a "your course ends" email would be wrong.
 */
function coveredByLaterPass(user, row, passId, now = new Date()) {
  if (!passId || !row || String(row.course) === String(passId)) return false;
  const pass = (user.courseEntitlements || []).find((r) => r && r.course && String(r.course) === String(passId));
  if (!pass) return false;
  if (!pass.expiresAt) return true;
  const passEnd = new Date(pass.expiresAt).getTime();
  return passEnd >= now.getTime() && passEnd > new Date(row.expiresAt).getTime();
}

async function sendDueReminders({ User, Course, now = new Date(), env = process.env, logger = console } = {}) {
  const days = reminderDays(env);
  const until = new Date(now.getTime() + days * 86400000);
  const users = await User.find({
    email: { $gt: '' },
    courseEntitlements: { $elemMatch: { expiresAt: { $gt: now, $lte: until } } }
  }).select('name email courseEntitlements').sort({ _id: 1 }).limit(BATCH_LIMIT).lean();
  if (!users.length) return { sent: 0, considered: 0 };

  const courseIds = new Set();
  for (const user of users) {
    for (const row of dueEntitlements(user, now, days)) courseIds.add(String(row.course));
  }
  const courses = await Course.find({
    $or: [{ _id: { $in: [...courseIds] } }, { courseId: ALL_ACCESS_COURSE_ID }]
  }).select('title courseId').lean();
  const byId = new Map(courses.map((c) => [String(c._id), c]));
  const passCourse = courses.find((c) => c.courseId === ALL_ACCESS_COURSE_ID);
  const passId = passCourse ? passCourse._id : null;

  let sent = 0;
  let considered = 0;
  for (const user of users) {
    for (const row of dueEntitlements(user, now, days)) {
      const course = byId.get(String(row.course));
      if (!course) continue;
      if (coveredByLaterPass(user, row, passId, now)) continue;
      considered += 1;
      const result = await transactionalEmails.sendCourseExpiryEmail({ user, course, expiresAt: row.expiresAt });
      if (result && result.sent) sent += 1;
    }
  }
  if (sent) logger.log(`[CourseExpiryReminder] sent ${sent} reminder(s)`);
  return { sent, considered };
}

function startCourseExpiryReminder({ User, Course, intervalMs = DEFAULT_INTERVAL_MS, env = process.env, logger = console } = {}) {
  if (timer) return timer;
  if (env.DISABLE_BACKGROUND_JOBS === 'true' || env.NODE_ENV === 'test') return null;
  if (String(env.COURSE_EXPIRY_REMINDERS || 'true').toLowerCase() === 'false') return null;
  if (String(env.TRANSACTIONAL_EMAILS || 'true').toLowerCase() === 'false') return null;
  if (!mailer.isConfigured(env)) return null;
  let running = false;
  const tick = async () => {
    if (running) return;
    running = true;
    try {
      await sendDueReminders({ User, Course, env, logger });
    } catch (err) {
      logger.error('[CourseExpiryReminder] tick failed:', err && err.message);
    } finally {
      running = false;
    }
  };
  timer = setInterval(tick, intervalMs);
  if (typeof timer.unref === 'function') timer.unref();
  const kickoff = setTimeout(tick, 90 * 1000);
  if (typeof kickoff.unref === 'function') kickoff.unref();
  return timer;
}

module.exports = { dueEntitlements, coveredByLaterPass, reminderDays, sendDueReminders, startCourseExpiryReminder };
