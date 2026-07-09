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
  // Log error in development
  if (process.env.NODE_ENV === 'development') {
    console.error('Error:', {
      message: err.message,
      stack: err.stack,
      status: err.status || 500,
      path: req.path,
      method: req.method,
      body: redactObjectDeep(req.body),
      query: req.query,
      params: req.params
    });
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
    const field = Object.keys(err.keyPattern)[0];
    return res.status(400).json({
      status: 'error',
      message: `${field.charAt(0).toUpperCase() + field.slice(1)} already exists. Please use a different one.`,
      field: field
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

  // Default error response
  const statusCode = err.status || 500;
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