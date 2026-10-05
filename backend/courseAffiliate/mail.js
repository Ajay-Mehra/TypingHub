const mailer = require('../utils/mailer');

// Partner-programme mail goes through the shared SMTP transport in
// utils/mailer.js (EMAIL_HOST / EMAIL_PORT / EMAIL_USER / EMAIL_PASS /
// EMAIL_FROM). Resolves { sent }; never throws.
async function sendPartnerMail(to, subject, text, html) {
  const result = await mailer.deliver({ to, subject, text, html, fromName: 'TypingHub Partners' });
  return { sent: Boolean(result.sent) };
}

module.exports = { sendPartnerMail };
