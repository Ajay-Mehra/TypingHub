/**
 * Automated emails: welcome, course receipt / renewal, partner sale, refund,
 * expiry reminder.
 *
 * Pure unit tests. SMTP is replaced with an in-process fake transport and the
 * EmailLog idempotency store with an in-memory map; Mongoose statics are
 * stubbed and removed afterwards. Nothing here opens a database connection or
 * sends a real email.
 */
// Controllers load config.js, which requires these. Placeholders are set only
// when missing (running from the repo root); no database is ever contacted.
const PLACEHOLDER_CONFIG = {
  PORT: '0',
  MONGO_URI: 'mongodb://127.0.0.1:1/never-used',
  ACCESS_TOKEN_SECRET: 'test-access-secret',
  REFRESH_TOKEN_SECRET: 'test-refresh-secret',
  JWT_SECRET: 'test-jwt-secret',
  DEFAULT_ADMIN_EMAIL: 'owner@test.local',
  DEFAULT_ADMIN_PASSWORD: 'unused',
  FRONTEND_URL: 'https://typinghub.in'
};
const placeholdersSet = [];
for (const [key, value] of Object.entries(PLACEHOLDER_CONFIG)) {
  if (!process.env[key]) {
    process.env[key] = value;
    placeholdersSet.push(key);
  }
}
require('../config');

const mailer = require('../utils/mailer');
const emails = require('../utils/transactionalEmails');
const reminder = require('../utils/courseExpiryReminder');
const User = require('../models/User');
const UserSession = require('../models/UserSession');
const Course = require('../models/Course');
const CoursePayment = require('../models/CoursePayment');
const courseAffiliate = require('../courseAffiliate/service');

const tick = () => new Promise((resolve) => setImmediate(resolve));
async function settle() {
  for (let i = 0; i < 10; i += 1) await tick();
}

function makeHarness() {
  const sent = [];
  const keys = new Map();
  let failNext = false;
  mailer.__setTransportForTests({
    sendMail: async (message) => {
      if (failNext) {
        failNext = false;
        throw new Error('SMTP down');
      }
      sent.push(message);
      return { messageId: `m${sent.length}` };
    }
  });
  emails.__setStoreForTests({
    async claim(key, kind, recipient) {
      if (keys.has(key)) return false;
      keys.set(key, { kind, recipient, status: 'claimed' });
      return true;
    },
    async finish(key, result) {
      keys.get(key).status = result.sent ? 'sent' : 'failed';
    }
  });
  return {
    sent,
    keys,
    failOnce() { failNext = true; },
    reset() { sent.length = 0; keys.clear(); failNext = false; }
  };
}

function makeRes() {
  const res = { statusCode: 0, body: null };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (payload) => { res.body = payload; return res; };
  res.cookie = () => res;
  return res;
}

