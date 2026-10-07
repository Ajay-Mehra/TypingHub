/**
 * Account-security emails: admin reset link, student reset code and the
 * "password changed" notice. Pure templates rendered with the shared site
 * layout (utils/emailLayout.js); utils/authUtils.js sends them through the
 * shared transport (utils/mailer.js).
 */
const { renderEmail } = require('./emailLayout');

const IST = 'Asia/Kolkata';

/** "7 Oct 2026, 9:10 pm IST" */
function formatWhen(date) {
  const d = date ? new Date(date) : new Date();
  if (Number.isNaN(d.getTime())) return '';
  const day = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: IST });
  const time = d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: IST });
  return `${day}, ${time} IST`;
}

/** "o***@example.com" — enough to recognise the account, not to harvest it. */
function maskEmail(email) {
  const value = String(email || '');
  const at = value.indexOf('@');
  if (at < 1) return '';
  return `${value[0]}***${value.slice(at)}`.slice(0, 120);
}

function greeting(name) {
  const first = String(name || '').trim().split(/\s+/)[0];
  return first ? `Hello ${first.slice(0, 40)},` : 'Hello,';
}

function resetLinkMail({ resetUrl, origin, logoSrc, name, email, requestedAt, expiresMinutes = 60 }) {
  const requested = requestedAt ? new Date(requestedAt) : new Date();
  const validUntil = new Date(requested.getTime() + expiresMinutes * 60 * 1000);
  return {
    subject: 'Reset your TypingHub admin password',
    ...renderEmail({
      origin,
      logoSrc,
      eyebrow: 'Account security',
      context: 'Admin panel',
      preheader: `Use this link within ${expiresMinutes} minutes to set a new password.`,
      title: 'Reset your admin password',
      blocks: [
        greeting(name),
        'We received a request to reset the password for your TypingHub admin account. Choose a new password with the button below.',
        {
          rows: [
            ['Account', maskEmail(email) || 'Admin panel'],
            ['Requested', formatWhen(requested)],
            ['Link valid until', formatWhen(validUntil)]
          ]
        }
      ],
      button: { label: 'Set a new password', url: resetUrl },
      after: [
        { small: ['The link works once. If the button does not open, copy this address into your browser: ', { a: resetUrl, href: resetUrl }] },
        { note: 'Did not ask for this? Ignore this email and your password stays the same. If you keep getting these emails, tell the Super Admin.', tone: 'neutral' }
      ],
      reason: 'You received this email because a password reset was requested for a TypingHub admin account at this address.'
    })
  };
}

function otpMail({ otp, origin, logoSrc, name, expiresMinutes = 10 }) {
  return {
    subject: 'Your TypingHub password reset code',
    ...renderEmail({
      origin,
      logoSrc,
      eyebrow: 'Account security',
      context: 'Password reset',
      preheader: `Your code expires in ${expiresMinutes} minutes.`,
      title: 'Your password reset code',
      blocks: [
        greeting(name),
        'Use this code in the TypingHub sign-in window to set a new password.',
        { code: otp, label: 'Reset code', sub: `Expires in ${expiresMinutes} minutes` },
        { note: 'TypingHub will never ask for this code on a call, WhatsApp or Telegram. Do not share it with anyone.', tone: 'amber' },
        { small: 'Did not ask for this? You can ignore this email; your password stays the same.' }
      ],
      reason: 'You received this email because a password reset was requested for a TypingHub account at this address.'
    })
  };
}

/**
 * Sent after every successful password change.
 * audience: 'admin' | 'student'
 * by: 'self' (reset link / code / settings) | 'super_admin' (operator reset)
 */
function passwordChangedMail({ origin, logoSrc, name, email, changedAt, audience = 'student', by = 'self' }) {
  const site = String(origin || 'https://typinghub.in').replace(/\/+$/, '');
  const admin = audience === 'admin';
  const bySuperAdmin = admin && by === 'super_admin';
  const signInUrl = admin ? `${site}/admin-secret-9382xj` : site;
  return {
    subject: admin ? 'Your TypingHub admin password was changed' : 'Your TypingHub password was changed',
    ...renderEmail({
      origin: site,
      logoSrc,
      eyebrow: 'Account security',
      context: admin ? 'Admin panel' : 'Your account',
      preheader: 'If you made this change, no action is needed.',
      title: 'Your password was changed',
      blocks: [
        greeting(name),
        bySuperAdmin
          ? 'The Super Admin set a new password for your TypingHub admin account. Ask them for it; it is never sent by email.'
          : `The password for your TypingHub ${admin ? 'admin ' : ''}account was just changed.`,
        {
          rows: [
            ['Account', maskEmail(email)],
            ['Changed', formatWhen(changedAt)],
            ['Other devices', 'Signed out']
          ]
        }
      ],
      button: { label: admin ? 'Go to admin sign-in' : 'Sign in to TypingHub', url: signInUrl },
      after: [
        {
          note: bySuperAdmin
            ? 'Not expecting this? Contact the Super Admin before signing in.'
            : 'Not you? Reset your password straight away from the sign-in window, then reply to this email so we can secure your account.',
          tone: 'amber'
        }
      ],
      reason: 'You received this email because the password for a TypingHub account at this address was changed.'
    })
  };
}

module.exports = { resetLinkMail, otpMail, passwordChangedMail, formatWhen, maskEmail };
