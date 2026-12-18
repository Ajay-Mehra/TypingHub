/**
 * Agent Readiness Middleware for TypingHub.in
 *
 * Implements:
 * 1. Agent-friendly 404s (HTTP 404 with markdown guidance pointing to sitemap & llms.txt)
 * 2. Markdown Content Negotiation (acceptmarkdown.com compliant with `Vary: Accept, Accept-Encoding`)
 * 3. Verified Route Recognition for Single Page Application
 */

const path = require('path');
const fs = require('fs');
const Blog = require('../models/Blog');
const Product = require('../models/Card');
const { publicCourses, publicCoupons } = require('../utils/publicCourseCatalog');
const { applyCourseLandingSnapshot } = require('../utils/courseLandingHtml');
const LiveExam = require('../models/LiveExam');
const { isValidObjectId } = require('../utils/liveExamSchedule');
const {
  applyBlogArticleSnapshot, isSafeBlogSlug, publishedBlogFilter, publishedBlogsFilter, CATALOG_FIELDS
} = require('../utils/blogCrawlerHtml');
const { applyExamPageSnapshot } = require('../utils/examCrawlerHtml');
const { applyProductSnapshot } = require('../utils/productCrawlerHtml');
const { PUBLIC_PRODUCT_FILTER } = require('../utils/productCatalog');
const { withRouteAssets } = require('../../react-frontend/scripts/route-assets');
const { withGeneralPracticeHtml } = require('../utils/generalPractice');
const {withNormalPracticeHtml}=require('../utils/normalPractice');
const { keywordPageSlugs } = require('../../react-frontend/src/data/keywordPages/slugs');

const REACT_BUILD_DIR = path.resolve(__dirname, '../../react-frontend/build');

// Home, trust, and main exam/course/blog-index pages contain prerendered
// React trees. Published articles and remaining exam pages may have a
// static snapshot or receive unique copy at request time. Other routes
// must receive an empty root or their own metadata shell, never Home.
const getFrontendHtml = (pathname, buildDir = REACT_BUILD_DIR) => {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const routeFile = path.resolve(buildDir, `.${cleanPath}`, 'index.html');
  const contained = routeFile.startsWith(`${buildDir}${path.sep}`);
  const target = cleanPath === '/' ? path.join(buildDir, 'index.html')
    : contained && fs.existsSync(routeFile) ? routeFile : path.join(buildDir, 'spa-shell.html');
  if (!fs.existsSync(target)) return null;
  let html = fs.readFileSync(target, 'utf8');
  // New posts also receive the built article CSS/chunks before the SPA loads.
  if (cleanPath.startsWith('/blog/')) {
    const assetFile = path.join(buildDir, 'blog-route-assets.json');
    if (fs.existsSync(assetFile)) html = withRouteAssets(html, JSON.parse(fs.readFileSync(assetFile, 'utf8')));
  }
  const canonical = `https://typinghub.in${cleanPath}`
    .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  html = html.replace(/<link\b(?=[^>]*\brel="canonical")[^>]*>/gi,
    () => `<link data-rh="true" rel="canonical" href="${canonical}">`);
  return html;
};

