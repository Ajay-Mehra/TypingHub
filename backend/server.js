const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');
const compression = require('compression');
const fs = require('fs');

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
const { startLiveExamAnnouncer } = require('./utils/liveExamTelegram');
const { startCompetitionOrderReconciler } = require('./utils/competitionOrders');
const { startCourseExpiryReminder } = require('./utils/courseExpiryReminder');
const { startDbBackupSchedule } = require('./utils/dbBackup');
const { getRazorpayClient } = require('./utils/razorpayClient');
const cardRoutes = require('./routes/cardRoutes');
const certificateRoutes = require('./routes/certificates');
const blogRoutes = require('./routes/blogs');
const aiRoutes = require('./routes/ai');
const competitionRoutes = require('./routes/competition');
const paymentRoutes = require('./routes/payment');
const heroSlideRoutes = require('./routes/heroSlideRoutes');
const adminNoticeRoutes = require('./routes/adminNotices');
const contactRoutes = require('./routes/contactRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const courseRoutes = require('./routes/courseRoutes');
const courseAffiliateRoutes = require('./courseAffiliate/routes');

// Import middleware and utils
const authMiddleware = require('./middleware/authMiddleware');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandlers');
const { agentReadinessMiddleware } = require('./middleware/agentHandler');
const { frontendRedirects, createFrontendAssets } = require('./middleware/frontendRedirects');

// Initialize express app
const app = express();

// The app runs behind Cloudflare and nginx in production. Without this, req.ip
// is a proxy's address, which collapses every client into a single rate-limit /
// brute-force bucket and makes IP audit logs useless. Only loopback (nginx) and
// Cloudflare's published ranges are trusted, so X-Forwarded-For cannot be
// spoofed by clients (see utils/trustedProxies.js).
const { PRODUCTION_TRUSTED_PROXIES } = require('./utils/trustedProxies');
const trustProxySetting = process.env.TRUST_PROXY !== undefined
  ? (/^\d+$/.test(process.env.TRUST_PROXY) ? Number(process.env.TRUST_PROXY) : process.env.TRUST_PROXY)
  : (config.NODE_ENV === 'production' ? PRODUCTION_TRUSTED_PROXIES : false);
app.set('trust proxy', trustProxySetting);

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
          "'unsafe-inline'",
          "'unsafe-eval'",
          'https://checkout.razorpay.com',
          'https://www.googletagmanager.com',
          'https://static.cloudflareinsights.com',
          'https://pagead2.googlesyndication.com',
          'https://partner.googleadservices.com',
          'https://adservice.google.com',
          'https://tpc.googlesyndication.com',
          // AdSense loads sodar2.js from ep2 to verify traffic quality.
          'https://*.adtrafficquality.google',
          'https://cdn0.cuelinks.com',
          // AdSense privacy/consent messages (Funding Choices) load their script here.
          'https://fundingchoicesmessages.google.com',
          // Sign in with Google (GSI). Without this the login modal injects
          // accounts.google.com/gsi/client and CSP strips the button.
          'https://accounts.google.com'
        ],
        scriptSrcAttr: ["'unsafe-inline'"],
        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          'https://fonts.googleapis.com',
          'https://accounts.google.com'
        ],
        imgSrc: [
          "'self'",
          'data:',
          'blob:',
          'https:'
        ],
        connectSrc: [
          "'self'",
          ...config.CORS_ORIGIN,
          'https://api.razorpay.com',
          'https://checkout.razorpay.com',
          // GA4 can collect through analytics.google.com as well as regional
          // google-analytics hosts. Missing these blocks hits even when the
          // tag itself loaded successfully. Keep destinations Google-specific.
          'https://*.google-analytics.com',
          'https://analytics.google.com',
          'https://*.analytics.google.com',
          'https://www.googletagmanager.com',
          'https://www.google.com',
          'https://cloudflareinsights.com',
          'https://pagead2.googlesyndication.com',
          'https://googleads.g.doubleclick.net',
          // Sodar fetches its config from ep1 on every AdSense page view.
          'https://*.adtrafficquality.google',
          'https://stats.g.doubleclick.net',
          // AdSense reports its own load timings to csi.gstatic.com; blocking it
          // logs a console error on every page view.
          'https://csi.gstatic.com',
          // Consent messages fetch their settings from the same host.
          'https://fundingchoicesmessages.google.com',
          'https://accounts.google.com'
        ],
        fontSrc: [
          "'self'",
          'https://fonts.gstatic.com',
          'data:'
        ],
        objectSrc: ["'none'"],
        // Product demo videos: our uploads or an https .mp4/.webm link.
        mediaSrc: ["'self'", 'https:'],
        frameSrc: [
          "'self'",
          'https://*.razorpay.com',
          'https://checkout.razorpay.com',
          'https://googleads.g.doubleclick.net',
          'https://pagead2.googlesyndication.com',
          'https://tpc.googlesyndication.com',
          // Sodar renders hidden fraud-detection frames from ep1/ep2 and google.com.
          'https://*.adtrafficquality.google',
          // Consent messages render in a frame from the same host.
          'https://fundingchoicesmessages.google.com',
          'https://www.google.com',
          'https://accounts.google.com',
          // TypeGear product demo videos (privacy-enhanced YouTube embeds).
          'https://www.youtube-nocookie.com'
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
        // Do NOT throw here: an Error propagates into the generic error handler
        // and surfaces as a confusing 500. Returning false simply omits the
        // Access-Control-Allow-Origin header, which is what blocks the browser.
        callback(null, false);
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Course-Ref'],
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
// Chrome is removing unload handlers; opting out now stops third-party
// scripts (AdSense measurement) registering deprecated ones. pagehide and
// visibilitychange still fire.
app.use((req, res, next) => {
  res.setHeader('Permissions-Policy', 'unload=()');
  next();
});
app.use(cors(securityConfig.cors));

// Rate limiting is ON by default in EVERY environment. It used to be skipped
// whenever NODE_ENV !== 'production', but NODE_ENV is easy to get wrong on a
// deployed box (PM2's default env block, a stale .env), and that silently
// removed all throttling from the live API. Developers who need it off must
// now opt in explicitly with DISABLE_RATE_LIMIT=true.
const rateLimitDisabled = String(process.env.DISABLE_RATE_LIMIT || '').toLowerCase() === 'true';
const isLoopbackIp = (ip) => ip === '127.0.0.1' || ip === '::1' || ip.includes('::ffff:127.0.0.1');

app.use('/api', rateLimit({
  ...securityConfig.rateLimits.api,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    if (rateLimitDisabled) return true;
    // Health checks and loopback traffic (nginx probes, PM2) are never throttled.
    if (req.path === '/health') return true;
    return isLoopbackIp(req.ip || req.socket?.remoteAddress || '');
  }
}));

