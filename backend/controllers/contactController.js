const fs = require('fs');
const nodemailer = require('nodemailer');

// Create transporter.
// EMAIL_PORT arrives from the environment as a string; nodemailer expects a
// number and silently misbehaves otherwise.
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: Number(process.env.EMAIL_PORT) === 465,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const MAX_NAME = 100;
const MAX_MESSAGE = 5000;

/**
 * Escapes text for interpolation into an HTML email body.
 *
 * Every field below is attacker-supplied and was previously dropped into the
 * email markup raw, so a submission could inject arbitrary HTML — including
 * links and styling — into a TypingHub-branded message delivered to the
 * support inbox and to any address the submitter named.
 */
const escapeHtml = (value) => String(value == null ? '' : value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

/**
 * Strips CR/LF from anything placed in a mail HEADER (subject, addresses).
 * A newline there splits the header block and lets a submitter add their own
 * headers — Bcc being the interesting one.
 */
const headerSafe = (value) => String(value == null ? '' : value).replace(/[\r\n]+/g, ' ').trim();

const isValidEmail = (value) => typeof value === 'string'
  && value.length <= 254
  && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const SUBJECT_LABELS = {
  general: 'General Inquiry',
  support: 'Technical Support',
  feedback: 'Feedback',
  billing: 'Billing Question',
  bug: 'Report a Bug',
  feature: 'Feature Request',
  other: 'Other'
};

const sendContactEmail = async (req, res) => {
  const attachment = req.file;

  // The uploaded file is never mailed and never read again; it exists only to
  // be deleted. Track it so every exit path cleans up.
  const cleanupAttachment = () => {
    if (attachment && attachment.path) {
      fs.promises.unlink(attachment.path).catch(() => {});
    }
  };

  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      cleanupAttachment();
      return res.status(400).json({
        success: false,
        message: 'All required fields must be filled'
      });
    }

    if (!isValidEmail(email)) {
      cleanupAttachment();
      return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
    }

    const safeName = headerSafe(name).slice(0, MAX_NAME);
    const safeMessage = String(message).slice(0, MAX_MESSAGE);
    if (!safeName || !safeMessage.trim()) {
      cleanupAttachment();
      return res.status(400).json({ success: false, message: 'All required fields must be filled' });
    }

    // Only the known subject keys are accepted. Previously an unknown value was
    // echoed straight back into the mail subject and body.
    const subjectLabel = SUBJECT_LABELS[subject];
    if (!subjectLabel) {
      cleanupAttachment();
      return res.status(400).json({ success: false, message: 'Please choose a valid subject' });
    }

    const submitterEmail = headerSafe(email).toLowerCase();

    // Build email content — every interpolated value is escaped.
    const emailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1e3a8a; border-bottom: 2px solid #1e3a8a; padding-bottom: 10px;">New Contact Form Submission</h2>

        <div style="background: #f8fafc; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Name:</strong> ${escapeHtml(safeName)}</p>
          <p><strong>Email:</strong> ${escapeHtml(submitterEmail)}</p>
          <p><strong>Subject:</strong> ${escapeHtml(subjectLabel)}</p>
        </div>

        <div style="background: #ffffff; padding: 15px; border: 1px solid #e2e8f0; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #1e3a8a; margin-top: 0;">Message:</h3>
          <p style="white-space: pre-wrap; line-height: 1.6;">${escapeHtml(safeMessage)}</p>
        </div>

        <p style="color: #64748b; font-size: 12px; margin-top: 30px;">
          This message was sent from the TypingHub Contact Us form.
        </p>
      </div>
    `;

    const supportInbox = process.env.CONTACT_INBOX || 'support@typinghub.in';

    await transporter.sendMail({
      from: process.env.EMAIL_USER || 'noreply@typinghub.in',
      to: supportInbox,
      subject: headerSafe(`[TypingHub Contact] ${subjectLabel} - ${safeName}`).slice(0, 200),
      html: emailContent,
      replyTo: submitterEmail
    });

    // Auto-acknowledgement.
    //
    // This goes to an address chosen by an unauthenticated caller, which makes
    // the endpoint a spam/phishing amplifier: the branded message is now
    // entirely static apart from the escaped name, and the endpoint is rate
    // limited in routes/contactRoutes.js. Set CONTACT_AUTOREPLY=false to turn
    // it off entirely.
    if (String(process.env.CONTACT_AUTOREPLY || 'true').toLowerCase() !== 'false') {
      const autoReplyContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
          <div style="background: linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%); padding: 30px; text-align: center; color: #ffffff;">
            <h1 style="margin: 0; font-size: 24px; font-weight: 700;">TypingHub.in</h1>
            <p style="margin: 5px 0 0 0; font-size: 14px; opacity: 0.9;">India's #1 Typing Practice Portal</p>
          </div>
          <div style="padding: 30px; background: #ffffff;">
            <h2 style="color: #0f172a; margin-top: 0; font-size: 20px;">Dear ${escapeHtml(safeName)},</h2>
            <p style="color: #334155; line-height: 1.6; font-size: 15px;">
              Thank you for reaching out to the TypingHub support team. We have received your query regarding <strong>${escapeHtml(subjectLabel)}</strong>.
            </p>
            <p style="color: #334155; line-height: 1.6; font-size: 15px;">
              Our team is reviewing your message and aims to respond within <strong>12 to 24 hours</strong>.
            </p>
            <p style="color: #475569; font-size: 14px; margin-top: 25px; line-height: 1.5;">
              Best Regards,<br />
              <strong>Team TypingHub</strong><br />
              <span style="font-size: 12px; color: #64748b;">www.typinghub.in</span>
            </p>
          </div>
          <div style="background: #f8fafc; padding: 15px; text-align: center; border-top: 1px solid #e2e8f0;">
            <p style="color: #64748b; font-size: 11px; margin: 0; line-height: 1.4;">
              This is an automated acknowledgment. Please do not reply to this email.
            </p>
          </div>
        </div>
      `;

      try {
        await transporter.sendMail({
          from: process.env.EMAIL_USER || 'noreply@typinghub.in',
          to: submitterEmail,
          subject: 'Thank you for contacting TypingHub!',
          html: autoReplyContent
        });
      } catch (autoReplyError) {
        console.error('Error sending auto-reply email:', autoReplyError.message);
      }
    }

    cleanupAttachment();

    res.status(200).json({
      success: true,
      message: 'Message sent successfully'
    });
  } catch (error) {
    console.error('Error sending contact email:', error);
    cleanupAttachment();
    res.status(500).json({
      success: false,
      message: 'Failed to send message. Please try again later.'
    });
  }
};

module.exports = {
  sendContactEmail,
  // Exported for tests.
  __escapeHtml: escapeHtml,
  __headerSafe: headerSafe
};
