const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');
const mongoSanitize = require('express-mongo-sanitize');
const { inputSanitizer } = require('./middleware/inputSanitizer');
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
// Must run before the input sanitizer; see utils/blogAdmin.js.
app.use(require('./utils/blogAdmin').captureRawBlogContent);
app.use(inputSanitizer());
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
// Old URLs removed on purpose (old Next.js assets, /hi, deleted posts/products) -> 410.
app.use(require('./middleware/goneUrls').goneUrls);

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
      // The default catalog lives in data/defaultCourses.js (also used by
      // scripts/upsertMissingCourses.js).
      const defaultCourses = require('./data/defaultCourses');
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
    // Figure-only passages for /number-typing-test; only while that category is empty.
    await require('./data/numberTypingPassages').seedNumberPassages(require('./models/Passage'));
    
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
