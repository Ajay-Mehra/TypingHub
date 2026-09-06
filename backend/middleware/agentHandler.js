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

const REACT_BUILD_DIR = path.resolve(__dirname, '../../react-frontend/build');
const REACT_INDEX_FILE = path.join(REACT_BUILD_DIR, 'index.html');

// Set of exact known frontend routes
const KNOWN_EXACT_ROUTES = new Set([
  '/',
  '/typing-test',
  '/ssc-cgl-test',
  '/ssc-chsl-test',
  '/rrb-ntpc-test',
  '/typing-certificate-test',
  '/junior-court-assistant-test',
  '/junior-assistant-test',
  '/superintendent-test',
  '/kvs-test',
  '/delhi-police-hcm-test',
  '/epfo-ssa-test',
  '/rsmssb-ldc-test',
  '/upsssc-ja-test',
  '/mp-cpct-test',
  '/psssb-clerk-test',
  '/district-court-test',
  '/supreme-court-jca-test',
  '/delhi-high-court-test',
  '/patna-high-court-test',
  '/rajasthan-high-court-test',
  '/punjab-haryana-high-court-test',
  '/mp-high-court-test',
  '/bombay-high-court-test',
  '/exam-wise-test',
  '/create-test',
  '/typing-course-landing',
  '/certificate',
  '/type-gear',
  '/about-us',
  '/declaration',
  '/terms-of-service',
  '/privacy-policy',
  '/refund-policy',
  '/contact-us',
  '/faq',
  '/user/dashboard',
  '/user/profile',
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
  '/my-courses',
  '/cart',
  '/checkout',
  '/order-confirmation',
  '/orders',
  '/products',
  '/blogs',
  '/login',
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
  '/manifest.json'
]);

// Route prefixes that are considered valid SPA patterns
const KNOWN_PREFIX_ROUTES = [
  '/courses/',
  '/products/',
  '/orders/',
  '/certificate/',
  '/live-exam/',
  '/admin/',
  '/static/',
  '/images/'
];

// Helper to determine whether a requested pathname matches a known route
const isKnownRoute = async (pathname) => {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  if (KNOWN_EXACT_ROUTES.has(cleanPath)) {
    return true;
  }

  for (const prefix of KNOWN_PREFIX_ROUTES) {
    if (cleanPath.startsWith(prefix)) {
      return true;
    }
  }

  // Handle dynamic blog routes: /blogs/:slug
  if (cleanPath.startsWith('/blogs/')) {
    const slug = cleanPath.slice('/blogs/'.length).trim();
    if (!slug) return true; // /blogs/ itself
    try {
      const blogExists = await Blog.exists({ slug, status: 'published' });
      return Boolean(blogExists);
    } catch (err) {
      // In case of DB lookup error, assume true to avoid false negative
      return true;
    }
  }

  return false;
};

// Generates Markdown for homepage and core sections
const getMarkdownForPath = async (pathname) => {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  if (cleanPath === '/' || cleanPath === '') {
    return `# Official TypingHub — Government Exam Typing Platform

> https://typinghub.in

TypingHub.in is India's leading touch typing practice and examination CBT simulation platform tailored for government recruitment tests.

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

Browse official courses with full 30-level touch typing and exam-specific mock series:
- **Complete Typing Course**: 30 levels from home row to numpad with verifiable QR certificate.
- **All Courses Access Pass**: Full access to all 20+ govt exam test engines.
- **SSC CGL / CHSL Typing Course**: Exact 15-min and 10-min exam replicas.
- **RRB NTPC Typing Course**: Railway Hindi/English skill tests.
- **Supreme Court JCA Course**: Legal judgments with 3% threshold grading.
- Explore courses: https://typinghub.in/courses
`;
  }

  if (cleanPath.startsWith('/blogs/')) {
    const slug = cleanPath.slice('/blogs/'.length).trim();
    if (slug) {
      try {
        const blog = await Blog.findOne({ slug, status: 'published' }).lean();
        if (blog) {
          return `# ${blog.title}

*Published by ${blog.author || 'TypingHub Team'} on ${new Date(blog.createdAt).toLocaleDateString()}*
*Category: ${blog.category || 'Typing Guide'}*

${blog.summary ? `> ${blog.summary}\n\n` : ''}
${blog.content}

---
- Read online: https://typinghub.in/blogs/${blog.slug}
- All guides: https://typinghub.in/blogs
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
const agentReadinessMiddleware = async (req, res, next) => {
  // Let /api, /uploads, /static, and file assets with extensions pass through
  const pathname = req.path;
  if (pathname.startsWith('/api') || pathname.startsWith('/uploads')) {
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
        'Official Gross WPM, Net WPM, and KDPH speed metrics',
        'Verifiable digital certificates with tamper-proof QR code',
        '30-level touch typing step-by-step curriculum'
      ]
    });
  }

  const known = await isKnownRoute(pathname);

  if (!known) {
    // 1. Agent-friendly 404: Real HTTP 404 status (never soft-200)
    res.setHeader('Vary', 'Accept, Accept-Encoding');
    res.status(404);

    if (acceptsMarkdown || !req.headers.accept || !req.headers.accept.includes('text/html')) {
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
      return res.send(get404Markdown(req.originalUrl));
    }

    // For browser requesting HTML for a 404 route:
    // If React build exists, serve index.html with 404 status so React Router can render NotFound
    if (fs.existsSync(REACT_INDEX_FILE)) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.status(404).sendFile(REACT_INDEX_FILE);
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
  if (fs.existsSync(REACT_INDEX_FILE)) {
    return res.status(200).sendFile(REACT_INDEX_FILE);
  }

  next();
};

module.exports = {
  agentReadinessMiddleware,
  isKnownRoute,
  get404Markdown,
  getMarkdownForPath
};
