/**
 * Automated account, purchase and partner emails.
 *
 * Every send goes through sendOnce(): an idempotency key is claimed in the
 * EmailLog collection before the mail is handed to SMTP, so the browser
 * callback, a retry and the Razorpay webhook can all reach the same code and
 * only the first one emails. Nothing here throws into the caller; failures are
 * logged and recorded on the EmailLog row. A failed send is not retried
 * automatically, because a retry risks a duplicate when SMTP actually accepted
 * the message but reported an error.
 *
 * All templates render through utils/emailLayout.js, the shared layout that
 * matches the site's trust pages.
 *
 * Switches: TRANSACTIONAL_EMAILS=false turns all of these off (partner
 * programme mails sent with { alwaysOn: true } are not affected). EMAIL_USER /
 * EMAIL_PASS must be set or nothing is sent (see utils/mailer.js).
 */
const mailer = require('./mailer');
const emailLayout = require('./emailLayout');

const { renderEmail, safeName } = emailLayout;

// ---------------------------------------------------------------------------
// Idempotency store (Mongo EmailLog by default; tests swap in a memory store)

let store = null;
function defaultStore() {
  const EmailLog = require('../models/EmailLog');
  return {
    async claim(key, kind, recipient) {
      try {
        await EmailLog.create({ key, kind, recipient });
        return true;
      } catch (err) {
        if (err && err.code === 11000) return false;
        throw err;
      }
    },
    async finish(key, result) {
      await EmailLog.updateOne({ key }, {
        $set: result.sent
          ? { status: 'sent', sentAt: new Date(), error: '' }
          : { status: 'failed', error: String(result.error || result.reason || 'failed').slice(0, 300) }
      });
    }
  };
}
function getStore() {
  if (!store) store = defaultStore();
  return store;
}

function enabled(env = process.env) {
  return String(env.TRANSACTIONAL_EMAILS || 'true').toLowerCase() !== 'false';
}

function maskEmail(email) {
  const value = String(email || '');
  const at = value.indexOf('@');
  if (at < 1) return '';
  return `${value[0]}***${value.slice(at)}`.slice(0, 120);
}

/**
 * Claim `key`, then send. Resolves { sent, skipped?, duplicate? }; never rejects.
 *
 * options:
 *   alwaysOn  ignore TRANSACTIONAL_EMAILS=false (partner programme mails that
 *             were sent before that switch existed)
 *   fromName  visible sender name (default "TypingHub")
 *   replyTo   reply address (default the support inbox)
 *   send      custom sender ({ to, subject, text, html }) => Promise<{ sent }>,
 *             e.g. the partner-programme sendPartnerMail
 */
async function sendOnce(key, kind, to, mail, options = {}) {
  try {
    if (!options.alwaysOn && !enabled()) return { sent: false, skipped: 'disabled' };
    if (!mailer.isConfigured()) return { sent: false, skipped: 'not_configured' };
    const recipient = mailer.headerSafe(to);
    if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(recipient)) return { sent: false, skipped: 'no_recipient' };
    const s = getStore();
    const claimed = await s.claim(String(key).slice(0, 200), kind, maskEmail(recipient));
    if (!claimed) return { sent: false, duplicate: true };
    const result = options.send
      ? await options.send({ to: recipient, subject: mail.subject, text: mail.text, html: mail.html })
      : await mailer.deliver({
        to: recipient,
        subject: mail.subject,
        text: mail.text,
        html: mail.html,
        replyTo: options.replyTo || supportEmail(),
        ...(options.fromName ? { fromName: options.fromName } : {})
      });
    try {
      await s.finish(String(key).slice(0, 200), result || { sent: false });
    } catch (err) {
      console.error('[email] could not record send status:', err && err.message);
    }
    return { sent: Boolean(result && result.sent) };
  } catch (err) {
    console.error(`[email] ${kind} failed:`, err && err.message);
    return { sent: false, error: true };
  }
}

/** Fire-and-forget wrapper for request handlers: never awaits, never throws. */
function dispatch(promiseFactory) {
  try {
    Promise.resolve()
      .then(promiseFactory)
      .catch((err) => console.error('[email] dispatch failed:', err && err.message));
  } catch (err) {
    console.error('[email] dispatch failed:', err && err.message);
  }
}

