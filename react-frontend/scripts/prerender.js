const fs = require('fs');
const { GENERAL_PRACTICE_CATEGORY, GENERAL_PRACTICE_BANK, dailyPassages, practiceDay } = require('../src/utils/generalPracticeSchedule');
const http = require('http');
const path = require('path');
const puppeteer = require('puppeteer');
const { execFileSync } = require('child_process');
const { withRouteAssets, deferSnapshotMain, compactPassageMarkup, withVisiblePassageFallback, minimalPracticeRows } = require('./route-assets');
const { fetchJsonEndpoint } = require('./prerender-fetch');
const {
  applyBlogArticleSnapshot,
  articleSeo,
  blogArticleRoute,
  isSafeBlogSlug
} = require(path.join(__dirname, '../../backend/utils/blogCrawlerHtml'));
const { applyExamPageSnapshot, examUniqueCopy, examPageTitle } = require(path.join(__dirname, '../../backend/utils/examCrawlerHtml'));
const { keywordPages } = require(path.join(__dirname, '../src/data/keywordPages'));
const { applyCourseLandingSnapshot } = require('../../backend/utils/courseLandingHtml');
const { ogImageFor } = require(path.join(__dirname, '../src/data/ogImages'));

// CRA supports BUILD_PATH. Prerender the same staging directory so a deploy
// never has to clear the directory currently being served to visitors.
const FRONTEND_DIR = path.join(__dirname, '..');
const BUILD_DIR = path.resolve(FRONTEND_DIR, process.env.BUILD_PATH || 'build');
const TEMPLATE_PATH = path.join(BUILD_DIR, 'index.html');
// On a busy VPS headless Chrome took longer than Puppeteer's 30-second default
// to start, which failed the 8 Oct 2026 deploy. /dev/shm there is also small, so
// Chrome uses /tmp for shared memory instead.
const BROWSER_LAUNCH = {
  headless: true,
  timeout: 120000,
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
};
let publishedArticles = [];
let publishedCourses = [];
let publishedProducts = [];

if (!fs.existsSync(TEMPLATE_PATH)) {
  console.error(`[Prerender Error] Build template not found at ${TEMPLATE_PATH}. Please run build first.`);
  process.exit(1);
}

let template = fs.readFileSync(TEMPLATE_PATH, 'utf8');
const EMPTY_ROOT = /<div id="root"><\/div>/;
if (!EMPTY_ROOT.test(template)) {
  const shellPath = path.join(BUILD_DIR, 'spa-shell.html');
  if (fs.existsSync(shellPath)) {
    const recovered = fs.readFileSync(shellPath, 'utf8');
    if (EMPTY_ROOT.test(recovered)) template = recovered;
  }
}
if (!EMPTY_ROOT.test(template)) {
  console.error('[Prerender Error] Need an empty #root. Run a fresh production build.');
  process.exit(1);
}
try {
  const revision = execFileSync('git', ['rev-parse', '--short=12', 'HEAD'], {
    cwd: FRONTEND_DIR, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']
  }).trim();
  if (/^[a-f0-9]{12}$/.test(revision) && !template.includes('name="build-revision"')) {
    template = template.replace('</head>', `<meta name="build-revision" content="${revision}"></head>`);
  }
} catch (_) { /* Source archives without .git can still be built. */ }