async function runTransactionalEmailTests(assert) {
  console.log('\n\x1b[33m%s\x1b[0m', '--- Transactional Email Unit Tests ---');
  const savedEnv = {
    TRANSACTIONAL_EMAILS: process.env.TRANSACTIONAL_EMAILS,
    RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
    RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
    FRONTEND_URL: process.env.FRONTEND_URL
  };
  // Real SMTP credentials (if a local .env was loaded) are hidden for the
  // whole run, so a missing fake can never reach a real mailbox.
  const savedSmtp = { EMAIL_USER: process.env.EMAIL_USER, EMAIL_PASS: process.env.EMAIL_PASS };
  delete process.env.EMAIL_USER;
  delete process.env.EMAIL_PASS;
  process.env.FRONTEND_URL = 'https://typinghub.in';
  delete process.env.TRANSACTIONAL_EMAILS;
  let h = makeHarness();
  const patched = [];
  const patch = (obj, name, value) => {
    patched.push([obj, name, Object.prototype.hasOwnProperty.call(obj, name), obj[name]]);
    obj[name] = value;
  };

  try {
    // --- Templates -------------------------------------------------------
    const { templates } = emails;
    const welcome = templates.welcomeMail({ name: 'Visit evil.example <b>now</b>', method: 'password' });
    assert(welcome.subject === 'Welcome to TypingHub', 'Welcome email has a plain subject');
    assert(!/evil\.example/.test(welcome.html) && !/evil\.example/.test(welcome.text), 'Welcome greeting cannot carry a web address from the sign-up name');
    assert(!/<b>now/.test(welcome.html), 'Welcome greeting is escaped');
    assert(/support@typinghub\.in/.test(welcome.text) && /\/user\/dashboard/.test(welcome.text), 'Welcome email has support address and dashboard link in plain text');
    assert(emails.__safeName('Aman Kumar') === 'Aman Kumar', 'Ordinary names are kept');

    const receipt = templates.coursePurchaseMail({
      name: 'Ravi', courseTitle: 'SSC CGL Typing Course', amountPaise: 15900, originalPaise: 19900,
      couponCode: 'aman10', paymentId: 'pay_ABC', expiresAt: new Date('2027-10-05T00:00:00Z'), renewal: false
    });
    assert(receipt.subject === 'Payment received: SSC CGL Typing Course', 'Receipt subject names the course');
    assert(/₹159/.test(receipt.text) && /₹199/.test(receipt.text) && /₹40 \(coupon AMAN10\)/.test(receipt.text), 'Receipt lists price, discount with coupon and amount paid');
    assert(/pay_ABC/.test(receipt.text) && /Access valid until: 5 Oct 2027/.test(receipt.text), 'Receipt lists payment id and access end date');
    const renewalMail = templates.coursePurchaseMail({ name: 'Ravi', courseTitle: 'SSC CGL Typing Course', amountPaise: 19900, originalPaise: 19900, paymentId: 'pay_R', expiresAt: new Date(), renewal: true });
    assert(/^Course renewed:/.test(renewalMail.subject) && !/Discount/.test(renewalMail.text), 'Renewal receipt has its own subject and no discount row without a discount');
    const partner = templates.partnerSaleMail({ name: 'Aman', courseTitle: 'RRB NTPC', orderRef: 'TH-1A2B', eligiblePaise: 19900, commissionPaise: 6965, rateLabel: '35', availableAt: new Date('2026-10-12T06:00:00Z') });
    assert(/₹69\.65/.test(partner.text) && /Pending until 12 Oct 2026/.test(partner.text) && /TH-1A2B/.test(partner.text), 'Partner sale email lists commission, hold date and anonymised order');

    // --- Shared layout: every email template ---------------------------
    const layoutLib = require('../utils/emailLayout');
    const partnerMails = require('../courseAffiliate/partnerMails');
    const { partnerWelcomeMail } = require('../courseAffiliate/welcomeMail');
    const authEmails = require('../utils/authEmails');
    const contactTemplates = require('../controllers/contactController').__templates;
    const EVIL = '<img src=x onerror=alert(1)>Aman "Q" <script>x</script>';
    const LOGO = 'https://typinghub.in/images/email/typinghub-logo-112.png';
    const day = new Date('2026-10-05T06:00:00Z');
    const allTemplates = {
      welcome: templates.welcomeMail({ name: EVIL, method: 'google' }),
      purchase: templates.coursePurchaseMail({ name: EVIL, courseTitle: `SSC ${EVIL}`, amountPaise: 15900, originalPaise: 19900, couponCode: 'x<b>', paymentId: 'pay_1', expiresAt: day }),
      freeEnrolment: templates.coursePurchaseMail({ name: EVIL, courseTitle: 'Free Course', amountPaise: 0, originalPaise: 0, expiresAt: day }),
      renewal: templates.coursePurchaseMail({ name: EVIL, courseTitle: 'SSC CGL', amountPaise: 19900, originalPaise: 19900, paymentId: 'pay_2', expiresAt: day, renewal: true }),
      refund: templates.courseRefundMail({ name: EVIL, courseTitle: 'SSC CGL', amountPaise: 19900, paymentId: 'pay_3', refundId: 'rfnd_1' }),
      expiry: templates.courseExpiryMail({ name: EVIL, courseTitle: 'SSC CGL', expiresAt: day }),
      partnerSale: templates.partnerSaleMail({ name: EVIL, courseTitle: 'RRB NTPC', orderRef: 'TH-1', eligiblePaise: 19900, commissionPaise: 6965, rateLabel: '35', availableAt: day }),
      partnerWelcome: partnerWelcomeMail({ name: EVIL, code: 'AMAN10', rateBps: 3500, origin: 'https://typinghub.in', contactEmail: 'partners@typinghub.in' }),
      applicationReceived: partnerMails.applicationReceivedMail({ name: EVIL }),
      applicationRejected: partnerMails.applicationRejectedMail({ name: EVIL, contactEmail: 'partners@typinghub.in' }),
      linkCode: partnerMails.linkCodeMail({ name: EVIL, code: '482913' }),
      termsAccepted: partnerMails.termsAcceptedMail({ name: EVIL, code: 'AMAN10', rateLabel: '35', termsVersion: '2026-09', acceptedAt: day }),
      payoutRequested: partnerMails.payoutRequestedMail({ name: EVIL, amountPaise: 65000, method: 'upi', destinationMasked: 'am***@okaxis', requestedAt: day }),
      payoutRequestedAdmin: partnerMails.payoutRequestedAdminMail({ name: EVIL, code: 'AMAN10', amountPaise: 65000, method: 'bank' }),
      payoutPaid: partnerMails.payoutPaidMail({ name: EVIL, amountPaise: 65000, utr: 'UTR<1>', paidAt: day, method: 'upi' }),
      payoutRejected: partnerMails.payoutRejectedMail({ name: EVIL, amountPaise: 65000, requestedAt: day }),
      courseLaunched: partnerMails.courseLaunchedMail({ name: EVIL, courseTitle: `Bihar ${EVIL}` }),
      resetLink: authEmails.resetLinkMail({ resetUrl: 'https://typinghub.in/admin/reset-password/abc' }),
      otp: authEmails.otpMail({ otp: '123456' }),
      passwordChangedAdmin: authEmails.passwordChangedMail({ name: EVIL, email: 'operator@example.com', audience: 'admin', by: 'super_admin' }),
      passwordChangedStudent: authEmails.passwordChangedMail({ name: EVIL, email: 'student@example.com' }),
      contactNotice: contactTemplates.supportNotificationMail({ name: EVIL, email: 'a@b.co', subjectLabel: 'Feedback', message: `Hi ${EVIL}\nline 2` }),
      contactAutoReply: contactTemplates.autoReplyMail({ name: `${EVIL} visit evil.example`, subjectLabel: 'Feedback' })
    };
    const badTemplates = Object.entries(allTemplates).filter(([, mail]) => !(
      mail.subject && mail.html && mail.text
      && mail.html.includes(`src="${LOGO}"`) && /alt="TypingHub"/.test(mail.html)
      && /<span[^>]*>Typing<\/span><span[^>]*>Hub<\/span><span[^>]*>\.in<\/span>/.test(mail.html)
      && mail.html.includes('https://typinghub.in/terms-of-service') && mail.html.includes('https://t.me/TypingHubOfficial')
      && /not affiliated with any government body/.test(mail.html) && /New Delhi, India/.test(mail.text)
      && !/<img src=x|<script>/.test(mail.html)
      && !/<(table|tr|td|p|div|span|a|h1|h2|strong|br|ul|ol|li)[\s>]/i.test(mail.text)
    )).map(([name]) => name);
    assert(badTemplates.length === 0, `Every email uses the shared layout (logo, wordmark, footer links), escapes a malicious name and has a plain-text part${badTemplates.length ? ` — failing: ${badTemplates.join(', ')}` : ''}`);
    assert(Object.keys(allTemplates).length >= 21, 'All 21 email templates are covered');
    assert(/&lt;img src=x/.test(allTemplates.partnerWelcome.html) && /&lt;script&gt;/.test(allTemplates.contactNotice.html), 'Admin-entered and contact values are shown escaped, not dropped');
    assert(!/evil\.example/.test(allTemplates.contactAutoReply.html) && !/evil\.example/.test(allTemplates.contactAutoReply.text), 'Contact auto-reply strips link-like names');
    assert(allTemplates.passwordChangedAdmin.text.includes('o***@example.com') && !allTemplates.passwordChangedAdmin.html.includes('operator@example.com')
      && /never sent by email/.test(allTemplates.passwordChangedAdmin.text) && /was changed/.test(allTemplates.passwordChangedStudent.subject),
      'Password-changed notice masks the address and never contains a password');
    assert(/482913/.test(allTemplates.linkCode.text) && /123456/.test(allTemplates.otp.text) && /reset-password\/abc/.test(allTemplates.resetLink.text), 'Codes and reset links are in the plain-text part');
    assert(/ADMIN NOTICE/.test(allTemplates.payoutRequestedAdmin.text) && /ADMIN NOTICE/.test(allTemplates.contactNotice.text), 'Internal notices carry the Admin notice eyebrow');
    const hrefTest = layoutLib.renderEmail({ title: 'x', blocks: [{ p: [{ a: 'click', href: 'javascript:alert(1)' }] }], button: { label: 'Go', url: 'javascript:alert(1)' } });
    assert(!/javascript:/i.test(hrefTest.html), 'Layout drops non-http(s)/mailto link targets');
    const savedOrigin = process.env.FRONTEND_URL;
    process.env.FRONTEND_URL = 'https://staging.typinghub.in/';
    assert(templates.welcomeMail({ name: 'A' }).html.includes('https://staging.typinghub.in/images/email/typinghub-logo-112.png'), 'Logo and links follow FRONTEND_URL');
    process.env.FRONTEND_URL = savedOrigin;

    // --- sendOnce: once, failure-safe, switch, unconfigured ---------------
    h.reset();
    const user = { _id: 'u1', name: 'Ravi', email: 'ravi@example.com' };
    const first = await emails.sendWelcomeEmail(user);
    const second = await emails.sendWelcomeEmail(user);
    assert(first.sent === true && h.sent.length === 1, 'Welcome email is sent once');
    assert(second.duplicate === true && h.sent.length === 1, 'A second welcome for the same account is not sent');
    assert(h.sent[0].to === 'ravi@example.com' && h.sent[0].subject === 'Welcome to TypingHub', 'Welcome goes to the account email with the right subject');
    assert(/TypingHub/.test(h.sent[0].from) && h.sent[0].text && h.sent[0].html, 'Mail has a TypingHub sender plus text and HTML parts');

    h.reset();
    h.failOnce();
    let threw = false;
    let failed;
    try {
      failed = await emails.sendWelcomeEmail({ _id: 'u2', name: 'X', email: 'x@example.com' });
    } catch (err) {
      threw = true;
    }
    assert(!threw && failed.sent === false, 'An SMTP failure resolves instead of throwing');
    assert(h.keys.get('welcome:u2').status === 'failed', 'An SMTP failure is recorded on the email log');

    h.reset();
    process.env.TRANSACTIONAL_EMAILS = 'false';
    const off = await emails.sendWelcomeEmail({ _id: 'u3', email: 'y@example.com' });
    delete process.env.TRANSACTIONAL_EMAILS;
    assert(off.skipped === 'disabled' && h.sent.length === 0 && h.keys.size === 0, 'TRANSACTIONAL_EMAILS=false sends nothing');

    mailer.__setTransportForTests(null);
    const unconfigured = await emails.sendWelcomeEmail({ _id: 'u4', email: 'z@example.com' });
    assert(unconfigured.skipped === 'not_configured' && h.keys.size === 0, 'Without SMTP settings nothing is claimed or sent');
    h = makeHarness();

    const noEmail = await emails.sendWelcomeEmail({ _id: 'u5', mobile: '9876543210' });
    assert(noEmail.sent === false && h.sent.length === 0, 'Mobile-only accounts get no email');

    let dispatchThrew = false;
    try {
      emails.dispatch(() => { throw new Error('boom'); });
      emails.dispatch(() => Promise.reject(new Error('boom')));
      await settle();
    } catch (err) {
      dispatchThrew = true;
    }
    assert(!dispatchThrew, 'dispatch never throws into the caller');

    // --- Course receipt keyed on payment id ------------------------------
    const h2 = h;
    h2.reset();
    const course = { _id: 'c1', courseId: 'ssc-cgl', title: 'SSC CGL Typing Course' };
    await emails.sendCoursePurchaseEmail({ user, course, amountPaise: 19900, originalPaise: 19900, paymentId: 'pay_1', expiresAt: new Date() });
    await emails.sendCoursePurchaseEmail({ user, course, amountPaise: 19900, originalPaise: 19900, paymentId: 'pay_1', expiresAt: new Date() });
    assert(h2.sent.length === 1, 'One receipt per payment id even when called twice (callback + webhook)');
    await emails.sendCoursePurchaseEmail({ user, course, amountPaise: 19900, originalPaise: 19900, paymentId: 'pay_2', expiresAt: new Date(), renewal: true });
    assert(h2.sent.length === 2 && /^Course renewed/.test(h2.sent[1].subject), 'A renewal payment gets its own renewal receipt');

    // --- Partner sale ----------------------------------------------------
    h2.reset();
    const sale = { _id: 's1', courseTitle: 'RRB NTPC', orderRef: 'TH-9', eligibleAmountPaise: 19900, commissionAmountPaise: 6965, availableAt: new Date() };
    await emails.sendPartnerSaleEmail({ profile: { email: 'partner@example.com', displayName: 'Aman' }, sale, rateLabel: '35' });
    await emails.sendPartnerSaleEmail({ profile: { email: 'partner@example.com', displayName: 'Aman' }, sale, rateLabel: '35' });
    assert(h2.sent.length === 1 && h2.sent[0].to === 'partner@example.com', 'Partner sale email is sent once to the partner');
    assert(!/ravi@example\.com|Ravi/.test(h2.sent[0].text), 'Partner sale email has no student name or email');
    const zero = await emails.sendPartnerSaleEmail({ profile: { email: 'partner@example.com' }, sale: { ...sale, _id: 's2', commissionAmountPaise: 0 } });
    assert(zero.skipped === 'no_commission' && h2.sent.length === 1, 'No partner email for a zero-commission sale');

    // --- Refund ----------------------------------------------------------
    h2.reset();
    const fakeUser = {
      findOne: () => ({ select: () => ({ lean: async () => ({ _id: 'u1', name: 'Ravi', email: 'ravi@example.com', courseEntitlements: [{ course: 'c1', razorpayPaymentId: 'pay_9' }] }) }) })
    };
    const fakeCourse = { findById: () => ({ select: () => ({ lean: async () => ({ title: 'SSC CGL Typing Course' }) }) }) };
    await emails.sendCourseRefundEmail({ paymentId: 'pay_9', amountPaise: 19900, refundId: 'rfnd_1' }, { User: fakeUser, Course: fakeCourse });
    await emails.sendCourseRefundEmail({ paymentId: 'pay_9', amountPaise: 19900, refundId: 'rfnd_1' }, { User: fakeUser, Course: fakeCourse });
    assert(h2.sent.length === 1 && /^Refund processed: SSC CGL/.test(h2.sent[0].subject) && /rfnd_1/.test(h2.sent[0].text), 'Refund email is sent once per Razorpay refund id');
    const nobody = { findOne: () => ({ select: () => ({ lean: async () => null }) }) };
    const notCourse = await emails.sendCourseRefundEmail({ paymentId: 'pay_comp', amountPaise: 5000, refundId: 'rfnd_2' }, { User: nobody, Course: fakeCourse });
    assert(notCourse.skipped === 'no_course_buyer' && h2.sent.length === 1, 'Refunds of non-course payments send nothing');

    // --- Expiry reminder -------------------------------------------------
    h2.reset();
    const now = new Date('2026-10-05T00:00:00Z');
    const soon = new Date('2026-10-10T00:00:00Z');
    const later = new Date('2026-12-01T00:00:00Z');
    const remUser = { _id: 'u7', name: 'Ravi', email: 'ravi@example.com', courseEntitlements: [{ course: 'c1', expiresAt: soon }, { course: 'c2', expiresAt: later }] };
    assert(reminder.dueEntitlements(remUser, now, 7).length === 1, 'Only entitlements ending inside the window are due');
    const remUserModel = { find: () => ({ select: () => ({ sort: () => ({ limit: () => ({ lean: async () => [remUser] }) }) }) }) };
    const remCourseModel = { find: () => ({ select: () => ({ lean: async () => [{ _id: 'c1', title: 'SSC CGL Typing Course' }] }) }) };
    const quiet = { log() {}, error() {} };
    await reminder.sendDueReminders({ User: remUserModel, Course: remCourseModel, now, env: {}, logger: quiet });
    await reminder.sendDueReminders({ User: remUserModel, Course: remCourseModel, now, env: {}, logger: quiet });
    assert(h2.sent.length === 1 && /ends on 10 Oct 2026/.test(h2.sent[0].subject), 'Expiry reminder is sent once per expiry date across ticks/instances');
    assert(reminder.startCourseExpiryReminder({ User: remUserModel, Course: remCourseModel, env: { NODE_ENV: 'test' } }) === null, 'Reminder job does not start under NODE_ENV=test');
    assert(reminder.startCourseExpiryReminder({ User: remUserModel, Course: remCourseModel, env: { DISABLE_BACKGROUND_JOBS: 'true' } }) === null, 'Reminder job honours DISABLE_BACKGROUND_JOBS');
    assert(reminder.startCourseExpiryReminder({ User: remUserModel, Course: remCourseModel, env: { NODE_ENV: 'production', COURSE_EXPIRY_REMINDERS: 'false' } }) === null, 'Reminder job honours COURSE_EXPIRY_REMINDERS=false');

    // --- Partner mail once: custom sender, alwaysOn ----------------------
    h2.reset();
    const partnerSent = [];
    const viaPartner = { alwaysOn: true, send: async (m) => { partnerSent.push(m); return { sent: true }; } };
    process.env.TRANSACTIONAL_EMAILS = 'false';
    const termsMail = allTemplates.termsAccepted;
    const t1 = await emails.sendOnce('affiliate_terms:p1:v1', 'affiliate_terms', 'partner@example.com', termsMail, viaPartner);
    const t2 = await emails.sendOnce('affiliate_terms:p1:v1', 'affiliate_terms', 'partner@example.com', termsMail, viaPartner);
    delete process.env.TRANSACTIONAL_EMAILS;
    assert(t1.sent === true && t2.duplicate === true && partnerSent.length === 1 && partnerSent[0].html === termsMail.html,
      'Partner mails go through the partner sender once per key, even with TRANSACTIONAL_EMAILS=false');

    // --- Password reset mails use the shared transport ---------------------
    const authUtils = require('../utils/authUtils');
    h2.reset();
    process.env.EMAIL_USER = 'smtp-user@test.local';
    process.env.EMAIL_PASS = 'test-only';
    const quietLog = console.log;
    console.log = () => {};
    try {
      await authUtils.sendOtpEmail('ravi@example.com', '654321');
    } finally {
      console.log = quietLog;
    }
    assert(h2.sent.length === 1 && h2.sent[0].to === 'ravi@example.com' && /654321/.test(h2.sent[0].text)
      && h2.sent[0].html.includes(LOGO) && /TypingHub Support/.test(h2.sent[0].from), 'OTP email is branded and sent through the shared mailer');
    const mailerLib = require('../utils/mailer');
    assert(mailerLib.senderAddress({ EMAIL_FROM: 'TypingHub <typinghub.in@gmail.com>' }) === 'support@typinghub.in'
      && mailerLib.senderAddress({ EMAIL_FROM: 'notifications@typinghub.in' }) === 'notifications@typinghub.in'
      && mailerLib.senderAddress({ EMAIL_FROM: '"TypingHub Support" <support@typinghub.in>' }) === 'support@typinghub.in'
      && mailerLib.senderAddress({ EMAIL_FROM: 'someone@typinghubXin.com', CONTACT_INBOX: 'help@typinghub.in' }) === 'help@typinghub.in'
      && mailerLib.senderAddress({}) === 'support@typinghub.in'
      && !/>\s*</.test(h2.sent[0].from) && /<[^<>@\s]+@typinghub\.in>$/.test(h2.sent[0].from)
      && /@typinghub\.in/.test(h2.sent[0].replyTo || ''),
      'Mail is sent and answered from a typinghub.in address, never a raw "Name <gmail>" sender');
    await authUtils.sendResetEmail('admin@example.com', 'tok123', 'admin');
    assert(h2.sent.length === 2 && /\/admin\/reset-password\/tok123/.test(h2.sent[1].text), 'Admin reset link email is sent through the shared mailer');
    h2.failOnce();
    let resetRejected = false;
    try {
      await authUtils.sendResetEmail('admin@example.com', 'tok124', 'admin');
    } catch (err) {
      resetRejected = true;
    }
    assert(resetRejected, 'A failed admin reset email still rejects, as before');
    delete process.env.EMAIL_USER;
    delete process.env.EMAIL_PASS;

    // --- Contact form: notice + auto-reply, both escaped ------------------
    const { sendContactEmail } = require('../controllers/contactController');
    h2.reset();
    const contactRes = makeRes();
    await sendContactEmail({ body: { name: '<b>Neha</b> evil.example', email: 'neha@example.com', subject: 'feedback', message: '<a href="https://x.test">hi</a>' } }, contactRes);
    assert(contactRes.statusCode === 200 && h2.sent.length === 2, 'Contact form sends the support notice and the auto-reply');
    assert(!/<b>Neha|<a href="https:\/\/x\.test"/.test(h2.sent[0].html) && /&lt;a href=/.test(h2.sent[0].html) && h2.sent[0].replyTo === 'neha@example.com',
      'Support notice escapes the submitted name and message and replies to the sender');
    assert(h2.sent[1].to === 'neha@example.com' && !/evil\.example|<b>/.test(h2.sent[1].html) && h2.sent[1].html.includes(LOGO), 'Auto-reply is branded and carries no link-like name');
    h2.reset();
    h2.failOnce();
    const contactFail = makeRes();
    const quietErr = console.error;
    console.error = () => {};
    try {
      await sendContactEmail({ body: { name: 'Neha', email: 'neha@example.com', subject: 'feedback', message: 'hi' } }, contactFail);
    } finally {
      console.error = quietErr;
    }
    assert(contactFail.statusCode === 500, 'A failed support-inbox delivery still answers 500 so the sender can retry');

    // --- Signup hook: welcome fires, SMTP failure does not fail sign-up ---
    const { register } = require('../controllers/userAuthController');
    patch(User, 'findOne', async () => null);
    patch(User.prototype, 'save', async function save() { return this; });
    patch(UserSession.prototype, 'save', async function save() { return this; });
    patch(courseAffiliate, 'attachReferralRegistration', async () => null);
    h2.reset();
    const regRes = makeRes();
    await register({ body: { name: 'Neha', email: 'neha@example.com', password: 'Password#123' }, headers: {}, ip: '127.0.0.1', socket: {} }, regRes);
    await settle();
    assert(regRes.statusCode === 201, 'Registration still returns 201');
    assert(h2.sent.length === 1 && h2.sent[0].to === 'neha@example.com' && h2.sent[0].subject === 'Welcome to TypingHub', 'Registration sends one welcome email');
    h2.reset();
    h2.failOnce();
    const regRes2 = makeRes();
    await register({ body: { name: 'Om', email: 'om@example.com', password: 'Password#123' }, headers: {}, ip: '127.0.0.1', socket: {} }, regRes2);
    await settle();
    assert(regRes2.statusCode === 201, 'An SMTP failure does not fail the registration');

    // --- Purchase hook: one receipt for callback + duplicate --------------
    process.env.RAZORPAY_KEY_ID = 'rzp_test_key';
    process.env.RAZORPAY_KEY_SECRET = 'test_secret';
    const { finalizeCoursePurchase } = require('../controllers/userController');
    const dbCourse = { _id: '64b000000000000000000001', courseId: 'ssc-cgl', title: 'SSC CGL Typing Course', discountedPrice: 199, validityMonths: 12 };
    const buyer = { _id: '64b0000000000000000000aa', name: 'Ravi', email: 'ravi@example.com', courseEntitlements: [] };
    let enrolled = false;
    patch(Course, 'findById', async () => dbCourse);
    patch(Course, 'findOne', async () => dbCourse);
    patch(User, 'findOne', async (query) => {
      if (query && query['courseEntitlements.razorpayPaymentId'] && enrolled) {
        return { ...buyer, courseEntitlements: [{ course: dbCourse._id, razorpayPaymentId: 'pay_X', amountPaid: 199 }] };
      }
      return null;
    });
    patch(User, 'findOneAndUpdate', async () => { enrolled = true; return buyer; });
    patch(User, 'findById', async () => buyer);
    const ledger = new Map();
    patch(CoursePayment, 'create', async (row) => {
      if (ledger.has(row.paymentId)) { const err = new Error('dup'); err.code = 11000; throw err; }
      ledger.set(row.paymentId, row);
      return row;
    });
    patch(CoursePayment, 'findOne', (q) => ({ lean: async () => ledger.get(q.paymentId) || null }));
    patch(CoursePayment, 'deleteOne', async (q) => { ledger.delete(q.paymentId); });
    let saleCalls = 0;
    patch(courseAffiliate, 'recordVerifiedCourseSale', async () => { saleCalls += 1; return { skipped: true }; });
    const order = { id: 'order_X', amount: 19900, notes: { purpose: 'typinghub_course', userId: buyer._id, courseId: 'ssc-cgl', couponCode: '' } };
    const payment = { id: 'pay_X', order_id: 'order_X', amount: 19900, status: 'captured' };
    h2.reset();
    const args = { userId: buyer._id, courseId: 'ssc-cgl', razorpayPaymentId: 'pay_X', razorpayOrderId: 'order_X', couponCode: '', trustedPayment: payment, trustedOrder: order };
    const firstBuy = await finalizeCoursePurchase(args);
    const webhookBuy = await finalizeCoursePurchase(args);
    await settle();
    assert(firstBuy.status === 200 && webhookBuy.status === 200 && webhookBuy.body.duplicate === true, 'Purchase succeeds and the webhook replay is a duplicate');
    assert(h2.sent.length === 1 && h2.sent[0].to === 'ravi@example.com' && /^Payment received: SSC CGL/.test(h2.sent[0].subject), 'One purchase receipt for the callback and the webhook together');
    assert(/pay_X/.test(h2.sent[0].text) && /₹199/.test(h2.sent[0].text), 'Purchase receipt carries payment id and amount');
    assert(saleCalls === 2, 'Affiliate sale recording still runs on both paths');

    enrolled = false;
    h2.reset();
    h2.failOnce();
    const failBuy = await finalizeCoursePurchase({ ...args, razorpayPaymentId: 'pay_Y', trustedPayment: { ...payment, id: 'pay_Y' } });
    await settle();
    assert(failBuy.status === 200, 'An SMTP failure does not fail the purchase');

    // A payment already in the ledger cannot unlock or extend anything again.
    enrolled = false;
    const replay = await finalizeCoursePurchase({ ...args, razorpayPaymentId: 'pay_Y', trustedPayment: { ...payment, id: 'pay_Y' } });
    assert(replay.status === 200 && replay.body.duplicate === true && ledger.size === 2, 'Replaying a spent payment is a no-op duplicate, not a second grant');
    ledger.set('pay_Z', { paymentId: 'pay_Z', user: '64b0000000000000000000bb', course: dbCourse._id });
    const stolen = await finalizeCoursePurchase({ ...args, razorpayPaymentId: 'pay_Z', trustedPayment: { ...payment, id: 'pay_Z' } });
    assert(stolen.status === 409, "Another account's spent payment is refused");
    const otherPurpose = await finalizeCoursePurchase({ ...args, razorpayPaymentId: 'pay_W', trustedPayment: { ...payment, id: 'pay_W' }, trustedOrder: { ...order, notes: { purpose: 'competition_entry' } } });
    assert(otherPurpose.status === 400 && !ledger.has('pay_W'), 'A payment made for something else cannot unlock a course');
  } finally {
    for (let i = patched.length - 1; i >= 0; i -= 1) {
      const [obj, name, own, value] = patched[i];
      if (own) obj[name] = value;
      else delete obj[name];
    }
    mailer.__setTransportForTests(null);
    emails.__setStoreForTests(null);
    for (const [key, value] of Object.entries({ ...savedEnv, ...savedSmtp })) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    for (const key of placeholdersSet) {
      if (process.env[key] === PLACEHOLDER_CONFIG[key]) delete process.env[key];
    }
  }
}

module.exports = { runTransactionalEmailTests };
