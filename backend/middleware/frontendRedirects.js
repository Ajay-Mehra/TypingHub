// Keep document URLs consistent with React Router and the XML sitemaps.
// Only GET/HEAD document requests are normalized; API and asset paths are untouched.
const LEGACY_PATHS = {
  '/home': '/',
  '/index.html': '/',
  '/about-us.html': '/about-us',
  '/create-test.html': '/create-test',
  '/create-test/testing': '/create-test',
  '/privacy-policy/typing-course-landing.html': '/typing-course',
  '/typing-course-landing': '/typing-course',
  '/courses': '/typing-course',
  '/courses/banking-exams': '/courses/banking-exam',
  '/type-gear': '/typegear',
  '/typing-essential': '/typegear',
  '/products': '/typegear',
  '/blogs': '/blog',
  '/kvs-test': '/kvs-nvs-test',
  '/upsssc-ja-test': '/upsssc-junior-assistant-test',
  // One card per exam (18 Oct 2026): the general JCA page merged into SCI JCA.
  '/junior-court-assistant-test': '/supreme-court-jca-test',
  '/cpct-typing-test': '/mp-cpct-test',
  '/mangal-to-kruti-dev-converter': '/unicode-to-kruti-dev-converter',
  '/mangal-to-kruti': '/unicode-to-kruti-dev-converter',
  '/kruti-dev-to-mangal-converter': '/kruti-dev-to-unicode-converter',
  '/kruti-to-mangal': '/kruti-dev-to-unicode-converter',
  '/dashboard': '/user/dashboard',
  '/faqs': '/faq'
};

const canonicalPath = (pathname) => {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (Object.prototype.hasOwnProperty.call(LEGACY_PATHS, clean)) return LEGACY_PATHS[clean];
  if (clean.startsWith('/blogs/')) return `/blog/${clean.slice(7)}`;
  if (clean.startsWith('/product/')) return `/products/${clean.slice(9)}`;
  if (clean.startsWith('/typegear/product/')) return `/products/${clean.slice(18)}`;
  return clean;
};

const frontendRedirects = (req, res, next) => {
  if (!['GET', 'HEAD'].includes(req.method)
      || /^\/(api|uploads|static|images|fonts|\.well-known)(\/|$)/.test(req.path)) return next();
  const target = canonicalPath(req.path);
  // Never turn a protocol-relative path into an external redirect.
  if (target.startsWith('//') || /[\\\r\n]/.test(target)) return next();
  if (target !== req.path) {
    const queryIndex = req.originalUrl.indexOf('?');
    const query = queryIndex >= 0 ? req.originalUrl.slice(queryIndex) : '';
    return res.redirect(301, `${target}${query}`);
  }
  return next();
};

const createFrontendAssets = (buildDir) => {
  const assets = require('express').static(buildDir, {
    maxAge: '1d', index: false, redirect: false,
    // Files named with a content hash (fonts/ui/inter-latin.3100e775e8.woff2)
    // never change in place, so browsers may keep them for a year.
    setHeaders: (res, filePath) => {
      if (/\.[0-9a-f]{8,}\.(woff2?|ttf|webp|png|jpe?g|svg)$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
    }
  });
  return (req, res, next) => {
    // HTML must go through route recognition, canonical handling and real 404s.
    if (/\.html$/i.test(req.path)) return next();
    return assets(req, res, next);
  };
};

module.exports = { frontendRedirects, canonicalPath, createFrontendAssets };