// Set of exact known frontend routes
const KNOWN_EXACT_ROUTES = new Set([
  '/',
  '/typing-test',
  '/hindi-typing-test',
  // Keyword landing pages (Hindi layouts, English, test lengths, KDPH).
  ...keywordPageSlugs.map((slug) => `/${slug}`),
  '/ssc-cgl-test',
  '/ssc-chsl-test',
  '/rrb-ntpc-test',
  '/typing-certificate-test',
  '/junior-assistant-test',
  '/superintendent-test',
  '/kvs-nvs-test',
  '/delhi-police-hcm-test',
  '/epfo-ssa-test',
  '/rsmssb-ldc-test',
  '/upsssc-junior-assistant-test',
  '/mp-cpct-test',
    '/cpct-hindi-typing-test',
  '/psssb-clerk-test',
  '/district-court-test',
  '/supreme-court-jca-test',
  '/delhi-high-court-test',
  '/patna-high-court-test',
  '/rajasthan-high-court-test',
  '/punjab-haryana-high-court-test',
  '/mp-high-court-test',
  '/bombay-high-court-test',
  '/capf-hcm-test',
  '/dsssb-jja-test',
  '/dsssb-ldc-test',
  '/hprca-clerk-test',
  '/hp-court-clerk-test',
  '/telangana-court-typist-test',
  '/ap-court-typist-test',
  '/csir-jsa-test',
  '/emrs-jsa-test',
  '/wbpsc-clerkship-test',
  '/uksssc-junior-assistant-test',
  '/mp-police-asi-test',
  '/bssc-inter-level-test',
  '/agniveer-clerk-test',
  '/exam-wise-test',
  '/create-test',
  '/custom-typing-test',
  '/typing-course',
  '/certificate',
  '/certificate-verification',
  '/typegear',
  '/about-us',
  '/declaration',
  '/terms-of-service',
  '/privacy-policy',
  '/refund-policy',
  '/photo-credits',
  '/contact-us',
  '/support',
  '/faq',
  '/user/dashboard',
  '/typing-level-practice',
  '/typing-engine-practice',
  '/live-typing-test',
  '/up-police-test',
  '/bihar-police-test',
  '/aiims-crc-test',
  '/allahabad-high-court-test',
  '/competition-test',
  '/competition-results',
  '/admin-secret-9382xj',
  '/courses',
  '/products',
  '/blog',
  '/blog/preview',
  '/ads.txt',
  '/robots.txt',
  '/sitemap.xml',
  '/llms.txt',
  '/llms-full.txt',
  '/openapi.json',
  '/api/openapi.yaml',
  '/openapi.yaml',
  '/pricing.md',
  '/.well-known/api-catalog',
  '/docs',
  '/developers',
  '/api-docs',
  '/manifest.json',
  '/partners',
  '/request-a-course',
  '/affiliate',
  '/affiliate/dashboard',
  '/admin/affiliate-business'
]);

// Match real course pages from App.tsx; a broad /courses/* allowlist turns
// misspelled/deleted URLs into HTTP 200 responses containing React's NotFound.
const COURSE_SLUGS = new Set([
  'ssc-cgl', 'ssc-chsl', 'rrb-ntpc', 'complete-typing-course',
  'junior-court-assistant', 'junior-assistant', 'superintendent',
  'up-police', 'bihar-police', 'aiims-crc', 'allahabad-high-court',
  'delhi-police-hcm', 'epfo-ssa', 'kvs-nvs', 'mp-cpct', 'banking-exam',
  'capf-hcm', 'dsssb-jja', 'dsssb-ldc', 'hprca-clerk',
  'hp-court-clerk', 'telangana-court-typist', 'ap-court-typist', 'csir-jsa',
  'emrs-jsa', 'wbpsc-clerkship', 'rsmssb-ldc', 'upsssc-ja',
  'psssb-clerk', 'district-court', 'delhi-high-court', 'patna-high-court',
  'rajasthan-high-court', 'punjab-haryana-high-court', 'bombay-high-court',
  'mp-high-court', 'uksssc-ja', 'mp-police-asi', 'bssc-inter-level', 'agniveer-clerk'
]);

// Private Complete Typing Course app pages (levels of every track and the
// weak-key practice page): known routes, always noindex.
const COURSE_APP_PAGE = /^\/courses\/complete-typing-course\/(?:(?:hindi-remington|hindi-inscript)\/)?level\/[^/]+$|^\/courses\/complete-typing-course\/practice\/(?:english|hindi-remington|hindi-inscript)$/;

