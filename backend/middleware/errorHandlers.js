const SENSITIVE_KEYS = new Set([
  'password',
  'pass',
  'otp',
  'token',
  'accessToken',
  'refreshToken',
  'authorization',
  'aadharNumber',
  'aadhar',
  'secret',
  'signature',
  'razorpay_signature',
]);

const redactValue = (value) => {
  if (value === undefined || value === null) return value;
  if (typeof value === 'string' && value.length <= 2) return '***';
  return '[REDACTED]';
};

const redactObjectDeep = (input, depth = 0) => {
  if (depth > 4) return '[TRUNCATED]';
  if (Array.isArray(input)) return input.slice(0, 50).map((v) => redactObjectDeep(v, depth + 1));
  if (input && typeof input === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(input)) {
      const key = String(k);
      if (SENSITIVE_KEYS.has(key) || /token|pass|otp|secret/i.test(key)) {
        out[key] = redactValue(v);
      } else {
        out[key] = redactObjectDeep(v, depth + 1);
      }
    }
    return out;
  }
  return input;
};

const errorHandler = (err, req, res, next) => {
  // If the response has already started streaming there is nothing useful we
  // can add — handing off to Express aborts the connection instead of throwing
  // ERR_HTTP_HEADERS_SENT on top of the original error.
  if (res.headersSent) {
    return next(err);
  }

  // Log in EVERY environment. This was previously gated on
  // NODE_ENV === 'development', which meant production failures vanished
  // silently and outages were invisible in the PM2 logs. Request bodies are
  // redacted before they are written out.
  const logPayload = {
    message: err.message,
    name: err.name,
    code: err.code,
    type: err.type,
    // The status the error itself declared. The branches below may map it to a
    // more specific 4xx, so don't claim 500 here when nothing said 500.
    declaredStatus: err.status || err.statusCode || null,
    path: req.path,
    method: req.method,
    ip: req.ip,
    body: redactObjectDeep(req.body),
    query: redactObjectDeep(req.query),
    params: redactObjectDeep(req.params)
  };
  if (process.env.NODE_ENV !== 'production') {
    logPayload.stack = err.stack;
  }
  console.error('[error]', JSON.stringify(logPayload));
  if (process.env.NODE_ENV === 'production' && (err.status || err.statusCode || 500) >= 500) {
    // Keep the stack for genuine server faults, on its own line so log
    // scrapers can pick it up without parsing the JSON above.
    console.error('[error-stack]', err.stack);
  }

  // Handle specific types of errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      status: 'error',
      message: 'Validation Error',
      errors: Object.values(err.errors).map(error => error.message)
    });
  }

  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid ID format'
    });
  }

  if (err.code === 11000) {
    // keyPattern/keyValue are not guaranteed to be present (older drivers, and
    // errors surfaced through bulk writes omit them). Reading [0] off an
    // undefined object here used to throw *inside* the error handler, which
    // Express turns into a hung request with no response at all.
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0];
    const label = field ? field.charAt(0).toUpperCase() + field.slice(1) : 'This value';
    return res.status(409).json({
      status: 'error',
      message: `${label} already exists. Please use a different one.`,
      field: field || null
    });
  }

  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      status: 'error',
      message: 'Invalid token. Please log in again.'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      status: 'error',
      message: 'Your token has expired. Please log in again.'
    });
  }

  if (err.name === 'MongoServerError') {
    if (err.code === 8000) {
      return res.status(503).json({
        status: 'error',
        message: 'Database connection error. Please try again later.'
      });
    }
    return res.status(500).json({
      status: 'error',
      message: 'Database error. Please try again later.'
    });
  }

  if (err.name === 'MongooseServerSelectionError') {
    return res.status(503).json({
      status: 'error',
      message: 'Unable to connect to database. Please try again later.'
    });
  }

  // Multer rejects oversized or wrong-typed uploads with a MulterError. Without
  // this branch every rejected upload surfaced as an opaque 500.
  if (err.name === 'MulterError') {
    const multerMessages = {
      LIMIT_FILE_SIZE: 'File is too large. Maximum allowed size is 5MB.',
      LIMIT_FILE_COUNT: 'Too many files uploaded.',
      LIMIT_UNEXPECTED_FILE: 'Unexpected file field in upload.'
    };
    return res.status(400).json({
      status: 'error',
      message: multerMessages[err.code] || 'File upload rejected.'
    });
  }

  // body-parser rejects bodies over the configured limit.
  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      status: 'error',
      message: 'Request body is too large.'
    });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      status: 'error',
      message: 'Malformed JSON in request body.'
    });
  }

  // Default error response. http-errors and express use `status`; several
  // libraries use `statusCode` instead, and ignoring it turned intentional 4xx
  // responses into 500s.
  const rawStatus = Number(err.status || err.statusCode || 500);
  const statusCode = Number.isInteger(rawStatus) && rawStatus >= 400 && rawStatus <= 599
    ? rawStatus
    : 500;
  res.status(statusCode).json({
    status: 'error',
    message: statusCode === 500 ? 'Internal server error' : err.message,
    ...(process.env.NODE_ENV === 'development' && { 
      stack: err.stack,
      path: req.path,
      method: req.method
    })
  });
};

const notFoundHandler = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.status = 404;
  next(error);
};

module.exports = {
  errorHandler,
  notFoundHandler,
  // Exported for lightweight verification/testing
  __redactObjectDeep: redactObjectDeep
}; 