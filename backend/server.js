const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const multer = require('multer');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');
const compression = require('compression');

// Import configuration
const config = require('./config');

// Import routes
const authRoutes = require('./routes/auth');
const userAuthRoutes = require('./routes/userAuth');
const passageRoutes = require('./routes/passages');
const adminRequestsRoutes = require('./routes/adminRequests');
const deleteRequestRoutes = require('./routes/deleteRequestRoutes');
const userRoutes = require('./routes/userRoutes');
const liveExamsRoutes = require('./routes/liveExams');
const cardRoutes = require('./routes/cardRoutes');
const certificateRoutes = require('./routes/certificates');
const blogRoutes = require('./routes/blogs');
const aiRoutes = require('./routes/ai');
const competitionRoutes = require('./routes/competition');
const paymentRoutes = require('./routes/payment');
const heroSlideRoutes = require('./routes/heroSlideRoutes');
const contactRoutes = require('./routes/contactRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');

// Import middleware and utils
const authMiddleware = require('./middleware/authMiddleware');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandlers');

// Initialize express app
const app = express();

const normalizeOrigin = (value) => (value || '').toString().trim().replace(/\/+$/, '');
const isLocalDevOrigin = (origin) => {
  if (!origin) return false;
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)
    || /^https?:\/\/10\.\d{1,3}\.\d{1,3}\.\d{1,3}(:\d+)?$/i.test(origin)
    || /^https?:\/\/192\.168\.\d{1,3}\.\d{1,3}(:\d+)?$/i.test(origin)
    || /^https?:\/\/172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}(:\d+)?$/i.test(origin);
};

// Security Configurations
const securityConfig = {
  helmet: {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          (req, res) => `'nonce-${res.locals.cspNonce}'`,
          'https://checkout.razorpay.com'
        ],
        styleSrc: [
          "'self'",
          (req, res) => `'nonce-${res.locals.cspNonce}'`,
        ],
        imgSrc: [
          "'self'",
          'data:',
          'blob:',
          'https://*.razorpay.com'
        ],
        connectSrc: [
          "'self'",
          ...config.CORS_ORIGIN,
          'https://api.razorpay.com',
          'https://checkout.razorpay.com'
        ],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: [
          "'self'",
          'https://*.razorpay.com',
          'https://checkout.razorpay.com'
        ],
      },
    },
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
    dnsPrefetchControl: true,
    frameguard: { action: "deny" },
    hidePoweredBy: true,
    hsts: true,
    ieNoOpen: true,
    noSniff: true,
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
    xssFilter: true,
  },
  cors: {
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) return callback(null, true);

      const requestOrigin = normalizeOrigin(origin);
      const allowedOrigins = (config.CORS_ORIGIN || ['http://localhost:3000', 'https://typinghub.in'])
        .map(normalizeOrigin);
      const inAllowList = allowedOrigins.includes(requestOrigin);
      const isDev = config.NODE_ENV !== 'production';

      // In development, allow local/LAN frontend origins to prevent false CORS blocks.
      if (inAllowList || (isDev && isLocalDevOrigin(requestOrigin))) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
    exposedHeaders: ['Content-Range', 'X-Content-Range'],
    maxAge: 600
  },
  rateLimits: {
    auth: {
      windowMs: 15 * 60 * 1000,
      max: 10,
      message: 'Too many login attempts, please try again after 15 minutes'
    },
    api: {
      windowMs: 15 * 60 * 1000,
      max: 600,
      message: 'Too many requests from this IP, please try again after 15 minutes'
    }
  }
};

// Apply security middleware
app.use((req, res, next) => {
  // Per-request nonce for CSP (used by script-src/style-src).
  // If you ever render HTML from this server, inject this into tags as nonce="<value>".
  res.locals.cspNonce = crypto.randomBytes(16).toString('base64');
  next();
});
app.use(helmet(securityConfig.helmet));
app.use(cors(securityConfig.cors));

app.use('/api', rateLimit({
  ...securityConfig.rateLimits.api,
  skip: (req) => {
    // Disable rate limiting in development mode to prevent developer lockouts
    if (config.NODE_ENV !== 'production') return true;
    const ip = req.ip || req.connection?.remoteAddress || '';
    return ip === '127.0.0.1' || ip === '::1' || ip.includes('::ffff:127.0.0.1');
  }
}));

// Redirect www.typinghub.in to typinghub.in
app.use((req, res, next) => {
  const host = req.headers.host;
  if (host === 'www.typinghub.in') {
    return res.redirect(301, `https://typinghub.in${req.url}`);
  }
  next();
});

// Basic middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(xss());
app.use(hpp());
app.use(compression());

// File upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const sanitizedFilename = file.originalname.replace(/[^a-zA-Z0-9]/g, '-');
    cb(null, `${Date.now()}-${sanitizedFilename}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (!file.mimetype.match(/^image\/(jpeg|png|gif)$/)) {
    return cb(new Error('Only image files are allowed!'), false);
  }
  cb(null, true);
};

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1
  },
  fileFilter
});

// Serve static files (public uploads only).
// IMPORTANT: never store sensitive documents (e.g., Aadhar) in this folder.
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/admin/auth', authRoutes);
app.use('/api/auth', userAuthRoutes);
app.use('/api/passages', passageRoutes);
app.use('/api/admin/requests', adminRequestsRoutes);
app.use('/api/delete-requests', deleteRequestRoutes);
app.use('/api/users', userRoutes);
app.use('/api/live-exams', liveExamsRoutes);
app.use('/api/products', cardRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/competition', competitionRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/hero-slides', heroSlideRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Error handling middleware
app.use(notFoundHandler);
app.use(errorHandler);

// Database connection with retry mechanism
const connectDB = async (retries = 5, delay = 5000) => {
  for (let i = 0; i < retries; i++) {
    try {
      await mongoose.connect(config.DB_URL);
      console.log('Connected to MongoDB Atlas');
      return;
    } catch (error) {
      console.error(`MongoDB connection attempt ${i + 1} failed:`, error.message);
      if (i < retries - 1) {
        console.log(`Retrying in ${delay / 1000} seconds...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  throw new Error('Failed to connect to MongoDB after multiple attempts');
};

let server;

// Start server with error handling
const startServer = async () => {
  try {
    await connectDB();
    
    const PORT = Number(config.PORT || 5000);
    server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${config.NODE_ENV}`);
    });

    server.on('error', (err) => {
      if (err && err.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use.`);
        console.error('Fix: stop the process using this port, then re-run `node server.js`.');
        console.error('PowerShell: Get-NetTCPConnection -LocalPort 9501 -State Listen | Select OwningProcess');
        console.error('PowerShell: Stop-Process -Id <PID> -Force');
        process.exit(1);
      }

      console.error('Server listen error:', err);
      process.exit(1);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown handler
const gracefulShutdown = (signal) => {
  console.log(`Received ${signal}. Starting graceful shutdown...`);
  if (server) {
    server.close(() => {
      console.log('HTTP server closed.');
      mongoose.connection.close().then(() => {
        console.log('MongoDB connection closed.');
        process.exit(0);
      }).catch((err) => {
        console.error('Error closing MongoDB connection:', err.message);
        process.exit(1);
      });
    });
  } else {
    process.exit(0);
  }

  // Force shutdown after 10 seconds
  setTimeout(() => {
    console.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle unhandled promise rejections gracefully without shutting down server
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err);
});

// Handle uncaught exceptions gracefully without shutting down server
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

// Start the server
startServer();