// Helper to determine whether a requested pathname matches a known route
const isKnownRoute = async (pathname) => {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  if (KNOWN_EXACT_ROUTES.has(cleanPath)) {
    return true;
  }

  // Link in the admin password-reset email (64 hex characters, see
  // utils/authUtils.js). The API checks the token; this only serves the page.
  if (/^\/admin\/reset-password\/[a-f0-9]{64}$/.test(cleanPath)) {
    return true;
  }

  if (cleanPath.startsWith('/courses/')) {
    return COURSE_SLUGS.has(cleanPath.slice('/courses/'.length))
      || COURSE_APP_PAGE.test(cleanPath);
  }
  // Daily live tests are database records: a malformed, deleted or switched-off
  // id is a real 404, not a soft-200 shell. Lookup errors become 503 upstream.
  if (cleanPath.startsWith('/live-exam/')) {
    const id = cleanPath.slice('/live-exam/'.length);
    if (!isValidObjectId(id)) return false;
    return Boolean(await LiveExam.exists({ _id: id, isLive: true }));
  }
  if (cleanPath.startsWith('/products/')) {
    const slug = cleanPath.slice('/products/'.length);
    if (!slug || slug.includes('/')) return false;
    return Boolean(await Product.exists({ ...PUBLIC_PRODUCT_FILTER, slug }));
  }

  // Handle the same /blog/:slug (or legacy Mongo ID) route as React Router.
  if (cleanPath.startsWith('/blog/')) {
    const slug = cleanPath.slice('/blog/'.length).trim();
    if (!isSafeBlogSlug(slug)) return false;
    return Boolean(await Blog.exists(publishedBlogFilter(slug)));
  }

  return false;
};

const blogArticleSlug = (pathname) => {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  if (!cleanPath.startsWith('/blog/')) return '';
  const slug = cleanPath.slice('/blog/'.length).trim();
  return isSafeBlogSlug(slug) ? slug : '';
};

const sendLookupUnavailable = (res) => {
  res.setHeader('Retry-After', '60');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  return res.status(503).send('This page is temporarily unavailable. Please try again shortly.');
};

// Related posts and previous/next links in article HTML need the published
// list. It changes rarely, so one small query is shared for a few minutes.
const CATALOG_TTL_MS = 5 * 60 * 1000;
let blogCatalogCache = { at: 0, items: null };
const publishedBlogCatalog = async () => {
  if (blogCatalogCache.items && Date.now() - blogCatalogCache.at < CATALOG_TTL_MS) return blogCatalogCache.items;
  try {
    const items = await Blog.find(publishedBlogsFilter(), CATALOG_FIELDS).sort({ createdAt: -1 }).limit(500).lean();
    blogCatalogCache = { at: Date.now(), items };
    return items;
  } catch (error) {
    // The article itself still renders; only the related links are skipped.
    return blogCatalogCache.items || [];
  }
};

const withBlogArticleHtml = async (pathname, html) => {
  const slug = blogArticleSlug(pathname);
  if (!slug || !html || (!/<div id="root"><\/div>/.test(html) && !html.includes('<!--typinghub-blog:start-->'))) return html;
  const blog = await Blog.findOne(publishedBlogFilter(slug)).lean();
  if (!blog) return html;
  const catalog = await publishedBlogCatalog();
  return applyBlogArticleSnapshot(html, blog, { catalog });
};

const withProductHtml = async (pathname, html) => {
  const match = pathname.replace(/\/+$/, '').match(/^\/products\/([^/]+)$/);
  if (!match || !html || !/<div id="root"><\/div>/.test(html)) return html;
  const product = await Product.findOne(
    { ...PUBLIC_PRODUCT_FILTER, slug: match[1] },
    'slug title description features specs discountedPrice currency'
  ).lean();
  // A record can disappear between recognition and rendering; do not emit
  // a successful empty product page or turn a temporary lookup into noindex.
  if (!product) throw new Error('Product changed during lookup');
  return applyProductSnapshot(html, product);
};