// ---------------------------------------------------------------------------
// Formatting helpers

function siteOrigin() {
  return emailLayout.siteOrigin();
}

function supportEmail() {
  return mailer.headerSafe(emailLayout.supportEmail());
}

function rupees(paise) {
  const value = Math.max(0, Number(paise) || 0) / 100;
  const whole = Number.isInteger(value);
  return `₹${value.toLocaleString('en-IN', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 })}`;
}

function formatDate(date) {
  if (!date) return '';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
}

function hello(who) {
  return `Hello${who ? ` ${who}` : ''},`;
}

/**
 * Backwards-compatible wrapper over the shared layout for the old
 * { title, intro, rows, button, outro, tagline } shape.
 */
function layout({ title, intro = [], rows = [], button = null, outro = [], tagline = '' }) {
  return renderEmail({
    eyebrow: tagline || 'TypingHub',
    title,
    blocks: [...intro, ...(rows.length ? [{ rows }] : [])],
    button,
    after: outro
  });
}

// ---------------------------------------------------------------------------
// Templates (pure)

function welcomeMail({ name, method }) {
  const origin = siteOrigin();
  const who = safeName(name);
  const subject = 'Welcome to TypingHub';
  const body = renderEmail({
    eyebrow: 'Account',
    context: 'Your TypingHub account is ready',
    title: who ? `Welcome to TypingHub, ${who}` : 'Welcome to TypingHub',
    blocks: [
      method === 'google'
        ? 'Your TypingHub account has been created with Google sign-in.'
        : 'Your TypingHub account has been created.',
      'You can now practise typing tests for government exams, track your speed and accuracy, and open any course you buy from your dashboard.'
    ],
    button: { label: 'Open my dashboard', url: `${origin}/user/dashboard` },
    after: [{ small: 'If you did not create this account, please write to us so we can look into it.' }],
    reason: 'You received this email because a TypingHub account was created with this address.'
  });
  return { subject, ...body };
}

function coursePurchaseMail({ name, courseTitle, amountPaise, originalPaise, couponCode, paymentId, purchasedAt, expiresAt, renewal }) {
  const origin = siteOrigin();
  const who = safeName(name);
  const discount = Math.max(0, (Number(originalPaise) || 0) - (Number(amountPaise) || 0));
  const free = !(Number(amountPaise) > 0);
  const subject = renewal
    ? `Course renewed: ${courseTitle}`
    : (free ? `You are enrolled: ${courseTitle}` : `Payment received: ${courseTitle}`);
  const rows = [
    ['Course', courseTitle],
    ...(renewal ? [['Type', 'Renewal']] : []),
    ...(discount > 0 ? [['Course price', rupees(originalPaise)]] : []),
    ...(discount > 0 ? [['Discount', `${rupees(discount)}${couponCode ? ` (coupon ${String(couponCode).toUpperCase()})` : ''}`]] : []),
    ['Amount paid', rupees(amountPaise)],
    ...(paymentId ? [['Payment ID', paymentId]] : []),
    ['Date', formatDate(purchasedAt || new Date())],
    ['Access valid until', expiresAt ? formatDate(expiresAt) : 'No expiry date']
  ];
  const body = renderEmail({
    eyebrow: renewal ? 'Course renewal' : (free ? 'Course enrollment' : 'Course purchase'),
    context: renewal ? 'Renewal receipt' : (free ? 'Enrollment confirmation' : 'Payment receipt'),
    title: renewal ? 'Your course access has been extended' : (free ? 'Your course is ready' : 'Thank you for your purchase'),
    blocks: [
      hello(who),
      renewal
        ? (free
          ? ['Your access to ', { b: courseTitle }, ' has been extended with your coupon.']
          : ['We received your renewal payment for ', { b: courseTitle }, '. Your access has been extended.'])
        : ['Your access to ', { b: courseTitle }, ' is active. You can start from your dashboard right away.'],
      { chips: [
        { text: renewal ? 'Renewed' : (free ? 'Enrolled' : 'Paid'), tone: 'green' },
        { text: expiresAt ? `Valid until ${formatDate(expiresAt)}` : 'No expiry date', tone: 'blue' }
      ] },
      { rows }
    ],
    button: { label: 'Start learning', url: `${origin}/user/dashboard?view=my-courses` },
    after: [{ small: 'Please keep this email as your receipt. Sign in with the same account you used to pay.' }],
    reason: 'You received this email because of a course order on your TypingHub account.'
  });
  return { subject, ...body };
}

