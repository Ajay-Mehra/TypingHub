const fs = require('fs');
const mailer = require('../utils/mailer');
const { renderEmail, safeName: greetingName } = require('../utils/emailLayout');

// Both contact-form emails go through the shared SMTP transport in
// utils/mailer.js (EMAIL_HOST / EMAIL_PORT / EMAIL_USER / EMAIL_PASS /
// EMAIL_FROM) and the shared branded layout in utils/emailLayout.js, which
// escapes every value.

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

/** Support-inbox notification. Pure; every value is escaped by the layout. */
function supportNotificationMail({ name, email, subjectLabel, message, origin, logoSrc }) {
  return {
    subject: headerSafe(`[TypingHub Contact] ${subjectLabel} - ${name}`).slice(0, 200),
    ...renderEmail({
      origin,
      logoSrc,
      eyebrow: 'Admin notice',
      context: 'New Contact Us form submission',
      title: 'New contact form submission',
      blocks: [
        { rows: [['Name', name], ['Email', email], ['Subject', subjectLabel]] },
        { message, label: 'Message' },
        { small: 'Reply to this email to answer the sender directly.' }
      ],
      help: false,
      signoff: 'TypingHub Contact Us form',
      reason: 'Internal notice for the TypingHub support inbox.'
    })
  };
}

/**
 * Acknowledgement to the submitter. Static apart from the subject label (a
 * fixed list) and a greeting name reduced to letters, so it cannot carry a
 * link or markup chosen by the caller.
 */
function autoReplyMail({ name, subjectLabel, origin, logoSrc }) {
  const who = greetingName(name);
  return {
    subject: 'Thank you for contacting TypingHub!',
    ...renderEmail({
      origin,
      logoSrc,
      eyebrow: 'Support',
      context: 'We received your message',
      title: who ? `Dear ${who},` : 'Thank you for contacting us',
      blocks: [
        ['Thank you for reaching out to the TypingHub support team. We have received your query regarding ', { b: subjectLabel }, '.'],
        ['Our team is reviewing your message and aims to respond within ', { b: '12 to 24 hours' }, '.'],
        { chips: [{ text: 'Message received', tone: 'green' }, { text: subjectLabel, tone: 'blue' }] }
      ],
      help: ['Need to add something? Reply to this email.'],
      reason: 'You received this automated acknowledgement because this address was entered on the TypingHub Contact Us form.'
    })
  };
}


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

    const supportInbox = process.env.CONTACT_INBOX || 'support@typinghub.in';
    const notice = supportNotificationMail({ name: safeName, email: submitterEmail, subjectLabel, message: safeMessage });

    // A failed delivery to the support inbox is still an error for the
    // submitter (the previous transport threw here), so they can retry.
    const delivered = await mailer.deliver({
      to: supportInbox,
      subject: notice.subject,
      text: notice.text,
      html: notice.html,
      replyTo: submitterEmail,
      fromName: 'TypingHub Contact Form'
    });
    if (!delivered.sent) {
      throw new Error(`Contact email not delivered: ${delivered.error || delivered.reason}`);
    }

    // Auto-acknowledgement.
    //
    // This goes to an address chosen by an unauthenticated caller, which makes
    // the endpoint a spam/phishing amplifier: the branded message is entirely
    // static apart from a greeting name reduced to letters (no links, no
    // markup), and the endpoint is rate limited in routes/contactRoutes.js.
    // Set CONTACT_AUTOREPLY=false to turn it off entirely.
    if (String(process.env.CONTACT_AUTOREPLY || 'true').toLowerCase() !== 'false') {
      const reply = autoReplyMail({ name: safeName, subjectLabel });
      const replied = await mailer.deliver({
        to: submitterEmail,
        subject: reply.subject,
        text: reply.text,
        html: reply.html,
        replyTo: supportInbox
      });
      if (!replied.sent && replied.reason === 'send_failed') {
        console.error('Error sending auto-reply email:', replied.error);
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
  // Exported for tests and email previews.
  __templates: { supportNotificationMail, autoReplyMail },
  __escapeHtml: escapeHtml,
  __headerSafe: headerSafe
};
