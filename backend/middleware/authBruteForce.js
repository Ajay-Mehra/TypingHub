const rateLimit = require('express-rate-limit');

/**
 * In-memory brute-force guard.
 * Note: For multi-instance deployments, replace Maps with Redis.
 */
const store = new Map();

// Hard cap on tracked keys. The key is derived from the client IP plus the
// submitted email/mobile, both attacker-controlled, so without a bound a single
// host could grow this Map until the process ran out of memory.
const MAX_TRACKED_KEYS = Number(process.env.BRUTEFORCE_MAX_KEYS || 20000);

const now = () => Date.now();
let lastCleanupAt = 0;

/**
 * Drops expired, unlocked entries; if still over the cap, evicts the
 * oldest-inserted entries that are not currently locked out. Active lockouts
 * are preserved so flooding cannot be used to clear one.
 */
const pruneStore = (t, windowMs) => {
  for (const [k, v] of store.entries()) {
    const isExpiredWindow = !v?.firstFailureAt || (t - v.firstFailureAt) > windowMs;
    const isUnlocked = !v?.lockUntil || v.lockUntil <= t;
    if (isExpiredWindow && isUnlocked) store.delete(k);
  }

  if (store.size <= MAX_TRACKED_KEYS) return;

  for (const [k, v] of store.entries()) {
    if (store.size <= MAX_TRACKED_KEYS) break;
    const isLocked = v?.lockUntil && v.lockUntil > t;
    if (!isLocked) store.delete(k);
  }
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const normalizeIdentifier = (value) => {
  if (value === undefined || value === null) return '';
  return String(value).trim().toLowerCase();
};

const getIp = (req) => {
  // Express's req.ip already respects trust proxy when configured.
  return normalizeIdentifier(req.ip || req.connection?.remoteAddress || '');
};

const keyFrom = ({ req, identifier }) => {
  const ip = getIp(req);
  const id = normalizeIdentifier(identifier);
  // If identifier missing, still protect by IP.
  return id ? `${ip}|${id}` : `${ip}|_`;
};

const defaultShouldCountFailure = (res) => {
  // Focus on authentication failures; avoid punishing validation errors too aggressively.
  return res.statusCode === 401 || res.statusCode === 403;
};

function createBruteForceProtection(options) {
  const {
    name,
    windowMs = 15 * 60 * 1000,
    maxFailures = 5,
    lockMs = 15 * 60 * 1000,
    identifierFromReq,
    shouldCountFailure = defaultShouldCountFailure,
    maxDelayMs = 8000,
  } = options || {};

  if (!name) throw new Error('createBruteForceProtection: name is required');
  if (typeof identifierFromReq !== 'function') {
    throw new Error('createBruteForceProtection: identifierFromReq(req) is required');
  }

  const limiter = rateLimit({
    windowMs,
    max: Math.max(maxFailures, 1),
    standardHeaders: true,
    legacyHeaders: false,
    message: 'Too many attempts, please try again later.',
    keyGenerator: (req) => keyFrom({ req, identifier: identifierFromReq(req) }),
  });

  const shield = async (req, res, next) => {
    const t = now();
    // Prune on a timer, and also immediately whenever the cap is exceeded —
    // otherwise a burst inside a single window could blow past it unchecked.
    if (t - lastCleanupAt > windowMs || store.size > MAX_TRACKED_KEYS) {
      pruneStore(t, windowMs);
      lastCleanupAt = t;
    }

    const identifier = identifierFromReq(req);
    const key = keyFrom({ req, identifier });

    const entry = store.get(key);

    if (entry?.lockUntil && entry.lockUntil > t) {
      const retryAfterSeconds = Math.ceil((entry.lockUntil - t) / 1000);
      res.set('Retry-After', String(retryAfterSeconds));
      console.warn('[auth-bruteforce] locked', {
        name,
        path: req.originalUrl,
        ip: getIp(req),
        identifier: normalizeIdentifier(identifier),
        retryAfterSeconds,
      });
      return res.status(429).json({
        success: false,
        message: 'Too many failed attempts. Please try again later.',
        retryAfterSeconds,
      });
    }

    // Progressive delay based on recent failures (only if we've seen failures already).
    if (entry?.failures >= 3 && entry.firstFailureAt && (t - entry.firstFailureAt) < windowMs) {
      const exponent = Math.min(entry.failures - 3, 4); // cap growth
      const delayMs = Math.min(500 * (2 ** exponent), maxDelayMs);
      await sleep(delayMs);
    }

    res.on('finish', () => {
      if (!shouldCountFailure(res)) return;

      const time = now();
      const existing = store.get(key);
      const withinWindow = existing?.firstFailureAt && (time - existing.firstFailureAt) < windowMs;

      const failures = withinWindow ? (existing.failures || 0) + 1 : 1;
      const firstFailureAt = withinWindow ? existing.firstFailureAt : time;

      const lockUntil = failures >= maxFailures ? (time + lockMs) : (existing?.lockUntil || 0);

      store.set(key, { failures, firstFailureAt, lockUntil });

      console.warn('[auth-bruteforce] failure', {
        name,
        path: req.originalUrl,
        ip: getIp(req),
        identifier: normalizeIdentifier(identifier),
        failures,
        locked: lockUntil > time,
      });
    });

    next();
  };

  return { limiter, shield };
}

const identifierFromBodyEmailOrMobile = (req) => {
  const b = req.body || {};
  return b.email || b.mobile || b.phone || '';
};

const identifierFromBodyEmail = (req) => (req.body || {}).email || '';

module.exports = {
  createBruteForceProtection,
  identifierFromBodyEmailOrMobile,
  identifierFromBodyEmail,
};

