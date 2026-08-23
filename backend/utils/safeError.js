/**
 * Turns an internal error into something safe to hand back to a client.
 *
 * Raw `err.message` from Mongoose/the Mongo driver leaks schema names, index
 * names, collection names, connection strings and absolute file paths. That is
 * useful in development and is reconnaissance material in production, so the
 * detail is only exposed off-production.
 *
 * The full error should still be console.error'd at the call site — the global
 * handler in middleware/errorHandlers.js logs it in every environment.
 */
const publicError = (err, fallback = 'Something went wrong. Please try again.') => {
  if (process.env.NODE_ENV === 'production') return fallback;
  if (!err) return fallback;
  return err.message || fallback;
};

module.exports = { publicError };