// Generates Markdown for homepage and core sections
const getMarkdownForPath = async (pathname) => {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  if (cleanPath === '/' || cleanPath === '') {
    return `# Official TypingHub — Government Exam Typing Platform

> https://typinghub.in

TypingHub.in is an independent touch typing practice and examination CBT simulation platform tailored for government recruitment tests.

## Key Features & Exam Simulators
- **SSC CGL**: 2,000 key depressions in 15 minutes (~27 WPM equivalent, full/half error calculations).
- **SSC CHSL**: 1,750 key depressions in 10 minutes (35 WPM English / 30 WPM Hindi).
- **RRB NTPC**: 30 WPM English / 25 WPM Hindi in 10 minutes (Remington GAIL & Inscript).
- **Supreme Court JCA**: 35 WPM legal judgment mock tests with 3% mistake threshold.
- **High Courts**: Allahabad, Delhi, Rajasthan, and Bombay High Court exam formats.
- **Police & State Exams**: UP Police ASI, MP CPCT, KVS/NVS, and Banking Clerk.

## Core Navigation
- [Typing Test Engine](https://typinghub.in/typing-test)
- [Government Exam Courses](https://typinghub.in/courses)
- [SSC CGL Typing Practice](https://typinghub.in/ssc-cgl-test)
- [SSC CHSL Typing Practice](https://typinghub.in/ssc-chsl-test)
- [RRB NTPC Typing Practice](https://typinghub.in/rrb-ntpc-test)
- [Typing Certificates](https://typinghub.in/typing-certificate-test)
- [Agent Guidance (llms.txt)](https://typinghub.in/llms.txt)
- [Full LLM Specification](https://typinghub.in/llms-full.txt)
- [Sitemap](https://typinghub.in/sitemap.xml)
`;
  }

  if (cleanPath.startsWith('/courses')) {
    return `# TypingHub Government Exam Courses

Browse TypingHub courses: the Complete Typing Course and exam-specific mock series:
- **Complete Typing Course**: zero to exam-ready in English (30 levels, home row to a full exam mock) plus Hindi Remington GAIL / Kruti Dev and Inscript tracks; accuracy-first stars, weak-key practice and a TypingHub certificate with QR verification after the server-scored Level 30.
- **All Courses Access Pass**: Full access to all 20+ govt exam test engines.
- **SSC CGL / CHSL Typing Course**: Exact 15-min and 10-min exam replicas.
- **RRB NTPC Typing Course**: Railway Hindi/English skill tests.
- **Supreme Court JCA Course**: Legal judgments with 3% threshold grading.
- Explore courses: https://typinghub.in/courses
`;
  }

  if (cleanPath.startsWith('/blog/')) {
    const slug = cleanPath.slice('/blog/'.length).trim();
    if (isSafeBlogSlug(slug)) {
      try {
        const blog = await Blog.findOne(publishedBlogFilter(slug)).lean();
        if (blog) {
          return `# ${blog.title}

*Published by ${blog.author || 'TypingHub Team'} on ${new Date(blog.createdAt).toLocaleDateString()}*
*Category: ${blog.category || 'Typing Guide'}*

${blog.summary ? `> ${blog.summary}\n\n` : ''}
${blog.content}

---
- Read online: https://typinghub.in/blog/${blog.slug}
- All guides: https://typinghub.in/blog
`;
        }
      } catch (err) {
        // Fall back below
      }
    }
  }

  return `# TypingHub — ${cleanPath}

Resource: https://typinghub.in${cleanPath}
For platform guidance and full index, see:
- [Agent Guidance](https://typinghub.in/llms.txt)
- [XML Sitemap](https://typinghub.in/sitemap.xml)
- [Home](https://typinghub.in/)
`;
};

// Generates standard 404 Markdown response for unknown paths
const get404Markdown = (originalUrl) => {
  return `# 404 Not Found

The requested path \`${originalUrl}\` does not exist on TypingHub.in.

## Suggested Navigation
- [TypingHub Homepage](https://typinghub.in/)
- [Agent Guidance (llms.txt)](https://typinghub.in/llms.txt)
- [Full Machine-Readable Directory (llms-full.txt)](https://typinghub.in/llms-full.txt)
- [XML Sitemap](https://typinghub.in/sitemap.xml)
- [Government Typing Tests](https://typinghub.in/typing-test)
- [Courses](https://typinghub.in/courses)
- [Contact Support](https://typinghub.in/contact-us)
`;
};

