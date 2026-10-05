/**
 * Partner-programme email templates other than the welcome mail
 * (welcomeMail.js). Pure: plain values in, { subject, text, html } out, all
 * rendered with the shared site layout in utils/emailLayout.js. Every value is
 * escaped by the layout.
 */
const { renderEmail, siteOrigin } = require('../utils/emailLayout');

const EYEBROW = 'Partner Program';
const PARTNER_REASON = 'You received this email because you are a TypingHub partner.';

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

function hello(name) {
  const who = String(name || '').trim().slice(0, 80);
  return `Hello${who ? ` ${who}` : ''},`;
}

function methodLabel(method) {
  if (method === 'upi') return 'UPI';
  if (method === 'bank') return 'Bank transfer';
  return '';
}

function helpLine(contact) {
  return contact
    ? ['Questions? Reply to this email or write to ', { a: contact, href: `mailto:${contact}` }, '.']
    : undefined;
}

function applicationReceivedMail({ name, origin, contactEmail, logoSrc }) {
  const base = origin || siteOrigin();
  return {
    subject: 'TypingHub partner application received',
    ...renderEmail({
      origin: base,
      logoSrc,
      eyebrow: EYEBROW,
      context: 'Application received',
      title: 'We received your partner application',
      blocks: [
        hello(name),
        'We received your TypingHub course partner application. TypingHub will review it and email you when there is a decision.',
        { chips: [{ text: 'Application received', tone: 'green' }, { text: 'Under review', tone: 'blue' }] }
      ],
      button: { label: 'About the Partner Program', url: `${base}/partners` },
      help: helpLine(contactEmail),
      reason: 'You received this email because this address was used on the TypingHub partner application form.'
    })
  };
}

function applicationRejectedMail({ name, origin, contactEmail, logoSrc }) {
  return {
    subject: 'TypingHub partner application update',
    ...renderEmail({
      origin,
      logoSrc,
      eyebrow: EYEBROW,
      context: 'Application update',
      title: 'An update on your partner application',
      blocks: [
        hello(name),
        'TypingHub is not approving this partner application. You can reply to the partnership email if you have more information to share.'
      ],
      help: helpLine(contactEmail),
      reason: 'You received this email because you applied to the TypingHub Partner Program.'
    })
  };
}

function linkCodeMail({ name, code, origin, logoSrc }) {
  return {
    subject: 'Your TypingHub partner link code',
    ...renderEmail({
      origin,
      logoSrc,
      eyebrow: EYEBROW,
      context: 'Link your partner profile',
      preheader: `Your code is ${code}. It expires in 15 minutes.`,
      title: 'Your partner link code',
      blocks: [
        hello(name),
        `Your code to link your TypingHub partner profile is ${code}.`,
        { code, label: 'One-time code', sub: 'Expires in 15 minutes' },
        { small: 'If you did not ask for it, ignore this email.' }
      ],
      reason: PARTNER_REASON
    })
  };
}

function termsAcceptedMail({ name, code, rateLabel, termsVersion, acceptedAt, origin, contactEmail, logoSrc }) {
  const base = origin || siteOrigin();
  return {
    subject: 'Your TypingHub partner account is active',
    ...renderEmail({
      origin: base,
      logoSrc,
      eyebrow: EYEBROW,
      context: 'Partner terms accepted',
      title: 'Your partner account is active',
      blocks: [
        hello(name),
        'You accepted the TypingHub partner terms and your partner account is now active. Your referral links and code are ready to share.',
        { highlight: [
          { label: 'Your partner code', value: code, tone: 'blue' },
          ...(rateLabel ? [{ label: 'Your commission', value: `${rateLabel}%`, sub: 'of what the student pays', tone: 'blue' }] : [])
        ] },
        { rows: [
          ['Status', 'Active'],
          ['Terms version', termsVersion || ''],
          ['Accepted on', formatDate(acceptedAt)]
        ] },
        { note: ['Always label promotions as ', { b: '"Affiliate"' }, ' or ', { b: '"Paid partnership"' }, '.'], tone: 'amber' }
      ],
      button: { label: 'Open my partner dashboard', url: `${base}/affiliate/dashboard` },
      help: helpLine(contactEmail),
      reason: PARTNER_REASON
    })
  };
}