const pages = {
  'typing-course': {
    title: 'Government Exam Typing Course 2026 — Hindi & English Speed Training | TypingHub',
    description: 'Government Exam Typing Course for SSC CGL, CHSL, RRB NTPC, court and police exams, plus the 30-level Complete Typing Course with speed and accuracy tracking.',
    canonical: 'https://typinghub.in/typing-course'
  },
  'about-us': {
    title: 'About Us — TypingHub | Govt exam typing practice',
    description: 'TypingHub is an independent typing practice site for SSC CGL, CHSL, RRB NTPC, police and court exams, with exam-pattern mocks and QR-verified certificates.',
    canonical: 'https://typinghub.in/about-us'
  },
  'contact-us': {
    title: 'Contact Us — TypingHub.in',
    description: 'Contact TypingHub on Telegram, WhatsApp, or email for typing exam, course, and certificate questions. Support replies within one working day.',
    canonical: 'https://typinghub.in/contact-us'
  },
  'support': {
    title: 'Support TypingHub — Optional UPI contribution | TypingHub',
    description: 'Optional UPI support for TypingHub. Free typing tests, reports and certificates stay free. This is not an exam fee and not a course payment.',
    canonical: 'https://typinghub.in/support'
  },
  'faq': {
    title: 'Frequently Asked Questions (FAQ) — TypingHub.in',
    description: 'Find answers to common questions about typing speeds, backspace rules, government exams, certificates, and mock tests on TypingHub.in.',
    canonical: 'https://typinghub.in/faq'
  },
  'terms-of-service': {
    title: 'Terms of Service — TypingHub.in',
    description: 'Read the official terms and conditions for using the TypingHub.in website, services, mock tests, and certification portal.',
    canonical: 'https://typinghub.in/terms-of-service'
  },
  'privacy-policy': {
    title: 'Privacy Policy — TypingHub.in',
    description: 'Learn how TypingHub.in handles, stores, and protects user data and personal credentials securely.',
    canonical: 'https://typinghub.in/privacy-policy'
  },
  'refund-policy': {
    title: 'Refund & Cancellation Policy — TypingHub',
    description: 'TypingHub refund and cancellation policy for typing courses: the 7-day refund window, eligibility, and processing timelines.',
    canonical: 'https://typinghub.in/refund-policy'
  },
  'declaration': {
    title: 'Declaration & Platform Commitments — TypingHub',
    description: "TypingHub's declaration: independent practice platform, exam-pattern accuracy commitments, fair practice rules and student support.",
    canonical: 'https://typinghub.in/declaration'
  },
  'typegear': {
    title: 'Best Keyboard for SSC Typing Test — TypeGear | TypingHub',
    description: 'Which keyboard SSC typing tests use and what to practise on: full-size keyboards, mice, laptops and study gear for SSC CGL, CHSL and RRB NTPC, budget to premium.',
    canonical: 'https://typinghub.in/typegear'
  },
  'create-test': {
    title: 'Create Custom Typing Test — AI Hindi & English Passage Generator | TypingHub',
    description: 'Create your own Hindi or English typing test. Generate an AI passage on any exam topic or paste your own text, then type it in English or in Hindi on Remington GAIL, Kruti Dev or Inscript, with exam-style scoring.',
    canonical: 'https://typinghub.in/create-test'
  },
  'custom-typing-test': {
    title: 'AI Custom Typing Test Practice — Hindi & English Exam Mock | TypingHub',
    description: 'Practice typing your own Hindi or English passage with a timer, gross and net WPM, detailed mistake analysis, and optional backspace control.',
    canonical: 'https://typinghub.in/custom-typing-test'
  },
  'certificate': {
    title: 'Free Typing Certificate — Earn & Download Verified Certificate | TypingHub',
    description: 'Earn a free typing speed certificate on TypingHub. Complete three qualified tests to unlock a personalised PDF certificate with a QR verification code.',
    canonical: 'https://typinghub.in/certificate'
  },
  'certificate-verification': {
    title: 'Verify Typing Certificate — Public Lookup | TypingHub',
    description: 'Verify any TypingHub typing certificate with its unique code. Check the recorded test date, typing speed and accuracy. Issued by TypingHub, not a government authority.',
    canonical: 'https://typinghub.in/certificate-verification'
  },
  'live-typing-test': {
    title: 'Live Typing Test 2026 — Free Daily Scheduled Exam Mocks (SSC, Court & Police) | TypingHub',
    description: 'Free daily live typing test in fixed IST windows for upcoming exams (SSC, High Court, Railway, Police). Same daily passage, real exam timer, and instant TCS iON Net WPM evaluation.',
    canonical: 'https://typinghub.in/live-typing-test'
  },
  'partners': {
    title: 'Become a TypingHub Partner & Affiliate — TypingHub.in',
    description: 'Join the TypingHub partner programme: share government-exam typing courses with your students or audience and earn commission on every verified sale.',
    canonical: 'https://typinghub.in/partners'
  },
  'ssc-cgl-test': {
    title: 'SSC CGL Typing Test — Free DEST Practice | TypingHub',
    description: 'Free SSC CGL DEST practice in an exam-style layout: a 15-minute timer, real-time speed, Backspace count and error analysis, with references to the official notice.',
    canonical: 'https://typinghub.in/ssc-cgl-test'
  },
  'ssc-chsl-test': {
    title: 'SSC CHSL Typing Test 2026 — Free 10-Min Mock Test (35 WPM English & 30 WPM Hindi) | TypingHub',
    description: 'Free SSC CHSL LDC/JSA typing practice: 10 minutes, 35 WPM English or 30 WPM Hindi in Unicode. Choose Easy, Medium or Hard passages and review practice speed, accuracy and mistakes.',
    canonical: 'https://typinghub.in/ssc-chsl-test'
  },
  'rrb-ntpc-test': {
    title: 'RRB NTPC Typing Test 2026 — Free 10-Min CBTST Mock (Backspace Locked) | TypingHub',
    description: 'Free RRB NTPC CBTST-style practice for applicable CENs: 10 minutes, 30 WPM English / 25 WPM Hindi, no-Backspace practice and Easy-to-Hard passages. Read the 2026 notification update.',
    canonical: 'https://typinghub.in/rrb-ntpc-test'
  },
  'typing-test': {
    title: 'Typing Test Online – Free Hindi & English Speed Test | TypingHub',
    description: 'Free online typing test in English and Hindi (Kruti Dev, Mangal). Pick 1 to 15 minutes and get gross and net WPM, accuracy and a detailed error report.',
    canonical: 'https://typinghub.in/typing-test'
  },
  'hindi-typing-test': {
    title: 'Hindi Typing Test – हिंदी टाइपिंग टेस्ट (Kruti Dev, Mangal, Remington) | TypingHub',
    description: 'Free Hindi typing test with Remington GAIL (Kruti Dev keys) and Inscript layouts in Unicode Mangal. Exam rules for SSC, RRB, CPCT, High Court and police Hindi typing tests.',
    canonical: 'https://typinghub.in/hindi-typing-test'
  },
  'exam-wise-test': {
    title: 'Government Exam Typing Tests — SSC, RRB NTPC, High Court & Police | TypingHub',
    description: 'Free online typing tests for SSC CGL DEST, SSC CHSL, RRB NTPC, Supreme Court JCA, High Court, and Police exams.',
    canonical: 'https://typinghub.in/exam-wise-test'
  },
  'blog': {
    title: 'Typing Tips, SSC/RRB Exam Guides & Speed Hacks — TypingHub Blog',
    description: 'Explore expert typing speed guides, SSC CGL DEST rules, RRB NTPC formulas, Hindi Krutidev/Mangal tutorials, and aspirant success stories on TypingHub Blog.',
    canonical: 'https://typinghub.in/blog'
  },
  'courses/complete-typing-course': {
    title: 'Complete Typing Course — English & Hindi, Zero to Exam-Ready | TypingHub',
    description: 'Learn touch typing from the home row to exam-style mocks: 30 English levels plus Hindi Remington GAIL / Kruti Dev and Inscript tracks, accuracy-first stars, weak-key practice and a TypingHub certificate from a server-scored final level.',
    canonical: 'https://typinghub.in/courses/complete-typing-course'
  },
  'courses/ssc-cgl': {
    title: 'SSC-CGL Typing Course & DEST Mock Tests — TypingHub',
    description: 'SSC CGL DEST typing course: practise the ~2,000 key-depression, 15-minute data entry speed test with exam-style passages and accuracy analytics.',
    canonical: 'https://typinghub.in/courses/ssc-cgl'
  },
  'courses/ssc-chsl': {
    title: 'SSC CHSL LDC/DEO Typing Course & Mock Tests — TypingHub',
    description: 'SSC CHSL typing course for LDC, JSA and DEO aspirants: practise the 35 WPM English / 30 WPM Hindi LDC/JSA standard and the DEO data-entry test.',
    canonical: 'https://typinghub.in/courses/ssc-chsl'
  },
  'courses/rrb-ntpc': {
    title: 'RRB NTPC Typing Course & CBTST Mock Tests — TypingHub',
    description: 'Railway RRB NTPC CBTST typing skill course with 30 WPM English / 25 WPM Hindi exam simulation.',
    canonical: 'https://typinghub.in/courses/rrb-ntpc'
  }
};

const isAllowedPrerenderRequest = (url, origin) => (
  url.startsWith(origin)
  || url.startsWith('data:')
  || url.startsWith('https://fonts.googleapis.com/')
  || url.startsWith('https://fonts.gstatic.com/')
);

// Serve the fetched public catalogue during capture, including when the built
// frontend uses an absolute API URL. Never send browser mutations to production.
const prerenderApiData = (pathname) => {
  if (pathname === '/api/courses') return publishedCourses;
  // The store snapshot lists the live catalogue so crawlers see real products.
  if (pathname === '/api/products') {
    return {
      success: true,
      products: publishedProducts,
      pagination: { currentPage: 1, totalPages: 1, hasNext: false, hasPrev: false, totalProducts: publishedProducts.length }
    };
  }
  if (pathname === '/api/blogs') return { blogs: publishedArticles, total: publishedArticles.length, totalPages: 1 };
  if (pathname.endsWith('/comments')) return { comments: [] };
  const key = pathname.replace(/^\/api\/blogs\/(?:slug\/)?/, '');
  return publishedArticles.find(blog => blog.slug === key || String(blog._id) === key)
    || { blogs: [], success: true, data: [] };
};

// A test page's snapshot shows its real first free passage, so the passage (the
// mobile LCP element) paints with the HTML instead of after main.js; the client
// later renders the same passage at the same size. Course categories answer
// 401/403 and stay empty, as before (the page then shows its built-in passage).
const passageLists = new Map();
const {normalPracticeByCategory} = require('../src/data/normalPracticeProfiles');
const deniedPassageCategories = new Set();
const loadFreePassages = (pathname) => {
  if (!passageLists.has(pathname)) {
    passageLists.set(pathname, (async () => {
      for (const origin of [process.env.PASSAGE_PRERENDER_API, 'http://127.0.0.1:9501', 'https://typinghub.in'].filter(Boolean)) {
        try {
          const response = await fetchJsonEndpoint(`${origin}${pathname}`, `passages ${pathname}`);
          if (!response) continue;
          if (response.status === 401 || response.status === 403) {
            deniedPassageCategories.add(decodeURIComponent(pathname.slice('/api/passages/test/'.length)));
            return [];
          }
          if (!response.ok) continue;
          const data = await response.json();
          if (Array.isArray(data)) {
            const normal = normalPracticeByCategory[decodeURIComponent(pathname.split('/').pop())];
            if(normal && data.length===0){
              const categories=normal.numeric?['Number Typing Test']:normal.languages.map(language=>language==='hindi'?'Hindi Typing Test':'Typing Test');
              const legacy=(await Promise.all(categories.map(category=>loadFreePassages('/api/passages/test/'+encodeURIComponent(category))))).flat();
              return legacy.map(p=>({...p,legacyNormalPractice:true}));
            }
            if (decodeURIComponent(pathname.split('/').pop()) === GENERAL_PRACTICE_CATEGORY && data.length === 0) {
              const legacy = await loadFreePassages('/api/passages/test/Typing%20Test');
              return legacy.map(p => ({ ...p, legacyGeneralPractice: true }));
            }
            return data;
          }
        } catch (error) { console.warn(`[Prerender] Could not load passages ${pathname} from ${origin}: ${error.message}`); }
      }
      return [];
    })());
  }
  return passageLists.get(pathname);
};

