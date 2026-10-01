const nodemailer = require('nodemailer');

function transporter() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return null;
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: Number(process.env.EMAIL_PORT) === 465,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
}

function headerSafe(value) {
  return String(value || '').replace(/[\r\n]+/g, ' ').trim();
}

async function sendPartnerMail(to, subject, text, html) {
  const mailer = transporter();
  const recipient = headerSafe(to);
  if (!mailer || !recipient) return { sent: false };
  try {
    await mailer.sendMail({
      from: headerSafe(process.env.EMAIL_FROM || process.env.EMAIL_USER),
      to: recipient,
      subject: headerSafe(subject).slice(0, 180),
      text: String(text || '').slice(0, 8000),
      ...(html ? { html: String(html).slice(0, 60000) } : {})
    });
    return { sent: true };
  } catch (err) {
    console.error('course affiliate mail failed:', err.message);
    return { sent: false };
  }
}

module.exports = { sendPartnerMail };
