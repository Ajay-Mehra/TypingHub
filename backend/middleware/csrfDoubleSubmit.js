const crypto = require('crypto');

const safeEqual = (a, b) => {
  if (!a || !b) return false;
  // crypto.timingSafeEqual rather than a hand-rolled loop: it is constant-time
  // for real, and Buffer comparison avoids surrogate-pair oddities in
  // charCodeAt.
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

/**
 * Double-submit CSRF protection for cookie-auth endpoints.
 * Requires:
 * - csrfToken cookie (not httpOnly)
 * - X-CSRF-Token header (same value)
 */
const csrfDoubleSubmit = (options = {}) => {
  const {
    cookieName = 'csrfToken',
    headerName = 'x-csrf-token',
  } = options;

  return (req, res, next) => {
    const cookieToken = req.cookies?.[cookieName];
    const headerToken = req.get(headerName);

    if (!safeEqual(cookieToken, headerToken)) {
      return res.status(403).json({
        success: false,
        message: 'CSRF token missing or invalid',
      });
    }

    next();
  };
};

module.exports = { csrfDoubleSubmit };