const interceptPrerenderRequest = async (request, origin) => {
  const url = new URL(request.url());
  if (url.pathname.startsWith('/api/')) {
    const headers = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': request.headers()['access-control-request-headers'] || 'content-type',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
    if (request.method() === 'OPTIONS') return request.respond({ status: 204, headers });
    let body = request.method() === 'GET' && url.pathname.startsWith('/api/passages/test/')
      ? await loadFreePassages(url.pathname)
      : prerenderApiData(url.pathname);
    // Static capture never creates a real assessment. Its reference passage is
    // public data; this sentinel is not an attempt ID accepted by the backend.
    if(request.method()==='POST'&&url.pathname==='/api/certificates/attempts')body={success:true,attemptId:'public-prerender-reference',protocolVersion:2};
    if(request.method()==='POST'&&/^\/api\/certificates\/attempts\/public-prerender-reference\/stages\/\d\/prepare$/.test(url.pathname)){
      const list=await loadFreePassages('/api/passages/test/Certificate%20Test');
      const content=list[0]?.content||'';
      body={success:true,stage:1,content,contentHash:require('crypto').createHash('sha256').update(content).digest('hex'),rules:{minWpm:30,minAccuracy:95},completed:[],protocolVersion:2};
    }
    return request.respond({ status: 200, headers, contentType: 'application/json', body: JSON.stringify(body) });
  }
  return isAllowedPrerenderRequest(request.url(), origin) ? request.continue() : request.abort();
};

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2'
};

const createStaticServer = () => http.createServer((request, response) => {
  const requestUrl = new URL(request.url || '/', 'http://127.0.0.1');
  let relativePath = decodeURIComponent(requestUrl.pathname).replace(/^\/+/, '');
  if (!relativePath || relativePath.endsWith('/')) relativePath += 'index.html';

  let filePath = path.resolve(BUILD_DIR, relativePath);
  if (!filePath.startsWith(path.resolve(BUILD_DIR))) {
    response.writeHead(403);
    response.end('Forbidden');
    return;
  }

  if (relativePath === 'api' || relativePath.startsWith('api/')) {
    response.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    response.end(JSON.stringify(prerenderApiData(`/${relativePath}`)));
    return;
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    const nestedIndex = path.join(filePath, 'index.html');
    filePath = fs.existsSync(nestedIndex) ? nestedIndex : TEMPLATE_PATH;
  } else if (!fs.existsSync(filePath)) {
    filePath = TEMPLATE_PATH;
  }

  response.writeHead(200, {
    'Content-Type': MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': 'no-store'
  });
  if (filePath === TEMPLATE_PATH) {
    response.end(template);
    return;
  }
  const stream = fs.createReadStream(filePath);
  stream.on('error', () => {
    if (!response.headersSent) {
      response.writeHead(404);
    }
    response.end();
  });
  stream.pipe(response);
});

const listen = (server) => new Promise((resolve, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', () => resolve(server.address()));
});

const closeServer = (server) => new Promise((resolve) => server.close(resolve));

const inlineHomepageStyles = (html) => {
  const mainStylesheetPattern = /<link href="(\/static\/css\/main\.[^"]+\.css)" rel="stylesheet">/;
  const match = html.match(mainStylesheetPattern);
  if (!match) {
    throw new Error('Could not find the compiled main stylesheet in the homepage template.');
  }

  const stylesheetPath = path.join(BUILD_DIR, match[1].replace(/^\//, ''));
  const stylesheet = fs.readFileSync(stylesheetPath, 'utf8').replace(/<\/style/gi, '<\\/style');
  // The inline copy paints the page, so the identical external file no longer
  // blocks rendering: it loads as print and switches to all when it arrives.
  // It stays as the fallback in case the inline block is ever stripped
  // (the historical CSP incident), and <noscript> keeps it for no-JS clients.
  const href = match[1];
  const fallbackLink = `<link href="${href}" rel="stylesheet" media="print" onload="this.media='all'"><noscript><link href="${href}" rel="stylesheet"></noscript>`;
  return {
    html: html.replace(match[0], `${fallbackLink}<style data-homepage-styles>${stylesheet}</style>`),
    bytes: Buffer.byteLength(stylesheet)
  };
};

// The Home snapshot paints without JavaScript, so its bundle and the fallback
// stylesheet only start once the hero text has painted with its font (see
// thAfterPaint in index.html). Starting them with the HTML, or on the first
// frame, let them land before the hero's final paint on slow phones, and
// Lighthouse counts every request begun before LCP towards it. The 1.5 s
// timer covers background tabs, where requestAnimationFrame does not run.
const deferHomepageAssets = (html) => {
  const scriptPattern = /<script defer="defer" src="(\/static\/js\/main\.[^"]+\.js)"><\/script>/;
  const linkPattern = /<link href="(\/static\/css\/main\.[^"]+\.css)" rel="stylesheet" media="print" onload="this\.media='all'">/;
  const script = html.match(scriptPattern);
  const link = html.match(linkPattern);
  if (!script || !link) {
    throw new Error('Could not find the homepage bundle or fallback stylesheet to defer.');
  }
  const loader = `<script>!function(){var d=!1;function g(){if(!d){d=!0;var l=document.createElement("link");l.rel="stylesheet";l.href=${JSON.stringify(link[1])};l.media="print";l.onload=function(){this.media="all"};document.head.appendChild(l);var s=document.createElement("script");s.src=${JSON.stringify(script[1])};document.head.appendChild(s)}}window.thAfterPaint?window.thAfterPaint(g):window.requestAnimationFrame&&requestAnimationFrame(function(){setTimeout(g,0)});setTimeout(g,1500)}()</script>`;
  if (!html.includes('</body>')) {
    throw new Error('Could not find </body> in the homepage HTML.');
  }
  return html
    .replace(script[0], '')
    .replace(link[0], '')
    .replace('</body>', `${loader}</body>`);
};

const loadPublishedArticles = async () => {
  const candidates = [
    process.env.BLOG_PRERENDER_API,
    'http://127.0.0.1:9501/api/blogs?limit=100',
    'https://typinghub.in/api/blogs?limit=100'
  ].filter(Boolean);

  for (const url of candidates) {
    try {
      const response = await fetchJsonEndpoint(url, 'catalog');
      if (!response || !response.ok) {
        console.warn(`[Prerender] ${url} returned ${response?.status || 'no response'}; trying the next article source.`);
        continue;
      }
      const data = await response.json();
      const blogs = Array.isArray(data.blogs) ? data.blogs : [];
      const articles = blogs.filter((blog) => (
        blog
        && isSafeBlogSlug(blog.slug)
        && blog.title
        && blog.content
      ));
      if (articles.length) {
        console.log(`Loaded ${articles.length} published articles from ${url}`);
        return articles;
      }
      console.warn(`[Prerender] ${url} returned no published articles; trying the next source.`);
    } catch (error) {
      console.warn(`[Prerender] Could not load articles from ${url}: ${error.message}`);
    }
  }
  console.warn('[Prerender] No published articles loaded; request-time HTML injection still covers /blog/:slug.');
  return [];
};

const registerArticlePages = (articles) => {
  for (const blog of articles) {
    const route = blogArticleRoute(blog.slug);
    const seo = articleSeo(blog);
    pages[route] = {
      title: `${seo.title} - TypingHub Blog`,
      description: seo.description,
      canonical: `https://typinghub.in/${route}`
    };
  }
};

