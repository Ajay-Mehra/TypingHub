/**
 * Password reset emails (admin reset link, user OTP). Pure templates rendered
 * with the shared site layout in utils/emailLayout.js; utils/authUtils.js
 * sends them through the shared transport in utils/mailer.js.
 */
const { renderEmail } = require('./emailLayout');

function resetLinkMail({ resetUrl, origin, logoSrc }) {
  return {
    subject: 'Password Reset Request',
    ...renderEmail({
      origin,
      logoSrc,
      eyebrow: 'Account security',
      context: 'Password reset requested',
      title: 'Reset your password',
      blocks: [
        'You requested to reset your password. Use the button below to choose a new one.',
        { chips: [{ text: 'Link expires in 1 hour', tone: 'amber' }] }
      ],
      button: { label: 'Reset password', url: resetUrl },
      after: [
        { small: ['If the button does not work, open this link: ', { a: resetUrl, href: resetUrl }] },
        { note: 'If you didn\'t request this, please ignore this email. Your password will not change.', tone: 'neutral' }
      ],
      reason: 'You received this email because a password reset was requested for this address.'
    })
  };
}

function otpMail({ otp, origin, logoSrc }) {
  return {
    subject: 'Your OTP for Password Reset — TypingHub',
    ...renderEmail({
      origin,
      logoSrc,
      eyebrow: 'Account security',
      context: 'Password reset OTP',
      preheader: 'Your one-time code expires in 10 minutes.',
      title: 'Your password reset OTP',
      blocks: [
        'Your OTP code to set/reset your password is:',
        { code: otp, label: 'One-time password', sub: 'This OTP will expire in 10 minutes.' },
        { note: 'If you didn\'t request this, please ignore this email. Never share this code with anyone.', tone: 'neutral' }
      ],
      reason: 'You received this email because a password reset was requested for this address.'
    })
  };
}

module.exports = { resetLinkMail, otpMail };
