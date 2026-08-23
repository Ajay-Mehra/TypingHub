const crypto = require('crypto');

/**
 * Length-safe, constant-time string comparison.
 *
 * crypto.timingSafeEqual THROWS when the two buffers differ in length, so it
 * cannot be called directly on user input — a mismatched length would turn a
 * failed comparison into an unhandled exception. Hashing both sides to a
 * fixed-width digest first sidesteps that while keeping the comparison
 * constant-time, and it is byte-length safe for multi-byte UTF-8 input.
 */
const timingSafeCompare = (a, b) => {
  if (a == null || b == null) return false;
  const digestA = crypto.createHash('sha256').update(String(a), 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(String(b), 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
};

module.exports = { timingSafeCompare };