function payoutRequestedMail({ name, amountPaise, method, destinationMasked, requestedAt, origin, contactEmail, logoSrc }) {
  const base = origin || siteOrigin();
  return {
    subject: 'TypingHub payout request received',
    ...renderEmail({
      origin: base,
      logoSrc,
      eyebrow: EYEBROW,
      context: 'Payout request received',
      title: 'We received your payout request',
      blocks: [
        hello(name),
        'Your payout request has been received. TypingHub reviews requests and pays by UPI or bank transfer; you will get another email when it is paid.',
        { highlight: [{ label: 'Requested amount', value: rupees(amountPaise), tone: 'green' }] },
        { rows: [
          ['Amount', rupees(amountPaise)],
          ['Method', methodLabel(method)],
          ['Pay to', destinationMasked || ''],
          ['Requested on', formatDate(requestedAt || new Date())],
          ['Status', 'Requested']
        ] }
      ],
      button: { label: 'Open my partner dashboard', url: `${base}/affiliate/dashboard` },
      help: helpLine(contactEmail),
      reason: PARTNER_REASON
    })
  };
}

function payoutRequestedAdminMail({ name, code, amountPaise, method, origin, logoSrc }) {
  const base = origin || siteOrigin();
  return {
    subject: 'TypingHub payout requested',
    ...renderEmail({
      origin: base,
      logoSrc,
      eyebrow: 'Admin notice',
      context: 'New partner payout request',
      title: 'Payout requested',
      blocks: [
        `${String(name || 'A partner').slice(0, 80)} (${code || ''}) requested ${rupees(amountPaise)}.`,
        { rows: [
          ['Partner', name || ''],
          ['Code', code || ''],
          ['Amount', rupees(amountPaise)],
          ['Method', methodLabel(method)]
        ] }
      ],
      help: false,
      signoff: 'TypingHub system',
      reason: 'Internal notice for the TypingHub partnership inbox.'
    })
  };
}

function payoutPaidMail({ name, amountPaise, utr, paidAt, method, origin, contactEmail, logoSrc }) {
  const base = origin || siteOrigin();
  return {
    subject: 'TypingHub payout sent',
    ...renderEmail({
      origin: base,
      logoSrc,
      eyebrow: EYEBROW,
      context: 'Payout sent',
      title: 'Your payout has been sent',
      blocks: [
        hello(name),
        `A payout of ${rupees(amountPaise)} was marked paid.`,
        { highlight: [{ label: 'Amount paid', value: rupees(amountPaise), tone: 'green' }] },
        { rows: [
          ['Amount', rupees(amountPaise)],
          ['Reference', utr || ''],
          ['Method', methodLabel(method)],
          ['Paid on', formatDate(paidAt)]
        ] },
        { small: 'If the credit does not show in your account, reply with the reference above.' }
      ],
      button: { label: 'Open my partner dashboard', url: `${base}/affiliate/dashboard` },
      help: helpLine(contactEmail),
      reason: PARTNER_REASON
    })
  };
}

function payoutRejectedMail({ name, amountPaise, requestedAt, origin, contactEmail, logoSrc }) {
  const base = origin || siteOrigin();
  return {
    subject: 'TypingHub payout request update',
    ...renderEmail({
      origin: base,
      logoSrc,
      eyebrow: EYEBROW,
      context: 'Payout request update',
      title: 'Your payout request was not approved',
      blocks: [
        hello(name),
        `Your payout request for ${rupees(amountPaise)} was not approved. Nothing was deducted: the amount stays in your available balance.`,
        { rows: [
          ['Amount', rupees(amountPaise)],
          ['Requested on', formatDate(requestedAt)],
          ['Status', 'Not approved']
        ] },
        'Please check your payout details on the dashboard, then request again or reply to this email to ask why.'
      ],
      button: { label: 'Open my partner dashboard', url: `${base}/affiliate/dashboard` },
      help: helpLine(contactEmail),
      reason: PARTNER_REASON
    })
  };
}

function courseLaunchedMail({ name, courseTitle, origin, logoSrc }) {
  const base = origin || siteOrigin();
  return {
    subject: 'A TypingHub course you requested is available',
    ...renderEmail({
      origin: base,
      logoSrc,
      eyebrow: 'Course launch',
      context: 'A course you asked for is live',
      title: 'Your requested course is available',
      blocks: [
        hello(name),
        ['', { b: courseTitle }, ' is now on TypingHub.']
      ],
      button: { label: 'View typing courses', url: `${base}/typing-course` },
      reason: 'You received this email because you requested this course on TypingHub.'
    })
  };
}

module.exports = {
  applicationReceivedMail,
  applicationRejectedMail,
  linkCodeMail,
  termsAcceptedMail,
  payoutRequestedMail,
  payoutRequestedAdminMail,
  payoutPaidMail,
  payoutRejectedMail,
  courseLaunchedMail
};