// Authentication endpoints get a much tighter budget than the general API.
// The per-account brute-force shield lives in middleware/authBruteForce.js;
// this is the coarse per-IP gate in front of it.
app.use(['/api/auth', '/api/admin/auth'], rateLimit({
  ...securityConfig.rateLimits.auth,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    if (rateLimitDisabled) return true;
    // Session/identity probes fired on every page load must not burn the budget.
    if (req.path === '/check-auth' || req.path === '/refresh-token') return true;
    return isLoopbackIp(req.ip || req.socket?.remoteAddress || '');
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

// Basic middleware.
// The body limit was 50mb, which let a handful of concurrent requests exhaust
// heap on a 1GB PM2 worker. Nothing in this API legitimately posts more than a
// blog document; image uploads go through multer, not the JSON parser.
const jsonBodyLimit = process.env.JSON_BODY_LIMIT || '10mb';
app.use(express.json({
  limit: jsonBodyLimit,
  verify: (req, res, buf) => {
    // Razorpay webhooks are signed over the exact bytes sent, so keep them.
    if (req.originalUrl.startsWith('/api/course-affiliates/webhooks/razorpay')
      || req.originalUrl.startsWith('/api/payment/webhook')) {
      req.rawBody = buf;
    }
  }
}));
app.use(express.urlencoded({ extended: true, limit: jsonBodyLimit }));
app.use(cookieParser());
app.use(mongoSanitize());
// Must run before xss-clean; see utils/blogAdmin.js.
app.use(require('./utils/blogAdmin').captureRawBlogContent);
app.use(xss());
app.use(hpp());
app.use(compression());

// Serve static files (public uploads only).
// IMPORTANT: never store sensitive documents (e.g., Aadhar) in this folder —
// those live in secure-uploads/ and are only readable through an authenticated
// admin route (see routes/auth.js).
//
// User-uploaded content is served from the same origin as the API, so an
// uploaded .html/.svg would otherwise execute as first-party script. Force
// every file to download rather than render, and never sniff its type.
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  index: false,
  dotfiles: 'deny',
  maxAge: '7d',
  setHeaders: (res) => {
    res.setHeader('Content-Disposition', 'attachment');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
  }
}));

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
app.use('/api/admin-notices', adminNoticeRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use(['/api/courses', '/api/v1/courses'], courseRoutes);
app.use('/api/course-affiliates', courseAffiliateRoutes);

// Health check endpoint (supports unversioned and v1 versioned paths)
app.get(['/api/health', '/api/v1/health'], (req, res) => {
  res.status(200).json({ status: 'ok', version: '1.0.0' });
});

// AdSense ads.txt endpoint fallback
app.get('/ads.txt', (req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.status(200).send('google.com, pub-9840881106215536, DIRECT, f08c47fec0942fa0\n');
});

// Public machine-readable specifications & Agent files
const PUBLIC_FRONTEND_DIR = path.resolve(__dirname, '../react-frontend/public');
const BUILD_FRONTEND_DIR = path.resolve(__dirname, '../react-frontend/build');

const sendFrontendFile = (fileName, contentType, res) => {
  const buildPath = path.join(BUILD_FRONTEND_DIR, fileName);
  const publicPath = path.join(PUBLIC_FRONTEND_DIR, fileName);
  const targetPath = fs.existsSync(buildPath) ? buildPath : (fs.existsSync(publicPath) ? publicPath : null);

  if (targetPath) {
    res.setHeader('Vary', 'Accept, Accept-Encoding');
    res.setHeader('Content-Type', contentType);
    res.sendFile(targetPath);
    return true;
  }
  return false;
};

app.get('/llms.txt', (req, res, next) => {
  if (sendFrontendFile('llms.txt', 'text/markdown; charset=utf-8', res)) return;
  next();
});

app.get('/llms-full.txt', (req, res, next) => {
  if (sendFrontendFile('llms-full.txt', 'text/markdown; charset=utf-8', res)) return;
  next();
});

app.get('/robots.txt', (req, res, next) => {
  if (sendFrontendFile('robots.txt', 'text/plain; charset=utf-8', res)) return;
  next();
});

app.get('/sitemap.xml', (req, res, next) => {
  if (sendFrontendFile('sitemap.xml', 'application/xml; charset=utf-8', res)) return;
  next();
});

// OpenAPI Specifications (JSON and YAML formats)
app.get(['/openapi.json', '/api/openapi.json'], (req, res, next) => {
  if (sendFrontendFile('openapi.json', 'application/json; charset=utf-8', res)) return;
  next();
});

app.get(['/openapi.yaml', '/api/openapi.yaml'], (req, res, next) => {
  if (sendFrontendFile('openapi.yaml', 'application/yaml; charset=utf-8', res)) return;
  next();
});

// RFC 9727 API Catalog
app.get('/.well-known/api-catalog', (req, res, next) => {
  if (sendFrontendFile('.well-known/api-catalog', 'application/linkset+json;profile="https://www.rfc-editor.org/info/rfc9727"', res)) return;
  next();
});

// Digital Asset Links for the Play Store app (Trusted Web Activity). The
// package and the signing-key SHA-256 fingerprints come from the Play Console,
// so they live in the environment; without them this stays a 404.
app.get('/.well-known/assetlinks.json', (req, res, next) => {
  const packageName = (process.env.ANDROID_TWA_PACKAGE || '').trim();
  const fingerprints = (process.env.ANDROID_TWA_SHA256 || '')
    .split(',')
    .map((f) => f.trim().toUpperCase())
    .filter((f) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(f));
  if (!/^[a-zA-Z][\w]*(\.[a-zA-Z][\w]*)+$/.test(packageName) || !fingerprints.length) return next();
  res.set('Cache-Control', 'public, max-age=3600');
  res.type('application/json').send(JSON.stringify([{
    relation: ['delegate_permission/common.handle_all_urls'],
    target: { namespace: 'android_app', package_name: packageName, sha256_cert_fingerprints: fingerprints }
  }]));
});

// Plain markdown pricing specification
app.get('/pricing.md', (req, res, next) => {
  if (sendFrontendFile('pricing.md', 'text/markdown; charset=utf-8', res)) return;
  next();
});

// Normalize document URLs before express.static can redirect a build directory.
app.use(frontendRedirects);
// /blog/<renamed-slug> -> 301 to the post's current slug.
app.use(require('./middleware/blogSlugRedirects').blogSlugRedirects);

// Serve static frontend build assets if available
if (fs.existsSync(BUILD_FRONTEND_DIR)) {
  app.use('/static', express.static(path.join(BUILD_FRONTEND_DIR, 'static'), {
    maxAge: '30d',
    immutable: true
  }));
  app.use(createFrontendAssets(BUILD_FRONTEND_DIR));
}

// Agent readiness & SPA page handler (acceptmarkdown content negotiation & true 404s)
app.use(agentReadinessMiddleware);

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
          description: 'Zero to exam-ready touch typing in English and Hindi: 30 English levels from the home row to a full exam mock, plus Hindi Remington GAIL / Kruti Dev and Inscript tracks.',
          originalPrice: 599,
          discountedPrice: 199,
          validityMonths: 12,
          category: 'Complete',
          color: '#1976d2',
          featured: true,
          features: [
            '30 English levels, home row to a full exam mock',
            'Hindi tracks: Remington GAIL / Kruti Dev and Inscript (Unicode output)',
            'Accuracy-first stars and weak-key practice from your own key stats',
            'Practice under exam rules: Backspace-off, KDPH/DEST, SSC full/half mistakes',
            'TypingHub certificate with QR verification after the server-scored Level 30'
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
          title: 'SSC CGL Typing Course',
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
          title: 'SSC CHSL Typing Course',
          description: 'LDC, JSA & DEO posts — 1750 key depressions in 10 minutes practice.',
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
          title: 'RRB NTPC Typing Course',
          description: 'Railway NTPC skill test with 1500 key depressions in 10 min (Hindi & English).',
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
          title: 'Supreme Court JCA Typing Course',
          description: 'Official SCI legal judgment passages with 35 WPM & strict 3% error limit.',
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
          title: 'UP Police Typing Course',
          description: 'Practice for UP Police ASI & Clerk with Hindi (Inscript/GAIL) & English tests.',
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
          title: 'Banking Exams Typing Course',
          description: 'IBPS, SBI, and RBI clerk/assistant typing tests with real exam patterns.',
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
          title: 'Junior Assistant Typing Course',
          description: 'Practice for State Junior Assistant & Clerk typing with accurate exam conditions.',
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
          title: 'Superintendent Typing Course',
          description: 'Excel in Court & Departmental Superintendent typing with exam-like sessions.',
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
          title: 'Allahabad High Court Typing Course',
          description: 'Prepare with legal passages for ARO, Clerk & Group C typing examinations.',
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
          title: 'Bihar Police Typing Course',
          description: 'Bihar Police Constable & SI typing test preparation with exam-like passages.',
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
          title: 'AIIMS CRE Typing Course',
          description: 'Practice with authentic medical and clinical terminology for AIIMS CRE skill test.',
          originalPrice: 249,
          discountedPrice: 79,
          validityMonths: 6,
          category: 'Govt',
          color: '#1565c0',
          featured: false,
          features: [
            'AIIMS CRE medical vocabulary timed passages',
            'English & Hindi Remington layouts support',
            'Error ratios details calculations reports',
            'Backspace configuration simulators',
            'Interactive leaderboard score summaries',
            'Verified QR PDF certificate included'
          ]
        },
        {
          courseId: 'delhi-police-hcm',
          title: 'Delhi Police HCM Typing Course',
          description: 'Official Delhi Police HCM 25-mark typing skill test simulation (30 WPM Eng / 25 WPM Hindi).',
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
          title: 'EPFO SSA Typing Course',
          description: 'Official NTA skill test practice for EPFO Social Security Assistant (35 WPM Eng / 30 WPM Hindi).',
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
          title: 'KVS / NVS Typing Course',
          description: 'Typing test practice for Kendriya & Navodaya Vidyalaya JSA / LDC posts.',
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
          title: 'MP CPCT Typing Course',
          description: 'Mandatory MP government scorecard test simulation (Hindi Remington GAIL & English).',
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
        },
        // Courses added 9 Oct 2026 (docs/exam-research-2026-10-09/courses-to-create.json)
        {
          courseId: 'capf-hcm',
          title: 'CAPF HCM Typing Course',
          description: 'Typing practice for CAPF Head Constable (Ministerial) and Assam Rifles Havildar (Clerk): 35 WPM English in 10 minutes under the 2024 notice’s 5% mistake rule.',
          originalPrice: 299,
          discountedPrice: 149,
          validityMonths: 6,
          category: 'Police',
          color: '#33691e',
          featured: false,
          icon: 'faShieldAlt',
          features: [
            '100+ premium passages for CAPF HCM',
            '10-minute exam-style timer',
            'Speed, accuracy and mistake report after every attempt',
            'Qualifying speed and accuracy target checked on every attempt',
            '6 months access'
          ]
        },
        {
          courseId: 'dsssb-jja',
          title: 'DSSSB JJA Typing Course',
          description: 'Typing practice on English legal passages for Delhi District Courts Junior Judicial Assistant (DSSSB Advt 04/2026), which asks for 40 WPM on computer.',
          originalPrice: 249,
          discountedPrice: 129,
          validityMonths: 6,
          category: 'Court',
          color: '#6a1b9a',
          featured: false,
          icon: 'faGavel',
          features: [
            '100+ premium passages for DSSSB JJA',
            '10-minute exam-style timer',
            'Speed, accuracy and mistake report after every attempt',
            'Qualifying speed and accuracy target checked on every attempt',
            '6 months access'
          ]
        },
        {
          courseId: 'dsssb-ldc',
          title: 'DSSSB LDC Typing Course',
          description: 'Typing practice for DSSSB LDC, Junior Assistant and Grade-IV posts: 35 WPM English in 10 minutes, as in Advt 05/2023.',
          originalPrice: 249,
          discountedPrice: 129,
          validityMonths: 6,
          category: 'SSC',
          color: '#00838f',
          featured: false,
          icon: 'faKeyboard',
          features: [
            '100+ premium passages for DSSSB LDC',
            '10-minute exam-style timer',
            'Speed, accuracy and mistake report after every attempt',
            'Qualifying speed and accuracy target checked on every attempt',
            '6 months access'
          ]
        },
        {
          courseId: 'hprca-clerk',
          title: 'HPRCA JOA (IT) & Clerk Typing Course',
          description: 'Typing practice for HPRCA Himachal JOA (IT) and Clerk posts, which ask for 30 WPM English (or 25 WPM Hindi) on computer.',
          originalPrice: 199,
          discountedPrice: 99,
          validityMonths: 6,
          category: 'State',
          color: '#2e7d32',
          featured: false,
          icon: 'faKeyboard',
          features: [
            '100+ premium passages for HPRCA JOA (IT) and Clerk',
            '10-minute exam-style timer',
            'Speed, accuracy and mistake report after every attempt',
            'Qualifying speed and accuracy target checked on every attempt',
            '6 months access'
          ]
        },
        {
          courseId: 'hp-court-clerk',
          title: 'HP Court Clerk Typing Course',
          description: 'English typing practice on legal passages for HP District Court Clerk: 30 WPM in 10 minutes with only 10% mistakes allowed. The Hindi test is separate.',
          originalPrice: 199,
          discountedPrice: 99,
          validityMonths: 6,
          category: 'Court',
          color: '#5d4037',
          featured: false,
          icon: 'faGavel',
          features: [
            '100+ premium passages for HP Court Clerk',
            '10-minute exam-style timer',
            'Speed, accuracy and mistake report after every attempt',
            'Qualifying speed and accuracy target checked on every attempt',
            '6 months access'
          ]
        },
        {
          courseId: 'telangana-court-typist',
          title: 'Telangana District Court Typing Course',
          description: 'English typing practice on legal passages for Telangana District Court Typist: a 10-minute test at 45 WPM for 100 marks (Notification 3/2026).',
          originalPrice: 199,
          discountedPrice: 99,
          validityMonths: 6,
          category: 'Court',
          color: '#ad1457',
          featured: false,
          icon: 'faGavel',
          features: [
            '100+ premium passages for Telangana Court Typist',
            '10-minute exam-style timer',
            'Speed, accuracy and mistake report after every attempt',
            'Qualifying speed and accuracy target checked on every attempt',
            '6 months access'
          ]
        },
        {
          courseId: 'ap-court-typist',
          title: 'AP District Court Typing Course',
          description: 'English typing practice on legal passages for AP District Court Typist and Copyist: 10 minutes, Backspace disabled, up to 450 words, as in the AP High Court test.',
          originalPrice: 199,
          discountedPrice: 99,
          validityMonths: 6,
          category: 'Court',
          color: '#283593',
          featured: false,
          icon: 'faGavel',
          features: [
            '100+ premium passages for AP Court Typist',
            '10-minute exam-style timer',
            'Speed, accuracy and mistake report after every attempt',
            'Backspace locked off, as in the AP High Court test',
            '6 months access'
          ]
        },
        {
          courseId: 'csir-jsa',
          title: 'CSIR JSA Typing Course',
          description: 'Typing practice for CSIR Junior Secretariat Assistant: 35 WPM English in 10 minutes under CSIR net-speed rules (5% or 7% of mistakes ignored).',
          originalPrice: 249,
          discountedPrice: 129,
          validityMonths: 6,
          category: 'SSC',
          color: '#00695c',
          featured: false,
          icon: 'faKeyboard',
          features: [
            '100+ premium passages for CSIR JSA',
            '10-minute exam-style timer',
            'Speed, accuracy and mistake report after every attempt',
            'Qualifying speed and accuracy target checked on every attempt',
            '6 months access'
          ]
        },
        {
          courseId: 'emrs-jsa',
          title: 'EMRS JSA Typing Course',
          description: 'Typing practice for EMRS (NESTS) Junior Secretariat Assistant, which asks for 35 WPM English or 30 WPM Hindi on computer.',
          originalPrice: 199,
          discountedPrice: 99,
          validityMonths: 6,
          category: 'Teaching',
          color: '#4a148c',
          featured: false,
          icon: 'faGraduationCap',
          features: [
            '100+ premium passages for EMRS JSA',
            '10-minute exam-style timer',
            'Speed, accuracy and mistake report after every attempt',
            'Qualifying speed and accuracy target checked on every attempt',
            '6 months access'
          ]
        },
        {
          courseId: 'wbpsc-clerkship',
          title: 'WBPSC Clerkship Typing Course',
          description: 'Typing practice for the WBPSC Clerkship computer typing test, which asks for 20 WPM in English (Advt 12/2024).',
          originalPrice: 199,
          discountedPrice: 99,
          validityMonths: 6,
          category: 'State',
          color: '#d84315',
          featured: false,
          icon: 'faKeyboard',
          features: [
            '100+ premium passages for WBPSC Clerkship',
            '10-minute exam-style timer',
            'Speed, accuracy and mistake report after every attempt',
            'Qualifying speed and accuracy target checked on every attempt',
            '6 months access'
          ]
        },
        {
          courseId: 'rsmssb-ldc',
          title: 'RSMSSB LDC Typing Course',
          description: 'English typing practice for RSSB / RSMSSB LDC (Clerk Grade-II / Junior Assistant) in 10-minute timed sessions.',
          originalPrice: 199,
          discountedPrice: 99,
          validityMonths: 6,
          category: 'State',
          color: '#e65100',
          featured: false,
          icon: 'faKeyboard',
          features: [
            '100+ premium passages for RSMSSB LDC',
            '10-minute exam-style timer',
            'Speed, accuracy and mistake report after every attempt',
            'Qualifying speed and accuracy target checked on every attempt',
            '6 months access'
          ]
        },
        {
          courseId: 'upsssc-ja',
          title: 'UPSSSC Junior Assistant Typing Course',
          description: 'English typing practice for UPSSSC Junior Assistant in timed sessions. Check your advertisement for the official speed and time.',
          originalPrice: 199,
          discountedPrice: 99,
          validityMonths: 6,
          category: 'State',
          color: '#1565c0',
          featured: false,
          icon: 'faKeyboard',
          features: [
            '100+ premium passages for UPSSSC Junior Assistant',
            '10-minute exam-style timer',
            'Speed, accuracy and mistake report after every attempt',
            'Qualifying speed and accuracy target checked on every attempt',
            '6 months access'
          ]
        },
        {
          courseId: 'psssb-clerk',
          title: 'PSSSB Clerk Typing Course',
          description: 'English typing practice for PSSSB Clerk in 10-minute timed sessions toward 30 WPM. Punjabi typing is tested separately.',
          originalPrice: 199,
          discountedPrice: 99,
          validityMonths: 6,
          category: 'State',
          color: '#558b2f',
          featured: false,
          icon: 'faKeyboard',
          features: [
            '100+ premium passages for PSSSB Clerk',
            '10-minute exam-style timer',
            'Speed, accuracy and mistake report after every attempt',
            'Qualifying speed and accuracy target checked on every attempt',
            '6 months access'
          ]
        },
        {
          courseId: 'district-court',
          title: 'District Court Typing Course',
          description: 'English typing practice on legal passages for District and Sessions Court clerk, typist and copyist posts, in 10-minute timed sessions.',
          originalPrice: 199,
          discountedPrice: 99,
          validityMonths: 6,
          category: 'Court',
          color: '#4e342e',
          featured: false,
          icon: 'faGavel',
          features: [
            '100+ premium passages for District Court',
            '10-minute exam-style timer',
            'Speed, accuracy and mistake report after every attempt',
            'Qualifying speed and accuracy target checked on every attempt',
            '6 months access'
          ]
        },
        {
          courseId: 'delhi-high-court',
          title: 'Delhi High Court Typing Course',
          description: 'English typing practice on legal passages for the Delhi High Court 10-minute typing test: 35 WPM for JJA / Restorer, 40 WPM for SPA / PA.',
          originalPrice: 249,
          discountedPrice: 129,
          validityMonths: 6,
          category: 'Court',
          color: '#8e24aa',
          featured: false,
          icon: 'faGavel',
          features: [
            '100+ premium passages for Delhi High Court',
            '10-minute exam-style timer',
            'Speed, accuracy and mistake report after every attempt',
            'Qualifying speed and accuracy target checked on every attempt',
            '6 months access'
          ]
        },
        {
          courseId: 'patna-high-court',
          title: 'Patna High Court Typing Course',
          description: 'English typing practice on legal passages for Patna High Court, toward the 40 WPM English standard of the Computer Operator-cum-Typist 2026 scheme.',
          originalPrice: 249,
          discountedPrice: 129,
          validityMonths: 6,
          category: 'Court',
          color: '#00695c',
          featured: false,
          icon: 'faGavel',
          features: [
            '100+ premium passages for Patna High Court',
            '10-minute exam-style timer',
            'Speed, accuracy and mistake report after every attempt',
            'Qualifying speed and accuracy target checked on every attempt',
            '6 months access'
          ]
        },
        {
          courseId: 'rajasthan-high-court',
          title: 'Rajasthan High Court Typing Course',
          description: 'English typing practice on legal passages for Rajasthan High Court clerical recruitment, in 10-minute timed sessions.',
          originalPrice: 249,
          discountedPrice: 129,
          validityMonths: 6,
          category: 'Court',
          color: '#bf360c',
          featured: false,
          icon: 'faGavel',
          features: [
            '100+ premium passages for Rajasthan High Court',
            '10-minute exam-style timer',
            'Speed, accuracy and mistake report after every attempt',
            'Qualifying speed and accuracy target checked on every attempt',
            '6 months access'
          ]
        },
        {
          courseId: 'punjab-haryana-high-court',
          title: 'Punjab & Haryana High Court Typing Course',
          description: 'English typing practice on legal passages for Punjab & Haryana High Court clerk posts, toward 30 WPM net in 10 minutes.',
          originalPrice: 249,
          discountedPrice: 129,
          validityMonths: 6,
          category: 'Court',
          color: '#1565c0',
          featured: false,
          icon: 'faGavel',
          features: [
            '100+ premium passages for Punjab & Haryana High Court',
            '10-minute exam-style timer',
            'Speed, accuracy and mistake report after every attempt',
            'Qualifying speed and accuracy target checked on every attempt',
            '6 months access'
          ]
        },
        {
          courseId: 'bombay-high-court',
          title: 'Bombay High Court Typing Course',
          description: 'English typing practice on legal passages for Bombay High Court clerk posts, in 10-minute timed sessions.',
          originalPrice: 249,
          discountedPrice: 129,
          validityMonths: 6,
          category: 'Court',
          color: '#37474f',
          featured: false,
          icon: 'faGavel',
          features: [
            '100+ premium passages for Bombay High Court',
            '10-minute exam-style timer',
            'Speed, accuracy and mistake report after every attempt',
            'Qualifying speed and accuracy target checked on every attempt',
            '6 months access'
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
    // Free Hindi passages for the engine's Hindi mode; only while the
    // "Hindi Typing Test" category is empty.
    await require('./data/hindiTypingPassages').seedHindiPassages(require('./models/Passage'));
    
    const PORT = Number(config.PORT || 5000);
    server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${config.NODE_ENV}`);
      // Daily Telegram post when a live typing test window opens. A silent
      // no-op unless TELEGRAM_BOT_TOKEN and TELEGRAM_CHANNEL_IDS are set.
      startLiveExamAnnouncer({ Model: require('./models/LiveExam') });
      // Refunds paid competition entries whose buyer never completed
      // registration (closed the page after paying). Every 60s; claims are
      // atomic so several PM2 instances never refund the same payment twice.
      startCompetitionOrderReconciler({ getRazorpay: getRazorpayClient });
      // Hourly "course access ends in 7 days" email. No-op without SMTP
      // settings; EmailLog keys stop PM2 instances sending twice.
      startCourseExpiryReminder({ User: require('./models/User'), Course: require('./models/Course') });
      // Fallback for the nightly PM2 backup job (scripts/backupDb.js): backs up
      // only when the newest backup is older than 36 hours. Atlas M0 keeps none.
      startDbBackupSchedule({ getDb: () => (mongoose.connection.readyState === 1 ? mongoose.connection.db : null) });
      // ecosystem.config.js sets wait_ready: true. Without this signal PM2 waits
      // for listen_timeout and then treats the boot as failed, which produces a
      // restart loop on every deploy.
      if (typeof process.send === 'function') {
        process.send('ready');
      }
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
let shuttingDown = false;
const gracefulShutdown = (signal, exitCode = 0) => {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`Received ${signal}. Starting graceful shutdown...`);
  if (server) {
    server.close(() => {
      console.log('HTTP server closed.');
      mongoose.connection.close().then(() => {
        console.log('MongoDB connection closed.');
        process.exit(exitCode);
      }).catch((err) => {
        console.error('Error closing MongoDB connection:', err.message);
        process.exit(1);
      });
    });
  } else {
    process.exit(exitCode);
  }

  // Force shutdown after 10 seconds
  const forceTimer = setTimeout(() => {
    console.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
  // Don't let the force timer itself keep the event loop alive.
  if (typeof forceTimer.unref === 'function') forceTimer.unref();
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// An unhandled rejection means a request path failed in a way nobody caught.
// Log it loudly, but keep serving — a single bad request should not take the
// site down.
process.on('unhandledRejection', (err) => {
  console.error('[FATAL-CANDIDATE] Unhandled Promise Rejection:', err);
});

// An uncaught exception leaves the process in an undefined state: locks may be
// held, sockets half-written, module state torn. Continuing to serve traffic
// from here risks corrupting data, so shut down cleanly and let PM2 restart us.
process.on('uncaughtException', (err) => {
  console.error('[FATAL] Uncaught Exception — shutting down:', err);
  gracefulShutdown('uncaughtException', 1);
});

// Start the server
startServer();
