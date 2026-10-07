/**
 * Shared SMTP transport for automated TypingHub emails.
 *
 * Uses the same environment variables as the contact form and partner mails:
 * EMAIL_HOST (default smtp.gmail.com), EMAIL_PORT (default 587; 465 = TLS),
 * EMAIL_USER, EMAIL_PASS, and EMAIL_FROM for the visible sender address.
 * When EMAIL_USER or EMAIL_PASS is missing, nothing is sent.
 *
 * deliver() never throws: a mail failure must not break a signup, purchase or
 * webhook. It resolves { sent: true } or { sent: false, reason }.
 */
const nodemailer = require('nodemailer');

let cachedTransport = null;
let testTransport = null;

function headerSafe(value) {
  return String(value || '').replace(/[\r\n]+/g, ' ').trim();
}

function isConfigured(env = process.env) {
  if (testTransport) return true;
  return Boolean(env.EMAIL_USER && env.EMAIL_PASS && env.EMAIL_USER !== 'your-email@gmail.com');
}

function transport() {
  if (testTransport) return testTransport;
  if (!isConfigured()) return null;
  if (!cachedTransport) {
    cachedTransport = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: Number(process.env.EMAIL_PORT) === 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }
  return cachedTransport;
}

/** 'TypingHub <a@b.in>' -> 'a@b.in'; a bare address passes through. */
function addressOnly(value) {
  const raw = headerSafe(value);
  const match = raw.match(/<([^<>\s]+@[^<>\s]+)>/);
  return (match ? match[1] : raw).replace(/[<>"]/g, '').trim();
}

// Automated mail goes out as support@typinghub.in, the address the team reads
// and answers in Gmail (a 'Send mail as' alias of the SMTP login). EMAIL_FROM
// may pick another typinghub.in address; a personal Gmail address or a
// 'Name <address>' value can no longer end up in the From line, which is how
// mail arrived as 'TypingHub Support> <typinghub.in@gmail.com>'.
function senderAddress(env = process.env) {
  const configured = addressOnly(env.EMAIL_FROM);
  if (/^[^@\s]+@typinghub\.in$/i.test(configured)) return configured;
  const inbox = addressOnly(env.CONTACT_INBOX);
  return /^[^@\s]+@typinghub\.in$/i.test(inbox) ? inbox : 'support@typinghub.in';
}

async function deliver({ to, subject, text, html, replyTo, fromName = 'TypingHub' }) {
  const mailer = transport();
  const recipient = headerSafe(to);
  if (!mailer) return { sent: false, reason: 'not_configured' };
  if (!recipient) return { sent: false, reason: 'no_recipient' };
  const address = senderAddress();
  try {
    await mailer.sendMail({
      from: fromName ? `"${headerSafe(fromName).replace(/"/g, '')}" <${address}>` : address,
      to: recipient,
      // Replies reach the support inbox unless a mail sets its own Reply-To.
      replyTo: headerSafe(replyTo) || address,
      subject: headerSafe(subject).slice(0, 180),
      text: String(text || '').slice(0, 8000),
      ...(html ? { html: String(html).slice(0, 60000) } : {})
    });
    return { sent: true };
  } catch (err) {
    console.error('[mailer] send failed:', err && err.message);
    return { sent: false, reason: 'send_failed', error: String((err && err.message) || 'send failed').slice(0, 300) };
  }
}

/** Tests only: route every message to an in-process fake ({ sendMail }). */
function __setTransportForTests(fake) {
  testTransport = fake || null;
}

module.exports = { deliver, isConfigured, headerSafe, addressOnly, senderAddress, __setTransportForTests };