const loadPublishedCourses = async () => {
  for (const url of [process.env.COURSE_PRERENDER_API, 'http://127.0.0.1:9501/api/courses', 'https://typinghub.in/api/courses'].filter(Boolean)) {
    try {
      const response = await fetchJsonEndpoint(url, 'catalog');
      if (!response || !response.ok) continue;
      const data = await response.json();
      const courses = (Array.isArray(data) ? data : Array.isArray(data.data) ? data.data : [])
        .filter(course => course && course.courseId && course.isActive !== false);
      if (courses.length) {
        console.log(`Loaded ${courses.length} public courses from ${url}`);
        return courses;
      }
    } catch (error) { console.warn(`[Prerender] Could not load courses from ${url}: ${error.message}`); }
  }
  console.warn('[Prerender] Course catalogue unavailable; snapshots will not invent prices.');
  return [];
};

const loadPublishedProducts = async () => {
  for (const url of [process.env.PRODUCT_PRERENDER_API, 'http://127.0.0.1:9501/api/products?limit=100', 'https://typinghub.in/api/products?limit=100'].filter(Boolean)) {
    try {
      const response = await fetchJsonEndpoint(url, 'catalog');
      if (!response || !response.ok) continue;
      const data = await response.json();
      const products = (Array.isArray(data.products) ? data.products : [])
        .filter(product => product && product.slug && product.title && product.isActive !== false);
      if (products.length) {
        console.log(`Loaded ${products.length} store products from ${url}`);
        return products;
      }
    } catch (error) { console.warn(`[Prerender] Could not load store products from ${url}: ${error.message}`); }
  }
  console.warn('[Prerender] Store catalogue unavailable; the TypeGear snapshot will show the guide without products.');
  return [];
};

pages['competition-results'] = {
  title: 'Typing Competition Results & Rankings — TypingHub',
  description: 'Check published TypingHub rankings, speed, accuracy and prize details, and learn how to read a competition result.',
  canonical: 'https://typinghub.in/competition-results'
};
pages['typing-certificate-test'] = {
  title: 'Typing Certificate Test (Stage 1 of 3) | TypingHub',
  description: 'Take three timed TypingHub assessments and record your practice speed and accuracy with a free, verifiable platform certificate.',
  canonical: 'https://typinghub.in/typing-certificate-test'
};

const registerExamPages = () => {
  for (const [route, copy] of Object.entries(examUniqueCopy)) {
    if (!CONTENT_PAGES.some(def => def.route === route)) {
      CONTENT_PAGES.push({ route, pageId: `${route}-page`, heading: '', snippet: copy.whatDiffers[0].slice(0, 60) });
    }
    if (pages[route]) { pages[route].description = copy.description; continue; }
    pages[route] = {
      title: examPageTitle(copy),
      description: copy.description,
      canonical: `https://typinghub.in/${route}`
    };
  }
};

// Keyword landing pages carry their own title, description and h1; the
// snapshot check waits for the page's h1 and one line of its content.
const registerKeywordPages = () => {
  for (const page of keywordPages) {
    pages[page.slug] = { title: page.title, description: page.description, canonical: `https://typinghub.in/${page.slug}` };
    if (!CONTENT_PAGES.some(def => def.route === page.slug)) {
      CONTENT_PAGES.push({ route: page.slug, pageId: `kw-${page.slug}-page`, heading: page.h1, snippet: page.snippet, structuredData: true });
    }
  }
};

// Read the same explicit metadata used by the course components, so crawler
// shells do not retain stale descriptions or omit newly added public courses.
const COURSE_PASSAGE_COUNTS = (() => {
  const source = fs.readFileSync(path.join(FRONTEND_DIR, 'src/utils/coursePassages.ts'), 'utf8');
  const counts = {};
  for (const [, id, en, hi] of source.matchAll(/'([a-z0-9-]+)': \{ en: (\d+), hi: (\d+) \}/g)) counts[id] = Number(en) + Number(hi);
  return counts;
})();
const coursePassageTotal = id => {
  if (!(id in COURSE_PASSAGE_COUNTS)) throw new Error(`prerender: no COURSE_PASSAGES row for ${id}`);
  return `${Math.floor(COURSE_PASSAGE_COUNTS[id] / 10) * 10}+`;
};