/**
 * Express middleware handling agent readiness:
 * - Content negotiation: Accept: text/markdown -> returns Markdown with Vary: Accept, Accept-Encoding
 * - Agent-friendly 404s: Unknown paths -> HTTP 404 status code with Markdown body
 * - SPA page serving: Known routes -> serves index.html with Vary: Accept, Accept-Encoding
 */
// Use the same build for route HTML, the 404 shell and static assets in staging.
// The production server continues to use the published build by default.
const createAgentReadinessMiddleware = (buildDir = REACT_BUILD_DIR) => async (req, res, next) => {
  // Let /api, /uploads, /static, and file assets with extensions pass through
  const pathname = req.path;
  if (/^\/(api|uploads)(\/|$)/.test(pathname)) {
    return next();
  }

  // Files with extensions (except .html) should be handled by static middleware
  if (/\.[a-zA-Z0-9]+$/.test(pathname) && !pathname.endsWith('.html')) {
    return next();
  }

  const acceptsMarkdown = Boolean(
    req.headers.accept && req.headers.accept.includes('text/markdown')
  );

  // Bonus: Agent mode view (?mode=agent)
  if (req.query && req.query.mode === 'agent') {
    res.setHeader('Vary', 'Accept, Accept-Encoding');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.status(200).json({
      platform: 'Official TypingHub',
      domain: 'https://typinghub.in',
      version: '1.0.0',
      status: 'ready',
      description: "India's premier touch typing assessment and government exam simulation platform.",
      authentication: {
        type: 'Bearer',
        required_for_public_access: false,
        description: 'Public assessments, courses, and typing tests require no authentication. Candidate account sync uses optional JWT Bearer tokens.'
      },
      api: {
        openapi_json: 'https://typinghub.in/openapi.json',
        openapi_yaml: 'https://typinghub.in/api/openapi.yaml',
        documentation: 'https://typinghub.in/docs',
        catalog: 'https://typinghub.in/.well-known/api-catalog'
      },
      endpoints: [
        { path: '/api/courses', method: 'GET', description: 'List available government exam typing courses with pagination' },
        { path: '/api/health', method: 'GET', description: 'System health check and operational status' },
        { path: '/typing-test', method: 'GET', description: 'Interactive touch typing speed assessment' },
        { path: '/ssc-cgl-test', method: 'GET', description: 'SSC CGL Tier-II DEST CBT practice test' },
        { path: '/rrb-ntpc-test', method: 'GET', description: 'RRB NTPC Typing Skill Test (TST) simulation' }
      ],
      llms: {
        guide: 'https://typinghub.in/llms.txt',
        full_directory: 'https://typinghub.in/llms-full.txt'
      },
      pricing: 'https://typinghub.in/pricing.md',
      sitemap: 'https://typinghub.in/sitemap.xml',
      contact: {
        email: 'support@typinghub.in',
        url: 'https://typinghub.in/contact-us'
      },
      capabilities: [
        'Government CBT exam simulations (SSC CGL, CHSL, RRB NTPC, Supreme Court JCA)',
        'Hindi Remington GAIL and Inscript keyboard layouts',
        'Practice Gross WPM, Net WPM, and KDPH speed metrics',
        'Verifiable digital certificates with tamper-proof QR code',
        'Complete Typing Course: 30 English levels plus Hindi Remington GAIL / Kruti Dev and Inscript tracks'
      ]
    });
  }

  let known;
  try {
    known = await isKnownRoute(pathname);
  } catch (error) {
    // A database outage is temporary, not evidence that an article was deleted.
    return sendLookupUnavailable(res);
  }

  if (!known) {
    // 1. Agent-friendly 404: Real HTTP 404 status (never soft-200)
    res.setHeader('Vary', 'Accept, Accept-Encoding');
    res.status(404);

    if (acceptsMarkdown || !req.headers.accept || !req.headers.accept.includes('text/html')) {
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
      return res.send(get404Markdown(req.originalUrl));
    }

    // For browser requesting HTML for a 404 route:
    // Serve an empty React root so NotFound never hydrates over the homepage.
    const notFoundHtml = getFrontendHtml('/__not-found__', buildDir);
    if (notFoundHtml) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('X-Robots-Tag', 'noindex');
      return res.status(404).send(notFoundHtml.replace(/<link\b(?=[^>]*\brel="canonical")[^>]*>/gi, ''));
    }

    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    return res.status(404).send(get404Markdown(req.originalUrl));
  }

  // 2. Markdown content negotiation on known routes (acceptmarkdown.com)
  if (acceptsMarkdown) {
    res.setHeader('Vary', 'Accept, Accept-Encoding');
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    const md = await getMarkdownForPath(pathname);
    return res.status(200).send(md);
  }

  // 3. Known routes for browsers (HTML)
  res.setHeader('Vary', 'Accept, Accept-Encoding');
  if (/^\/(admin-secret-9382xj|user\/|blog\/preview$|typing-level-practice$|typing-engine-practice$|competition-test$)/.test(pathname)
      || COURSE_APP_PAGE.test(pathname.replace(/\/+$/, ''))
      || /^\/affiliate(\/|$)/.test(pathname)
      // Per-exam live test pages are temporary; /live-typing-test stays indexable.
      || /^\/live-exam\//.test(pathname)
      || pathname === '/request-a-course'
      || pathname === '/admin/affiliate-business') {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  } else if (/^\/admin\/reset-password\//.test(pathname)) {
    // One-time token in the URL: never index it and never keep it in a cache.
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
  } else if (pathname === '/competition-results' || pathname === '/photo-credits'
    || /^\/(docs|developers|api-docs)\/?$/.test(pathname)) {
    // Weekly results are temporary, the photo credits are a thin list and the
    // API docs (three aliases of one page) are for developers and agents, not
    // search: keep them out of the index but follow links.
    res.setHeader('X-Robots-Tag', 'noindex, follow');
  }
  let html = getFrontendHtml(pathname, buildDir);
  if (html) {
    try {
      html = await withBlogArticleHtml(pathname, html);
      html = await withProductHtml(pathname, html);
      if (pathname.replace(/\/+$/, '') === '/typing-course' && html.includes('data-course-offer-slot')) {
        const [courses, coupons] = await Promise.all([publicCourses(), publicCoupons()]);
        html = applyCourseLandingSnapshot(html, courses, coupons);
        // A cached promotion must expire/revalidate before it can be shown again.
        res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
        // A CDN snapshot from yesterday must not advertise a finished sale.
        const untilMidnight = 86400000 - ((Date.now() + 330 * 60_000) % 86400000);
        const remaining = Math.min(untilMidnight, ...coupons.map(c => Date.parse(c.validTo) + 1 - Date.now()));
        const ttl = Math.floor(Math.min(600, remaining / 1000));
        res.setHeader('Cloudflare-CDN-Cache-Control', ttl > 0 ? `public, max-age=${ttl}, must-revalidate` : 'no-store');
      }
      html = applyExamPageSnapshot(html, pathname);
      html = await withGeneralPracticeHtml(html, pathname, res);
      html = await withNormalPracticeHtml(html, pathname, res);
    } catch (error) {
      return sendLookupUnavailable(res);
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  }

  next();
};

module.exports = {
  agentReadinessMiddleware: createAgentReadinessMiddleware(),
  createAgentReadinessMiddleware,
  isKnownRoute,
  get404Markdown,
  getMarkdownForPath,
  getFrontendHtml
};
