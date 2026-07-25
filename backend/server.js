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
const courseRoutes = require('./routes/courseRoutes');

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
app.use('/api/courses', courseRoutes);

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

// Course database autoseeding helper
const seedCourses = async () => {
  try {
    const Course = require('./models/Course');
    const count = await Course.countDocuments();
    if (count === 0) {
      console.log('No courses found in database, seeding default courses...');
      const defaultCourses = [
        {
          courseId: 'complete-typing-course',
          title: 'Complete Typing Course',
          description: 'Master typing from basics to advanced. 30 levels course with certificate.',
          originalPrice: 599,
          discountedPrice: 199,
          validityMonths: 12,
          category: 'Complete',
          color: '#1976d2',
          featured: true,
          features: [
            'Unlock the Complete 30-Level Touch Typing Program',
            '12 Months Full Unlimited Course Access',
            'Tactile Finger Positions & Side-by-side Illustrated Guides',
            'Instant Downloadable Verified QR Certificate',
            'Sound Click Feedback Options & Progress Indicators'
          ]
        },
        {
          courseId: 'all-courses-access',
          title: 'All Courses Access Pass',
          description: 'Complete premium access to all Mock exam courses and the 30-level program.',
          originalPrice: 899,
          discountedPrice: 299,
          validityMonths: 12,
          category: 'Complete',
          color: '#8e24aa',
          featured: true,
          features: [
            'Access to ALL 20+ Govt Exam Mock Test Formats (SSC, Railway, Court, Police)',
            'Unlock the complete 30-Level Typing Course',
            'Advanced Speed & Error Diagnostic Dashboard Reports',
            'Instant Downloadable Verified QR Certificate Included',
            '1 Year Full Unlimited Access & Mentorship Support'
          ]
        },
        {
          courseId: 'ssc-cgl',
          title: 'SSC-CGL Mocks',
          description: 'Real exam interface with 2000 key depressions in 15 minutes practice.',
          originalPrice: 249,
          discountedPrice: 79,
          validityMonths: 6,
          category: 'SSC',
          color: '#2e7d32',
          featured: true,
          features: [
            'Accurate 15-Minute Exam Ticking Timer',
            'Exact 2000 Key Depression Target Evaluation',
            'Real-Time Backspace Limit Configurations',
            'Full Error/Half Error Grading Calculations',
            '100+ Exam Layout Specific Paragraphs',
            'Instant Grading scorecards matching SSC standards',
            'Interactive Diagnostic Speed Metrics'
          ]
        },
        {
          courseId: 'ssc-chsl',
          title: 'SSC-CHSL Mocks',
          description: 'LDC/DEO posts — 1750 key depressions in 10 minutes practice.',
          originalPrice: 249,
          discountedPrice: 79,
          validityMonths: 6,
          category: 'SSC',
          color: '#2e7d32',
          featured: false,
          features: [
            'Accurate 10-Minute Exam Ticking Timer',
            'Exact 1750 Key Depression Target Evaluation',
            'Real-Time Backspace Limit Configurations',
            'Full Error/Half Error Grading Calculations',
            '100+ Exam Layout Paragraphs',
            'Instant Grading scorecards matching SSC standards',
            'Interactive Diagnostic Speed Metrics'
          ]
        },
        {
          courseId: 'rrb-ntpc',
          title: 'RRB-NTPC Mocks',
          description: 'Hindi & English focus with 1500 key depressions in 10 minutes.',
          originalPrice: 249,
          discountedPrice: 79,
          validityMonths: 6,
          category: 'Railway',
          color: '#e65100',
          featured: true,
          features: [
            'Railway Specific Timed Mocks',
            'Hindi Remington GAIL / Inscript Option',
            '1500 Key Depression 10-Minute Constraints',
            'Auto Backspace Disable Simulator Toggle',
            'Official RRB speed calculation metrics',
            'Scorecard summary with net speed & accuracy',
            'Live analytics detailing key error ratios'
          ]
        },
        {
          courseId: 'supreme-court',
          title: 'Supreme Court Mocks',
          description: 'High accuracy focused tests for judicial exam preparation.',
          originalPrice: 249,
          discountedPrice: 79,
          validityMonths: 6,
          category: 'Court',
          color: '#8e24aa',
          featured: true,
          features: [
            'High Accuracy Grading Standards Mock',
            'Legal terminology dense paragraph mock database',
            'No Backspace Practice Mode Available',
            'Supreme Court JCA Pattern Specific Mocks',
            'Detailed passage results analysis engine',
            'Aspirant leaderboard rankings',
            'Printable layout grading scorecard summaries'
          ]
        },
        {
          courseId: 'up-police',
          title: 'UP Police Mocks',
          description: 'Practice for UP Police typing test with real exam patterns.',
          originalPrice: 249,
          discountedPrice: 79,
          validityMonths: 6,
          category: 'Police',
          color: '#c62828',
          featured: true,
          features: [
            'UP Police Specific Timed Mocks',
            'Remington GAIL Hindi & English layouts support',
            'Error calculation metrics matching official UP Police rules',
            '100+ Police Exam Specific Mock Passages',
            'Auto-save and track previous practice scorecards',
            'Finger positioning analytics',
            'Instant results grading report cards'
          ]
        },
        {
          courseId: 'banking-exam',
          title: 'Banking Exam Mocks',
          description: 'IBPS, SBI, RBI typing tests with real exam patterns.',
          originalPrice: 249,
          discountedPrice: 79,
          validityMonths: 6,
          category: 'Banking',
          color: '#1565c0',
          featured: false,
          features: [
            'IBPS & SBI Exam Replica Dashboard',
            'High-speed banking-related paragraphs',
            'Live errors & diagnostic logs',
            'Timer based multiplier practice tests',
            'Detailed scorecards with error percentages',
            "Mock tests verified by banking mentors"
          ]
        },
        {
          courseId: 'junior-assistant',
          title: 'Junior Assistant Mocks',
          description: 'Practice for Junior Assistant typing with accurate exam conditions.',
          originalPrice: 249,
          discountedPrice: 79,
          validityMonths: 6,
          category: 'Govt',
          color: '#2e7d32',
          featured: false,
          features: [
            'State level Junior Assistant replica mocks',
            'English & Hindi (Remington/Inscript) support',
            'Accuracy-first evaluation metrics',
            'Detailed key-stroke logging features',
            'History scorecard logs tracking daily speed growth',
            'Unlimited mock tests practice runs'
          ]
        },
        {
          courseId: 'superintendent',
          title: 'Superintendent Mocks',
          description: 'Excel in Superintendent typing with exam-like practice sessions.',
          originalPrice: 249,
          discountedPrice: 79,
          validityMonths: 6,
          category: 'Govt',
          color: '#e65100',
          featured: false,
          features: [
            'Superintendent level paragraph test databases',
            'Strict error calculations replica simulator',
            'Timed practice configurations with instant reports',
            'Accuracy diagnostics logging',
            'Mentorial mock support',
            'Detailed score report card prints'
          ]
        },
        {
          courseId: 'allahabad-high-court',
          title: 'Allahabad High Court Mocks',
          description: 'Prepare with legal passages for High Court typing examinations.',
          originalPrice: 249,
          discountedPrice: 79,
          validityMonths: 6,
          category: 'Court',
          color: '#8e24aa',
          featured: false,
          features: [
            'High Court specific legal terminology passages',
            'Exact backspace limit configurations matching official rules',
            'Hindi Remington Gail & Inscript mock databases',
            'Score calculation according to AHC rules',
            'Detailed result analytics dashboards',
            'Interactive candidate mock simulations'
          ]
        },
        {
          courseId: 'bihar-police',
          title: 'Bihar Police Mocks',
          description: 'Bihar Police typing test preparation with exam-like passages.',
          originalPrice: 249,
          discountedPrice: 79,
          validityMonths: 6,
          category: 'Police',
          color: '#ad1457',
          featured: false,
          features: [
            'Bihar Police exam replica interface',
            'Hindi & English mock timed passages',
            'Auto-backspace lock simulation controls',
            'Accuracy & speed metrics matching Bihar Police directives',
            'Instantly generated printable scorecard reviews',
            'Comprehensive errors diagnostics analysis'
          ]
        },
        {
          courseId: 'aiims-crc',
          title: 'AIIMS CRC Mocks',
          description: 'Practice with medical terminology for AIIMS CRC typing test.',
          originalPrice: 249,
          discountedPrice: 79,
          validityMonths: 6,
          category: 'Govt',
          color: '#1565c0',
          featured: false,
          features: [
            'AIIMS CRC medical vocabulary timed passages',
            'English & Hindi Remington layouts support',
            'Error ratios details calculations reports',
            'Backspace configuration simulators',
            'Interactive leaderboard score summaries',
            'Verified QR PDF certificate included'
          ]
        },
        {
          courseId: 'delhi-police-hcm',
          title: 'Delhi Police HCM Mocks',
          description: 'Official Delhi Police HCM 25-mark typing skill test simulation.',
          originalPrice: 249,
          discountedPrice: 79,
          validityMonths: 6,
          category: 'Police',
          color: '#1a237e',
          featured: false,
          icon: 'faShieldAlt',
          features: [
            'Delhi Police HCM replica user interface',
            'Full 25-marks grading rules evaluation',
            'English (30 WPM) & Hindi (25 WPM) mock timed passages',
            'Official error penalty deductions grading',
            'Instant performance diagnostics scorecards',
            'Keystroke tracking logs'
          ]
        },
        {
          courseId: 'epfo-ssa',
          title: 'EPFO SSA Mocks',
          description: 'Official NTA skill test practice for EPFO Social Security Assistant.',
          originalPrice: 249,
          discountedPrice: 79,
          validityMonths: 6,
          category: 'Govt',
          color: '#00695c',
          featured: false,
          icon: 'faBriefcase',
          features: [
            'NTA EPFO SSA pattern timed mock tests',
            'Exact 35 WPM (English) and 30 WPM (Hindi) layouts',
            'TCS-style on-screen passage scroll box simulator',
            'Detailed error rate percentage calculations',
            'Practice history progress log tracking',
            'Unlimited practice runs on 50+ mock passages'
          ]
        },
        {
          courseId: 'kvs-nvs',
          title: 'KVS / NVS Mocks',
          description: 'Typing test practice for Kendriya & Navodaya Vidyalaya JSA posts.',
          originalPrice: 249,
          discountedPrice: 79,
          validityMonths: 6,
          category: 'Govt',
          color: '#4a148c',
          featured: false,
          icon: 'faGraduationCap',
          features: [
            'KVS & NVS JSA official exam replica tests',
            '35 WPM English and 30 WPM Hindi standard mocks',
            'Backspace key and navigation cursor settings support',
            'Instant results reporting qualifying status',
            'Detailed gross/net speed and error statistics',
            'Offline keyboard connection OTG compatibility'
          ]
        },
        {
          courseId: 'mp-cpct',
          title: 'MP CPCT Mocks',
          description: 'Mandatory MP government typing scorecard certification test simulation.',
          originalPrice: 249,
          discountedPrice: 79,
          validityMonths: 6,
          category: 'Govt',
          color: '#d84315',
          featured: false,
          icon: 'faDesktop',
          features: [
            'MP CPCT exam layout mock paragraphs',
            'English speed & Hindi Remington Gail/Inscript layouts',
            'Exact qualifying scorecards grading criteria',
            'Live analytics with net WPM and error logs',
            'Progress tracker for both English & Hindi sections',
            'Dynamic practice tests certified by experts'
          ]
        }
      ];
      await Course.insertMany(defaultCourses);
      console.log('Seeded default courses successfully!');
    }
  } catch (err) {
    console.error('Failed to seed courses:', err);
  }
};

// Start server with error handling
const startServer = async () => {
  try {
    await connectDB();
    await seedCourses();
    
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