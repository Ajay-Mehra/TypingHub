// Validation for the public "Request a live exam" form. Kept free of Express
// and Mongoose so it can be unit tested offline.

const { isValidDateString } = require('./liveExamSchedule');

const REQUEST_LIMITS = { examName: 120, url: 500, email: 254 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const clean = (value) => (typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '');

const isHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

// Returns { spam: true } for a filled honeypot (the caller answers with a
// normal success so bots learn nothing), otherwise { errors, value }.
const validateLiveExamRequest = (body = {}) => {
  if (clean(body.website)) return { spam: true, errors: [], value: null };

  const errors = [];
  const examName = clean(body.examName);
  if (!examName) errors.push('Please enter the exam name.');
  else if (examName.length > REQUEST_LIMITS.examName) errors.push(`Exam name must be at most ${REQUEST_LIMITS.examName} characters.`);

  const expectedDate = clean(body.expectedDate);
  if (expectedDate && !isValidDateString(expectedDate)) errors.push('Expected typing test date must be a valid date.');

  const notificationUrl = clean(body.notificationUrl);
  if (notificationUrl && (notificationUrl.length > REQUEST_LIMITS.url || !isHttpUrl(notificationUrl))) {
    errors.push('Notification link must be a full http(s) address.');
  }

  const email = clean(body.email).toLowerCase();
  if (email && (email.length > REQUEST_LIMITS.email || !EMAIL_RE.test(email))) {
    errors.push('Please enter a valid email address or leave it empty.');
  }

  return {
    spam: false,
    errors,
    value: { examName, expectedDate, notificationUrl, email }
  };
};

module.exports = { validateLiveExamRequest, REQUEST_LIMITS };