function courseRefundMail({ name, courseTitle, amountPaise, paymentId, refundId }) {
  const origin = siteOrigin();
  const who = safeName(name);
  const subject = courseTitle ? `Refund processed: ${courseTitle}` : 'Your TypingHub refund has been processed';
  const body = renderEmail({
    eyebrow: 'Refund',
    context: 'Your course payment has been refunded',
    title: 'Your refund has been processed',
    blocks: [
      hello(who),
      'Razorpay has processed a refund for your TypingHub course payment. Banks usually take 5–7 working days to show it in your account.',
      { rows: [
        ['Course', courseTitle || ''],
        ['Refund amount', rupees(amountPaise)],
        ['Payment ID', paymentId || ''],
        ['Refund reference', refundId || '']
      ] },
      { note: 'If the amount does not appear after 7 working days, reply with the refund reference above.', tone: 'blue' }
    ],
    after: [{ small: ['Refunds follow our ', { a: 'Refund Policy', href: `${origin}/refund-policy` }, '.'] }],
    reason: 'You received this email because a refund was issued for a payment on your TypingHub account.'
  });
  return { subject, ...body };
}

function partnerSaleMail({ name, courseTitle, orderRef, eligiblePaise, commissionPaise, rateLabel, availableAt }) {
  const origin = siteOrigin();
  const who = safeName(name);
  const subject = `New sale credited: ${courseTitle}`;
  const body = renderEmail({
    eyebrow: 'Partner Program',
    context: 'A verified sale was linked to your code',
    title: 'A sale has been credited to you',
    blocks: [
      hello(who),
      'A verified course purchase was linked to your partner code or referral link.',
      { highlight: [
        { label: 'Your commission', value: rupees(commissionPaise), sub: rateLabel ? `${rateLabel}% of the sale amount` : '', tone: 'green' }
      ] },
      { rows: [
        ['Course', courseTitle],
        ['Order', orderRef],
        ['Sale amount', rupees(eligiblePaise)],
        ['Commission rate', rateLabel ? `${rateLabel}%` : ''],
        ['Your commission', rupees(commissionPaise)],
        ['Status', availableAt ? `Pending until ${formatDate(availableAt)}` : 'Pending']
      ] }
    ],
    button: { label: 'Open partner dashboard', url: `${origin}/affiliate/dashboard` },
    after: [{ small: 'Commission stays pending during the refund window. If the student is refunded, the commission is adjusted.' }],
    reason: 'You received this email because you are a TypingHub partner.'
  });
  return { subject, ...body };
}

function courseExpiryMail({ name, courseTitle, expiresAt }) {
  const origin = siteOrigin();
  const who = safeName(name);
  const subject = `Your access to ${courseTitle} ends on ${formatDate(expiresAt)}`;
  const body = renderEmail({
    eyebrow: 'Course access',
    context: `Access ends on ${formatDate(expiresAt)}`,
    title: 'Your course access ends soon',
    blocks: [
      hello(who),
      ['Your access to ', { b: courseTitle }, ` ends on ${formatDate(expiresAt)}. You can renew it from the course page before or after that date; renewing early adds the new period to the days you have left.`],
      { rows: [
        ['Course', courseTitle],
        ['Access ends', formatDate(expiresAt)]
      ] }
    ],
    button: { label: 'Open my courses', url: `${origin}/user/dashboard?view=my-courses` },
    reason: 'You received this email because you have a course on your TypingHub account.'
  });
  return { subject, ...body };
}

// ---------------------------------------------------------------------------
// Senders (use sendOnce; safe to call from request handlers via dispatch)

function sendWelcomeEmail(user, { method = 'password' } = {}) {
  if (!user || !user.email) return Promise.resolve({ sent: false, skipped: 'no_recipient' });
  return sendOnce(`welcome:${user._id}`, 'welcome', user.email, welcomeMail({ name: user.name, method }));
}