const registerCoursePages = () => {
  const directory = path.join(FRONTEND_DIR, 'src/pages/courses');
  for (const filename of fs.readdirSync(directory).filter(name => name.endsWith('Course.tsx'))) {
    const source = fs.readFileSync(path.join(directory, filename), 'utf8');
    // seoDescription may be a template using coursePassageTotal('id'); fill it
    // from the same COURSE_PASSAGES counts the component renders.
    const prop = name => source.match(new RegExp(`${name}="([^"]+)"`))?.[1]
      ?? source.match(new RegExp(`${name}=\\{\`([^\`]+)\`\\}`))?.[1]
        ?.replace(/\$\{coursePassageTotal\('([^']+)'\)\}/g, (_, id) => coursePassageTotal(id));
    const canonicalPath = prop('canonicalPath');
    const courseId = prop('courseId');
    if (!canonicalPath || !courseId || !prop('seoTitle') || !prop('seoDescription')) continue;
    const route = canonicalPath.replace(/^\//, '');
    pages[route] = { title: prop('seoTitle'), description: prop('seoDescription'), canonical: `https://typinghub.in/${route}` };
    if (!CONTENT_PAGES.some(def => def.route === route)) {
      CONTENT_PAGES.push({ route, pageId: `course-${courseId}-page`, heading: '', snippet: 'independent preparation course' });
    }
  }
};

const writeExamPageSnapshots = () => {
  for (const route of Object.keys(examUniqueCopy)) {
    const routeFile = path.join(BUILD_DIR, route, 'index.html');
    const contained = routeFile.startsWith(`${path.resolve(BUILD_DIR)}${path.sep}`);
    if (!contained || !fs.existsSync(routeFile)) {
      console.warn(`[Prerender] Missing metadata shell for /${route}`);
      continue;
    }
    const html = fs.readFileSync(routeFile, 'utf8');
    const next = applyExamPageSnapshot(html, `/${route}`);
    if (next === html) continue;
    fs.writeFileSync(routeFile, next, 'utf8');
    console.log(`Generated unique-copy crawler HTML for /${route}.`);
  }
};

const writeBlogArticleSnapshots = (articles) => {
  for (const blog of articles) {
    const route = blogArticleRoute(blog.slug);
    const routeFile = path.join(BUILD_DIR, route, 'index.html');
    const contained = routeFile.startsWith(`${path.resolve(BUILD_DIR)}${path.sep}`);
    if (!contained || !fs.existsSync(routeFile)) {
      console.warn(`[Prerender] Missing metadata shell for /${route}`);
      continue;
    }
    const html = fs.readFileSync(routeFile, 'utf8');
    const next = applyBlogArticleSnapshot(html, blog, { catalog: articles });
    if (next === html) {
      console.warn(`[Prerender] Skipped article snapshot for /${route}`);
      continue;
    }
    fs.writeFileSync(routeFile, next, 'utf8');
    console.log(`Generated crawler HTML for /${route} (${Buffer.byteLength(blog.content || '')} bytes of source).`);
  }
};

const generateRouteMetadata = () => {
  for (const [route, meta] of Object.entries(pages)) {
    const dirPath = path.join(BUILD_DIR, route);
    fs.mkdirSync(dirPath, { recursive: true });

    let html = template;
    html = html.replace(/<title>.*?<\/title>/i, `<title>${meta.title}</title>`);
    for (const [attribute, name, value] of [
      ['name', 'description', meta.description],
      ['property', 'og:title', meta.title],
      ['property', 'og:description', meta.description],
      ['property', 'og:url', meta.canonical],
      ['name', 'twitter:title', meta.title],
      ['name', 'twitter:description', meta.description],
      ['name', 'twitter:url', meta.canonical],
      // The route's own link-preview image (src/data/ogImages.js).
      ['property', 'og:image', ogImageFor(route)],
      ['name', 'twitter:image', ogImageFor(route)]
    ]) {
      const escaped = value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
      const pattern = new RegExp(`<meta\\b(?=[^>]*\\b${attribute}="${name}")[^>]*>`, 'gi');
      html = html.replace(pattern, `<meta data-rh="true" ${attribute}="${name}" content="${escaped}">`);
    }
    html = html.replace(/<link\b(?=[^>]*\brel="canonical")[^>]*>/i, `<link data-rh="true" rel="canonical" href="${meta.canonical}">`);

    fs.writeFileSync(path.join(dirPath, 'index.html'), html, 'utf8');
    console.log(`Generated metadata shell for: /${route}`);
  }
};

const EXPECTED_HOME_SECTIONS = 12;

const waitForHomepageHeading = async (page, timeout) => {
  try {
    // DOM readiness must not depend on animation frames in a background tab.
    await page.waitForSelector('#root #home-page h1', { timeout });
  } catch (error) {
    const debug = await page.evaluate(() => {
      const root = document.getElementById('root');
      const home = document.getElementById('home-page');
      return {
        readyState: document.readyState,
        hasRoot: Boolean(root),
        hasHome: Boolean(home),
        heading: home?.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim() || '',
        sectionCount: home ? home.querySelectorAll('section').length : 0,
        appError: root?.dataset.appError || '',
        hydrationError: root?.dataset.hydrationError || '',
        body: (document.body?.innerText || '').replace(/\s+/g, ' ').slice(0, 500)
      };
    }).catch(() => ({}));
    throw new Error(`Homepage did not render before prerendering: ${error.message}; ${JSON.stringify(debug)}`);
  }
};

const assertHomepageSectionCount = async (page, expected = EXPECTED_HOME_SECTIONS) => {
  const state = await page.evaluate((count) => {
    const home = document.getElementById('home-page');
    return {
      sectionCount: home ? home.querySelectorAll('section').length : 0,
      heading: home?.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim() || '',
      appError: document.getElementById('root')?.dataset.appError || '',
      expected: count
    };
  }, expected);
  if (state.sectionCount !== expected) {
    throw new Error(
      `Homepage section count mismatch: expected ${expected}, got ${state.sectionCount}. Nested extra <section> tags count here; keep added Home blocks as divs. ${state.appError || ''}`.trim()
    );
  }
};

const prerenderHomepage = async () => {
  const server = createStaticServer();
  let browser;

  try {
    const address = await listen(server);
    const origin = `http://127.0.0.1:${address.port}`;
    browser = await puppeteer.launch(BROWSER_LAUNCH);

    const page = await browser.newPage();
    // Capture the complete desktop tree. The parser-time script in index.html
    // removes the wrapped below-fold block on mobile before first paint, while
    // desktop can hydrate without inserting content and causing a large CLS.
    await page.setViewport({ width: 1365, height: 768, deviceScaleFactor: 1 });
    await page.setRequestInterception(true);
    // Home hydrates its initial React state. Do not bake asynchronously loaded
    // catalogue data into that initial tree; other routes client-render.
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (!url.pathname.startsWith('/api/') && isAllowedPrerenderRequest(request.url(), origin)) request.continue();
      else request.abort();
    });

    await page.goto(`${origin}/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await waitForHomepageHeading(page, 30000);
    await assertHomepageSectionCount(page);

    const snapshot = await page.$eval('#root', (root) => {
      const home = root.querySelector('#home-page');
      if (!home) return { markup: '', heading: '' };

      // A browser-created React tree does not contain the comment markers
      // emitted by ReactDOMServer for successful Suspense boundaries. Restore
      // those standard markers for App and Home's empty lazy-modal boundary.
      // Header/Home/Footer are eager imports, without extra Suspense islands:
      // passive provider updates must not interrupt their initial hydration.
      root.prepend(document.createComment('$'));
      root.append(document.createComment('/$'));
      home.append(document.createComment('$'), document.createComment('/$'));

      return {
        markup: root.innerHTML,
        heading: root.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim() || ''
      };
    });
    const rootMarkup = snapshot.markup.split(origin).join('');
    if (!snapshot.heading.includes('Free Typing Test Practice for Government Exams')) {
      throw new Error('Homepage LCP heading was not found in the prerendered markup.');
    }

    const rootPattern = /<div id="root"><\/div>/;
    if (!rootPattern.test(template)) {
      throw new Error('Could not find the empty #root container in build/index.html.');
    }

    const homepageWithMarkup = template.replace(
      rootPattern,
      `<div id="root" data-prerendered="home">${rootMarkup}</div>`
    );
    const homepage = inlineHomepageStyles(homepageWithMarkup);
    fs.writeFileSync(TEMPLATE_PATH, deferHomepageAssets(homepage.html), 'utf8');
    console.log(`Generated responsive homepage HTML (${Buffer.byteLength(rootMarkup)} bytes) with ${homepage.bytes} bytes of inline first-paint CSS.`);

    // Load the generated file once more to prove that React can attach to the
    // snapshot without discarding it. Also verify both responsive render paths
    // so a future markup change cannot silently break production hydration.
    const createVerificationPage = async (viewport) => {
      const targetPage = await browser.newPage();
      const errors = [];
      targetPage.on('pageerror', (error) => errors.push(error.message));
      await targetPage.setRequestInterception(true);
      targetPage.on('request', (request) => {
        const url = request.url();
        if (url.startsWith(origin) || url.startsWith('data:')) request.continue();
        else request.abort();
      });
      await targetPage.evaluateOnNewDocument(() => {
        window.__typingHubCls = 0;
        window.__typingHubLayoutShifts = [];
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) {
              window.__typingHubCls += entry.value;
              window.__typingHubLayoutShifts.push({
                value: entry.value,
                startTime: entry.startTime,
                sources: (entry.sources || []).map((source) => ({
                  element: source.node
                    ? `${source.node.tagName || ''}#${source.node.id || ''}.${source.node.className || ''}`
                    : 'unknown',
                  previousRect: {
                    x: source.previousRect.x,
                    y: source.previousRect.y,
                    width: source.previousRect.width,
                    height: source.previousRect.height
                  },
                  currentRect: {
                    x: source.currentRect.x,
                    y: source.currentRect.y,
                    width: source.currentRect.width,
                    height: source.currentRect.height
                  }
                }))
              });
            }
          }
        }).observe({ type: 'layout-shift', buffered: true });
      });
      await targetPage.setViewport(viewport);
      return { targetPage, errors };
    };

    // Use independent pages just like Lighthouse's independent mobile and
    // desktop sessions. Resizing one hydrated page intentionally reveals the
    // deferred mobile block and must not contaminate desktop CLS telemetry.
    const mobileVerification = await createVerificationPage({ width: 412, height: 915, deviceScaleFactor: 1 });
    const verificationPage = mobileVerification.targetPage;

    await verificationPage.goto(`${origin}/?prerender-check=mobile`, {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    await verificationPage.waitForFunction(() => (
      document.querySelectorAll('#home-page section').length === 2
      && document.querySelectorAll('.home-deferred-content-marker').length === 1
    ), { timeout: 30000 });
    await new Promise((resolve) => setTimeout(resolve, 250));

    const mobileHydration = await verificationPage.evaluate(() => ({
      hydrationError: document.getElementById('root')?.dataset.hydrationError || '',
      heading: document.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim() || '',
      footerVisibility: getComputedStyle(document.querySelector('footer')).contentVisibility,
      cls: window.__typingHubCls || 0
    }));
    if (mobileHydration.hydrationError || !mobileHydration.heading.includes('Free Typing Test Practice') || mobileHydration.cls > 0.05 || mobileVerification.errors.length > 0) {
      const details = mobileVerification.errors.join('; ')
        || mobileHydration.hydrationError
        || (!mobileHydration.heading.includes('Free Typing Test Practice') ? 'missing heading' : `CLS ${mobileHydration.cls}`);
      throw new Error(`Mobile homepage hydration verification failed: ${details}`);
    }
    if (mobileHydration.footerVisibility !== 'auto') {
      throw new Error(`Mobile homepage footer containment missing: ${mobileHydration.footerVisibility}`);
    }

    // Scrolling must reveal every section and the real footer, not leave a
    // permanently hidden placeholder after the first-paint optimization.
    await verificationPage.$eval('.home-deferred-content-marker', (marker) => marker.scrollIntoView());
    await verificationPage.waitForFunction(() => (
      !document.querySelector('.home-deferred-content-marker')
      && getComputedStyle(document.querySelector('footer')).contentVisibility !== 'hidden'
    ), { timeout: 10000 });
    await assertHomepageSectionCount(verificationPage);
    await verificationPage.$eval('footer', (footer) => footer.scrollIntoView());
    await verificationPage.waitForFunction(() => {
      const link = document.querySelector('footer a[href="/privacy-policy"]');
      return link && link.getBoundingClientRect().height > 0;
    }, { timeout: 10000 });
    const hydErr = await verificationPage.$eval('#root', (root) => root.dataset.hydrationError || '');
    if (hydErr) {
      throw new Error(`Mobile homepage failed hydration after revealing deferred content: ${hydErr}`);
    }

    const desktopVerification = await createVerificationPage({ width: 1365, height: 768, deviceScaleFactor: 1 });
    const desktopPage = desktopVerification.targetPage;
    await desktopPage.goto(`${origin}/?prerender-check=desktop`, {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    await desktopPage.waitForFunction(() => (
      Boolean(document.querySelector('#home-page h1'))
      && document.querySelectorAll('.home-deferred-content-marker').length === 0
    ), { timeout: 30000 });
    await assertHomepageSectionCount(desktopPage);

    await new Promise((resolve) => setTimeout(resolve, 250));
    const desktopHydration = await desktopPage.evaluate(() => ({
      hydrationError: document.getElementById('root')?.dataset.hydrationError || '',
      cls: window.__typingHubCls || 0,
      shifts: window.__typingHubLayoutShifts || []
    }));
    if (desktopHydration.hydrationError || desktopHydration.cls > 0.05 || desktopVerification.errors.length > 0) {
      const details = desktopVerification.errors.join('; ')
        || desktopHydration.hydrationError
        || `desktop CLS ${desktopHydration.cls}: ${JSON.stringify(desktopHydration.shifts.slice(0, 5))}`;
      throw new Error(`Homepage runtime verification failed: ${details}`);
    }
    console.log(`Verified mobile hydration, footer reveal and stable full desktop rendering (CLS ${desktopHydration.cls}).`);
  } finally {
    if (browser) await browser.close();
    if (server.listening) await closeServer(server);
  }
};

const TRUST_PAGES = [
  {
    route: 'about-us',
    pageId: 'about-us-page',
    heading: 'Independent Typing Practice',
    snippet: 'exam-pattern mocks'
  },
  {
    route: 'contact-us',
    pageId: 'cu-page',
    heading: 'Contact Us',
    snippet: 'support@typinghub.in'
  },
  {
    route: 'support',
    pageId: 'support-page',
    heading: 'Support TypingHub',
    snippet: 'Tests stay free'
  },
  {
    route: 'privacy-policy',
    pageId: 'pp-page',
    heading: 'Privacy Policy',
    snippet: 'Google AdSense'
  },
  {
    route: 'terms-of-service',
    pageId: 'tos-page',
    heading: 'Terms of Service',
    snippet: 'practice engines'
  },
  {
    route: 'faq',
    pageId: 'faq-page',
    heading: 'Frequently Asked Questions',
    snippet: 'What is TypingHub.in'
  },
  {
    route: 'declaration',
    pageId: 'declaration-page',
    heading: 'Declaration',
    snippet: 'support@typinghub.in'
  },
  {
    route: 'refund-policy',
    pageId: 'rp-page',
    heading: 'Refund',
    snippet: 'support@typinghub.in'
  },
  {
    route: 'partners',
    pageId: 'partners-page',
    heading: 'Become a TypingHub',
    snippet: 'Commission per sale'
  }
];

const CONTENT_PAGES = [
  {
    route: 'competition-results',
    pageId: 'competition-results-page',
    heading: 'Competition Results',
    snippet: 'How to read your competition result'
  },
  {
    route: 'typing-certificate-test',
    pageId: 'typing-certificate-test-page',
    heading: 'TypingHub Certificate Test',
    snippet: 'How the Certificate Test Works'
  },
  {
    route: 'ssc-cgl-test',
    pageId: 'ssc-cgl-test-page',
    heading: 'SSC CGL DEST',
    snippet: '2000 key depressions'
  },
  {
    route: 'ssc-chsl-test',
    pageId: 'ssc-chsl-test-page',
    heading: 'SSC CHSL Typing Test',
    snippet: '10,500 KDPH'
  },
  {
    route: 'rrb-ntpc-test',
    pageId: 'rrb-ntpc-test-page',
    heading: 'RRB NTPC Typing Test',
    snippet: 'CBTST'
  },
  {
    route: 'typing-test',
    pageId: 'typing-test-page',
    heading: 'Free Online Typing Test',
    snippet: 'Net WPM subtracts'
  },
  {
    route: 'hindi-typing-test',
    pageId: 'hindi-typing-test-page',
    heading: 'Hindi Typing Test',
    snippet: 'Hindi Typing Speed and Layout by Exam'
  },
  {
    route: 'exam-wise-test',
    pageId: 'exam-wise-test-page',
    heading: 'Government Exam Typing Tests',
    snippet: 'SSC CGL DEST'
  },
  {
    route: 'typing-course',
    pageId: 'typing-course-page',
    heading: 'Government Exam Typing Courses',
    snippet: '30-level interactive typing lessons'
  },
  {
    route: 'courses/complete-typing-course',
    pageId: 'complete-typing-course-page',
    heading: 'Complete Typing Course',
    snippet: 'Zero to exam-ready'
  },
  {
    route: 'courses/ssc-cgl',
    pageId: 'course-ssc-cgl-page',
    heading: 'SSC CGL DEST',
    snippet: '2000 key depressions'
  },
  {
    route: 'courses/ssc-chsl',
    pageId: 'course-ssc-chsl-page',
    heading: 'SSC CHSL Typing Test',
    snippet: '10,500 KDPH'
  },
  {
    route: 'courses/rrb-ntpc',
    pageId: 'course-rrb-ntpc-page',
    heading: 'RRB NTPC Typing Test',
    snippet: 'CBTST'
  },
  {
    route: 'blog',
    pageId: 'blog-page',
    heading: 'Exam Guides & Speed Hacks',
    snippet: 'TypingHub Knowledge Hub'
  },
  // Tool pages without a page id: `selector` names the page root (or #root
  // for fragment roots); the snippet must be present before capture.
  {
    route: 'create-test',
    selector: '#root',
    heading: 'Create a Custom Typing Test',
    snippet: 'Custom tests do not issue certificates'
  },
  {
    route: 'certificate',
    selector: '.certificate-page',
    heading: 'Earn Your Verifiable Typing Certificate',
    snippet: 'Anyone can check a certificate is genuine'
  },
  {
    route: 'custom-typing-test',
    selector: '.custom-test-page-wrap',
    heading: 'Custom Typing Test Practice Guide',
    snippet: 'A Practical Guide to Your Custom Typing Session',
    structuredData: true
  },
  {
    route: 'certificate-verification',
    selector: '.certificate-verification-page',
    heading: 'TypingHub Certificate Verification',
    snippet: 'it does not issue one'
  },
  {
    route: 'live-typing-test',
    selector: '#root',
    heading: 'Live Typing Test',
    snippet: 'Know when the next live exam opens'
  },
  {
    route: 'typegear',
    selector: '#typegear-store-page',
    ready: 'h2',
    heading: '',
    snippet: 'Which keyboard is used in the SSC typing test?',
    // Copy the page's FAQ and breadcrumb JSON-LD into the static head so
    // crawlers that do not run JavaScript still read it.
    structuredData: true
  }
];

const attachPageHooks = async (browser, origin, viewport) => {
  const targetPage = await browser.newPage();
  const errors = [];
  const passageFetches = [];
  targetPage.on('pageerror', (error) => errors.push(error.message));
  await targetPage.setRequestInterception(true);
  targetPage.on('request', (request) => {
    const { pathname } = new URL(request.url());
    if (request.method() === 'GET' && pathname.startsWith('/api/passages/test/')) passageFetches.push(pathname);
    interceptPrerenderRequest(request, origin);
  });
  await targetPage.setViewport(viewport);
  return { targetPage, errors, passageFetches };
};

const prerenderCrawlerPages = async (pageDefs) => {
  const server = createStaticServer();
  let browser;

  try {
    const address = await listen(server);
    const origin = `http://127.0.0.1:${address.port}`;
    browser = await puppeteer.launch(BROWSER_LAUNCH);

    const capturePage = async (viewport) => {
      for (let attempt = 0; ; attempt++) {
        try { return await attachPageHooks(browser, origin, viewport); }
        catch (error) {
          // Chrome can lose its startup target session between crawler groups
          // on Windows. Retry only target creation, with a fresh browser;
          // page errors, rendering assertions and navigation failures still fail.
          if (attempt >= 2 || !/Target\.createTarget.*Session with given id not found/i.test(error.message)) throw error;
          console.warn(`[Prerender] Restarting Chrome after target-session failure (${attempt + 1}/2).`);
          await browser.close().catch(() => {});
          browser = await puppeteer.launch(BROWSER_LAUNCH);
        }
      }
    };

    for (const pageDef of pageDefs) {
      const capture = await capturePage({
        width: 1365,
        height: 768,
        deviceScaleFactor: 1
      });
      const page = capture.targetPage;
      await page.goto(`${origin}/${pageDef.route}`, {
        waitUntil: 'domcontentloaded',
        timeout: 60000
      });
      const selector = pageDef.selector || `#${pageDef.pageId}`;
      const ready = pageDef.ready || 'h1';
      try {
        await page.waitForFunction((sel, readySel, snippet, needSnippet) => {
          const root = document.getElementById('root');
          const target = document.querySelector(sel);
          return Boolean(root && target && target.querySelector(readySel)
            && (!needSnippet || (target.textContent || '').includes(snippet)));
        }, { timeout: 60000, polling: 200 }, selector, ready, pageDef.snippet, Boolean(pageDef.selector));
      } catch (error) {
        const debug = await page.evaluate((pageId) => ({
          pageId,
          hasRoot: Boolean(document.getElementById('root')),
          hasPage: Boolean(document.querySelector(pageId)),
          appError: document.getElementById('root')?.dataset.appError || '',
          heading: document.querySelector('h1')?.textContent?.slice(0, 120) || '',
          body: (document.body?.innerText || '').replace(/\s+/g, ' ').slice(0, 240)
        }), selector);
        throw new Error(
          `/${pageDef.route} did not render: ${error.message}; ${JSON.stringify(debug)}; ${capture.errors.join('; ')}`
        );
      }

      if (pageDef.route.startsWith('courses/') && pageDef.route !== 'courses/complete-typing-course') {
        // React can update only a text node when the price arrives; poll the
        // value rather than relying on child/attribute mutation notifications.
        await page.waitForFunction(() => !document.querySelector('.course-enroll-actions')?.textContent.includes('Loading course price'), { timeout: 30000, polling: 100 });
      }
      // A heading can render before the typing hook's fetch effect runs.
      // Give public typing snapshots a chance to discover their category
      // before choosing the reference and embedding its bootstrap data.
      if (!capture.passageFetches.length && !pageDef.route.startsWith('courses/') && pageDef.route !== 'custom-typing-test'
          && await page.evaluate(() => Boolean(document.querySelector('.typing-test-container .sample-text')))) {
        await page.waitForNetworkIdle({ idleTime: 500, timeout: 20000 }).catch(() => {});
      }
      if (capture.passageFetches.length) {
        // Passages now come from the API: let the list (and a Hindi fallback
        // list, fetched after it) arrive and render before the capture.
        await Promise.all(capture.passageFetches.map(loadFreePassages));
        await page.waitForNetworkIdle({ idleTime: 500, timeout: 20000 }).catch(() => {});
        await page.waitForFunction(() => {
          const passage = document.querySelector('.sample-text');
          return !passage || (passage.textContent || '').trim().length > 0;
        }, { timeout: 20000, polling: 100 });
      }
      const snapshot = await page.$eval('#root', (root) => ({
        markup: root.innerHTML,
        visiblePassage: root.querySelector('.sample-text')?.textContent?.trim() || '',
        heading: root.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim() || '',
        text: (root.textContent || '').replace(/\s+/g, ' '),
        // Copy checks below skip the typing passage (exam text, not site claims).
        textWithoutPassage: Array.from(root.childNodes).map((node) => {
          const copy = node.cloneNode(true);
          if (copy.querySelectorAll) copy.querySelectorAll('.sample-text').forEach((p) => p.remove());
          return copy.textContent || '';
        }).join(' ').replace(/\s+/g, ' ')
      }));
      // Images and links built from location.origin point at this temporary
      // prerender server (http://127.0.0.1:<port>); the live page must use
      // its own origin, so keep them relative.
      snapshot.markup = snapshot.markup.split(origin).join('');
      const structuredData = pageDef.structuredData
        ? await page.$$eval('head script[type="application/ld+json"][data-rh]', (nodes) => nodes.map((node) => node.outerHTML))
        : [];
      for (let i = 0; i < structuredData.length; i += 1) structuredData[i] = structuredData[i].split(origin).join('https://typinghub.in');
      if (pageDef.structuredData && !structuredData.length) {
        throw new Error(`/${pageDef.route} rendered no JSON-LD to copy into its static head.`);
      }
      const assets = await page.evaluate(() => ({
        styles: Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
          .map(link => new URL(link.href)).filter(url => url.origin === location.origin).map(url => url.pathname),
        scripts: performance.getEntriesByType('resource')
          .filter(entry => entry.initiatorType === 'script')
          .map(entry => new URL(entry.name)).filter(url => url.origin === location.origin).map(url => url.pathname)
      }));
      // The page's first passage request (its own category). Course passages
      // are paid, so their pages get no hint.
      if (!pageDef.route.startsWith('courses/')) assets.fetches = capture.passageFetches.slice(0, 1);
      if (!snapshot.heading.includes(pageDef.heading)) {
        throw new Error(`/${pageDef.route} heading mismatch: ${snapshot.heading}`);
      }
      if (!snapshot.text.includes(pageDef.snippet)) {
        throw new Error(`/${pageDef.route} is missing crawler text: ${pageDef.snippet}`);
      }
      if (snapshot.textWithoutPassage.includes('50,000')) {
        throw new Error(`/${pageDef.route} still contains unverifiable 50,000 copy.`);
      }

      const routeFile = path.join(BUILD_DIR, pageDef.route, 'index.html');
      let html = fs.readFileSync(routeFile, 'utf8');
      const rootPattern = /<div id="root"><\/div>/;
      if (!rootPattern.test(html)) {
        throw new Error(`/${pageDef.route} metadata shell no longer has an empty #root.`);
      }
      html = html.replace(
        rootPattern,
        `<div id="root" data-prerendered="${pageDef.route}">${snapshot.markup}</div>`
      );
      html = withRouteAssets(html, assets);
      if (pageDef.route === 'typing-course') html = applyCourseLandingSnapshot(html, publishedCourses);
      // Keep the public passage available when React replaces the crawler
      // snapshot. Otherwise the visible text disappears until a second API
      // request finishes, making that later paint the mobile LCP again.
      // Anonymous requests only; paid courses and custom input are excluded.
      if (!pageDef.route.startsWith('courses/') && pageDef.route !== 'custom-typing-test' && capture.passageFetches.length) {
        const loadedCategories = await Promise.all([...new Set(capture.passageFetches)].map(async pathname => {
          const category = decodeURIComponent(pathname.slice('/api/passages/test/'.length));
          const list = await loadFreePassages(pathname);
          const rows = category === GENERAL_PRACTICE_CATEGORY && list.some(p => p.practiceBank === GENERAL_PRACTICE_BANK)
            ? ['english', 'hindi'].flatMap(language => dailyPassages(list.filter(p => p.language === language), practiceDay()))
            : normalPracticeByCategory[category]
              ? minimalPracticeRows(list, normalPracticeByCategory[category].languages, snapshot.visiblePassage)
              : list.slice(0, 100);
          return { category, passages: rows.map(p => ({
            content: p.content,
            ...(typeof p.title === 'string' ? { title: p.title } : {}),
            ...(typeof p.id === 'number' ? { id: p.id } : {}),
            ...(p.contentHash ? { contentHash: p.contentHash } : {}),
            ...(p.difficulty ? { difficulty: p.difficulty } : {}),
            ...(p.language ? { language: p.language } : {}),
            ...(p.practiceBank ? { practiceBank: p.practiceBank } : {}),
            ...(p.practiceRoute ? { practiceRoute: p.practiceRoute } : {}),
            ...(p.legacyGeneralPractice ? { legacyGeneralPractice: true } : {}),
            ...(p.legacyNormalPractice ? { legacyNormalPractice: true } : {}),
            ...(['original-practice','original-fictional','licensed-excerpt'].includes(p.practiceSource) ? { practiceSource: p.practiceSource } : {}),
            ...(p.practiceSource==='licensed-excerpt' ? { source: p.source } : {}),
          }))
        }; }));
        const categories = withVisiblePassageFallback(pageDef.route, loadedCategories, snapshot.visiblePassage, [...deniedPassageCategories]);
        const json = JSON.stringify({ route: `/${pageDef.route}`, categories })
          .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
        html = html.replace('</body>', () => `<script id="th-initial-passages" type="application/json">${json}</script></body>`);
      }
      if (structuredData.length) {
        // Helmet keeps an identical data-rh tag instead of adding a second copy.
        // A function replacement keeps any "$" in the JSON literal.
        html = html.replace('</head>', () => `${structuredData.join('')}</head>`);
      }
      html = deferSnapshotMain(compactPassageMarkup(html));
      fs.writeFileSync(routeFile, html, 'utf8');
      await page.close();

      const verification = await capturePage({
        width: 1365,
        height: 768,
        deviceScaleFactor: 1
      });
      await verification.targetPage.goto(`${origin}/${pageDef.route}?prerender-check=1`, {
        waitUntil: 'domcontentloaded',
        timeout: 60000
      });
      await verification.targetPage.waitForFunction((sel, readySel) => (
        // A snapshot already has this heading. Wait for React ownership,
        // otherwise a delayed runtime could make the static HTML pass alone.
        (() => {
          const node = document.querySelector(sel)?.querySelector(readySel);
          return node && Object.keys(node).some(key => key.startsWith('__reactFiber'));
        })()
      ), { timeout: 60000, polling: 200 }, selector, ready);
      await new Promise((resolve) => setTimeout(resolve, 250));
      const rendered = await verification.targetPage.evaluate((sel, snippet) => ({
        prerendered: document.getElementById('root')?.dataset.prerendered || '',
        heading: document.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim() || '',
        hasSnippet: (document.querySelector(sel)?.textContent || '').includes(snippet),
        jsonLdTypes: Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
          .map((node) => { try { return JSON.parse(node.textContent)['@type']; } catch (error) { return 'invalid'; } })
      }), selector, pageDef.snippet);
      const duplicateJsonLd = rendered.jsonLdTypes.length !== new Set(rendered.jsonLdTypes).size
        || rendered.jsonLdTypes.includes('invalid');
      if (
        rendered.prerendered !== pageDef.route
        || !rendered.heading.includes(pageDef.heading)
        || !rendered.hasSnippet
        || duplicateJsonLd
        || verification.errors.length > 0
      ) {
        throw new Error(
          `/${pageDef.route} failed after JavaScript load: ${
            verification.errors.join('; ') || JSON.stringify(rendered)
          }`
        );
      }
      await verification.targetPage.close();
      console.log(`Generated crawler HTML for /${pageDef.route} (${Buffer.byteLength(snapshot.markup)} bytes).`);
    }
  } finally {
    if (browser) await browser.close();
    if (server.listening) await closeServer(server);
  }
};

const prerenderBlogAssets = async (articles) => {
  if (!articles.length) return;
  const server = createStaticServer();
  let browser;
  try {
    const address = await listen(server);
    const origin = `http://127.0.0.1:${address.port}`;
    browser = await puppeteer.launch(BROWSER_LAUNCH);
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewport({ width: 1365, height: 768 });
    await page.setRequestInterception(true);
    page.on('request', request => interceptPrerenderRequest(request, origin));
    await page.goto(`${origin}/blog/${articles[0].slug}`, { waitUntil: 'networkidle0', timeout: 60000 });
    await page.waitForSelector('.ind-cover-box, .ind-article-body', { timeout: 60000 });
    if (errors.length) throw new Error(`Blog asset capture: ${errors.join('; ')}`);
    const assets = await page.evaluate(() => ({
      styles: Array.from(document.querySelectorAll('link[rel="stylesheet"]')).map(link => new URL(link.href))
        .filter(url => url.origin === location.origin).map(url => url.pathname),
      scripts: performance.getEntriesByType('resource').filter(entry => entry.initiatorType === 'script')
        .map(entry => new URL(entry.name)).filter(url => url.origin === location.origin).map(url => url.pathname)
    }));
    fs.writeFileSync(path.join(BUILD_DIR, 'blog-route-assets.json'), JSON.stringify(assets));
    for (const article of articles) {
      const file = path.join(BUILD_DIR, blogArticleRoute(article.slug), 'index.html');
      fs.writeFileSync(file, withRouteAssets(fs.readFileSync(file, 'utf8'), assets));
    }
    console.log(`Published blog stylesheet and script hints for ${articles.length} articles.`);
  } finally {
    if (browser) await browser.close();
    if (server.listening) await closeServer(server);
  }
};

const main = async () => {
  console.log('=== Starting SEO pre-rendering ===');
  // Keep spa-shell on an empty root. Trust and main content pages receive
  // their own React snapshot after the homepage is captured. Article bodies
  // come from the published catalog. Remaining exam URLs receive unique
  // copy after those snapshots so puppeteer pages are not overwritten.
  // Those snapshots are for crawlers; the client does not hydrate them.
  const articles = await loadPublishedArticles();
  publishedArticles = articles;
  publishedCourses = await loadPublishedCourses();
  publishedProducts = await loadPublishedProducts();
  registerArticlePages(articles);
  registerExamPages();
  registerCoursePages();
  registerKeywordPages();
  // A resumed prerender must start from the recovered empty template, not the
  // previous Home snapshot with its existing Suspense/hydration markers.
  fs.writeFileSync(TEMPLATE_PATH, template, 'utf8');
  fs.writeFileSync(path.join(BUILD_DIR, 'spa-shell.html'), template, 'utf8');
  generateRouteMetadata();
  writeBlogArticleSnapshots(articles);
  await prerenderHomepage();
  await prerenderCrawlerPages(TRUST_PAGES);
  await prerenderCrawlerPages(CONTENT_PAGES);
  writeExamPageSnapshots();
  await prerenderBlogAssets(articles);
  console.log('=== Pre-rendering completed successfully ===');
};

main().catch((error) => {
  console.error('[Prerender Error]', error);
  process.exit(1);
});
