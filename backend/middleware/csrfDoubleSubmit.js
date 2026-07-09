const safeEqual = (a, b) => {
  if (!a || !b) return false;
  const sa = String(a);
  const sb = String(b);
  if (sa.length !== sb.length) return false;
  // Constant-time-ish compare
  let out = 0;
  for (let i = 0; i < sa.length; i++) out |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  return out === 0;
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