function sendCoursePurchaseEmail({ user, course, amountPaise, originalPaise, couponCode, paymentId, expiresAt, renewal = false }) {
  if (!user || !user.email || !course) return Promise.resolve({ sent: false, skipped: 'no_recipient' });
  // A free renewal has no payment id; its new end date keys it, so it is not
  // swallowed by the first enrolment's email.
  const renewalDay = renewal && expiresAt ? new Date(expiresAt).toISOString().slice(0, 10) : '';
  const key = paymentId
    ? `course_receipt:${paymentId}`
    : (renewalDay ? `course_renewal:${user._id}:${course._id}:${renewalDay}` : `course_enrol:${user._id}:${course._id}`);
  return sendOnce(key, renewal ? 'course_renewal' : 'course_receipt', user.email, coursePurchaseMail({
    name: user.name,
    courseTitle: course.title,
    amountPaise,
    originalPaise,
    couponCode,
    paymentId,
    purchasedAt: new Date(),
    expiresAt,
    renewal
  }));
}

/**
 * Razorpay refund.processed for a course payment. The buyer is found through
 * the entitlement that holds the payment id; competition and store payments
 * do not match and are ignored.
 */
async function sendCourseRefundEmail({ paymentId, amountPaise, refundId }, deps = {}) {
  try {
    if (!paymentId || !refundId) return { sent: false, skipped: 'missing_refund' };
    const User = deps.User || require('../models/User');
    const Course = deps.Course || require('../models/Course');
    const user = await User.findOne({ 'courseEntitlements.razorpayPaymentId': String(paymentId) })
      .select('name email courseEntitlements').lean();
    if (!user || !user.email) return { sent: false, skipped: 'no_course_buyer' };
    const entitlement = (user.courseEntitlements || []).find((row) => row.razorpayPaymentId === String(paymentId));
    const course = entitlement ? await Course.findById(entitlement.course).select('title').lean() : null;
    return sendOnce(`course_refund:${refundId}`, 'course_refund', user.email, courseRefundMail({
      name: user.name,
      courseTitle: course ? course.title : '',
      amountPaise,
      paymentId,
      refundId
    }));
  } catch (err) {
    console.error('[email] course refund lookup failed:', err && err.message);
    return { sent: false, error: true };
  }
}

function sendPartnerSaleEmail({ profile, sale, rateLabel }) {
  if (!profile || !profile.email || !sale) return Promise.resolve({ sent: false, skipped: 'no_recipient' });
  if (!(Number(sale.commissionAmountPaise) > 0)) return Promise.resolve({ sent: false, skipped: 'no_commission' });
  return sendOnce(`affiliate_sale:${sale._id}`, 'affiliate_sale', profile.email, partnerSaleMail({
    name: profile.displayName,
    courseTitle: sale.courseTitle,
    orderRef: sale.orderRef,
    eligiblePaise: sale.eligibleAmountPaise,
    commissionPaise: sale.commissionAmountPaise,
    rateLabel,
    availableAt: sale.availableAt
  }));
}

function sendCourseExpiryEmail({ user, course, expiresAt }) {
  if (!user || !user.email || !course || !expiresAt) return Promise.resolve({ sent: false, skipped: 'no_recipient' });
  const day = new Date(expiresAt).toISOString().slice(0, 10);
  return sendOnce(`course_expiry:${user._id}:${course._id}:${day}`, 'course_expiry', user.email, courseExpiryMail({
    name: user.name,
    courseTitle: course.title,
    expiresAt
  }));
}

/** Tests only: replace the EmailLog store ({ claim, finish }). */
function __setStoreForTests(fake) {
  store = fake || null;
}

module.exports = {
  sendOnce,
  dispatch,
  sendWelcomeEmail,
  sendCoursePurchaseEmail,
  sendCourseRefundEmail,
  sendPartnerSaleEmail,
  sendCourseExpiryEmail,
  templates: { welcomeMail, coursePurchaseMail, courseRefundMail, partnerSaleMail, courseExpiryMail, layout },
  __safeName: safeName,
  __rupees: rupees,
  __setStoreForTests
};
