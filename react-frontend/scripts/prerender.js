const fs = require('fs');
const http = require('http');
const path = require('path');
const puppeteer = require('puppeteer');

const BUILD_DIR = path.join(__dirname, '..', 'build');
const TEMPLATE_PATH = path.join(BUILD_DIR, 'index.html');

if (!fs.existsSync(TEMPLATE_PATH)) {
  console.error(`[Prerender Error] Build template not found at ${TEMPLATE_PATH}. Please run build first.`);
  process.exit(1);
}

const template = fs.readFileSync(TEMPLATE_PATH, 'utf8');

const pages = {
  'typing-course': {
    title: 'Complete Touch Typing Course | TypingHub.in',
    description: 'Master touch typing in 30 days. Level-by-level typing course with real-time accuracy and speed tracking designed for beginners and government exam students.',
    canonical: 'https://typinghub.in/typing-course/'
  },
  'about-us': {
    title: 'About Us — TypingHub.in',
    description: 'Learn about TypingHub.in, the leading platform providing state-of-the-art touch typing resources, expert guides, and mock tests for government exam preparation.',
    canonical: 'https://typinghub.in/about-us/'
  },
  'contact-us': {
    title: 'Contact Us — TypingHub.in',
    description: 'Have questions or need assistance? Get in touch with the TypingHub.in support team. We are here to help you solve typing exam queries and technical issues.',
    canonical: 'https://typinghub.in/contact-us/'
  },
  'faq': {
    title: 'Frequently Asked Questions (FAQ) — TypingHub.in',
    description: 'Find answers to common questions about typing speeds, backspace rules, government exams, certificates, and mock tests on TypingHub.in.',
    canonical: 'https://typinghub.in/faq/'
  },
  'terms-of-service': {
    title: 'Terms of Service — TypingHub.in',
    description: 'Read the official terms and conditions for using the TypingHub.in website, services, mock tests, and certification portal.',
    canonical: 'https://typinghub.in/terms-of-service/'
  },
  'privacy-policy': {
    title: 'Privacy Policy — TypingHub.in',
    description: 'Learn how TypingHub.in handles, stores, and protects user data and personal credentials securely.',
    canonical: 'https://typinghub.in/privacy-policy/'
  },
  'refund-policy': {
    title: 'Refund Policy — TypingHub.in',
    description: 'Review the refund policies for premium typing course packages and verified typing test certification orders on TypingHub.in.',
    canonical: 'https://typinghub.in/refund-policy/'
  },
  'typegear': {
    title: 'TypeGear Store — TypingHub.in',
    description: 'Explore and buy premium keyboard accessories, keycaps, mechanical switches, and ergonomics typing gears on TypingHub.in.',
    canonical: 'https://typinghub.in/typegear/'
  },
  'ssc-cgl-test': {
    title: 'SSC CGL DEST Mock Test Practice — TypingHub.in',
    description: 'Free online SSC CGL DEST typing tests with official layout, real-time WPM calculation, backspace count, and exam-standard evaluation rules.',
    canonical: 'https://typinghub.in/ssc-cgl-test/'
  },
  'ssc-chsl-test': {
    title: 'SSC CHSL Typing Test Mock Practice — TypingHub.in',
    description: 'Practice SSC CHSL typing mock test with actual layout, evaluation rules, and standard speed parameters.',
    canonical: 'https://typinghub.in/ssc-chsl-test/'
  },
  'rrb-ntpc-test': {
    title: 'RRB NTPC TST Mock Test Practice — TypingHub.in',
    description: 'Prepare for RRB NTPC typing skill test with simulated exam keyboard engine and high-standard practice passages.',
    canonical: 'https://typinghub.in/rrb-ntpc-test/'
  }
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

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = TEMPLATE_PATH;
  }

  response.writeHead(200, {
    'Content-Type': MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': 'no-store'
  });
  fs.createReadStream(filePath).pipe(response);
});

const listen = (server) => new Promise((resolve, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', () => resolve(server.address()));
});

const closeServer = (server) => new Promise((resolve) => server.close(resolve));

const generateRouteMetadata = () => {
  for (const [route, meta] of Object.entries(pages)) {
    const dirPath = path.join(BUILD_DIR, route);
    fs.mkdirSync(dirPath, { recursive: true });

    let html = template;
    html = html.replace(/<title>.*?<\/title>/i, `<title>${meta.title}</title>`);
    html = html.replace(/<meta property="og:title" content=".*?"/gi, `<meta property="og:title" content="${meta.title}"`);
    html = html.replace(/<meta property="twitter:title" content=".*?"/gi, `<meta property="twitter:title" content="${meta.title}"`);
    html = html.replace(/<meta\s+name="description"\s+content=".*?"/i, `<meta name="description" content="${meta.description}"`);
    html = html.replace(/<meta property="og:description" content=".*?"/gi, `<meta property="og:description" content="${meta.description}"`);
    html = html.replace(/<meta property="twitter:description" content=".*?"/gi, `<meta property="twitter:description" content="${meta.description}"`);
    html = html.replace(/<link rel="canonical" href=".*?"/i, `<link rel="canonical" href="${meta.canonical}"`);

    fs.writeFileSync(path.join(dirPath, 'index.html'), html, 'utf8');
    console.log(`Generated metadata shell for: /${route}`);
  }
};

const prerenderHomepage = async () => {
  const server = createStaticServer();
  let browser;

  try {
    const address = await listen(server);
    const origin = `http://127.0.0.1:${address.port}`;
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 1 });
    await page.setRequestInterception(true);
    page.on('request', (request) => {
      const url = request.url();
      if (url.startsWith(origin) || url.startsWith('data:')) request.continue();
      else request.abort();
    });

    await page.goto(`${origin}/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => {
      const root = document.getElementById('root');
      const home = document.getElementById('home-page');
      return Boolean(root && home && home.querySelector('h1') && home.querySelectorAll(':scope > section').length === 2);
    }, { timeout: 30000 });

    const snapshot = await page.$eval('#root', (root) => {
      const home = root.querySelector('#home-page');
      if (!home) return { markup: '', heading: '' };

      // A browser-created React tree does not contain the comment markers
      // emitted by ReactDOMServer for successful Suspense boundaries. Restore
      // those standard markers for the outer App boundary and Home's empty
      // lazy-modal boundary so hydrateRoot can attach without replacing DOM.
      root.prepend(document.createComment('$'));
      root.append(document.createComment('/$'));
      home.append(document.createComment('$'), document.createComment('/$'));

      return {
        markup: root.innerHTML,
        heading: root.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim() || ''
      };
    });
    const rootMarkup = snapshot.markup;
    if (!snapshot.heading.includes('Free Typing Test Practice for Government Exams')) {
      throw new Error('Homepage LCP heading was not found in the prerendered markup.');
    }

    const rootPattern = /<div id="root"><\/div>/;
    if (!rootPattern.test(template)) {
      throw new Error('Could not find the empty #root container in build/index.html.');
    }

    const homepage = template.replace(
      rootPattern,
      `<div id="root" data-prerendered="home">${rootMarkup}</div>`
    );
    fs.writeFileSync(TEMPLATE_PATH, homepage, 'utf8');
    console.log(`Generated mobile-critical homepage HTML (${Buffer.byteLength(rootMarkup)} bytes).`);

    // Load the generated file once more to prove that React can attach to the
    // snapshot without discarding it. Also verify both responsive render paths
    // so a future markup change cannot silently break production hydration.
    const verificationPage = await browser.newPage();
    const runtimeErrors = [];
    verificationPage.on('pageerror', (error) => runtimeErrors.push(error.message));
    await verificationPage.setRequestInterception(true);
    verificationPage.on('request', (request) => {
      const url = request.url();
      if (url.startsWith(origin) || url.startsWith('data:')) request.continue();
      else request.abort();
    });

    await verificationPage.setViewport({ width: 412, height: 915, deviceScaleFactor: 1 });
    await verificationPage.goto(`${origin}/?prerender-check=mobile`, {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    await verificationPage.waitForFunction(() => (
      document.querySelectorAll('#home-page > section').length === 2
      && document.querySelectorAll('.home-deferred-content-marker').length === 1
    ), { timeout: 30000 });
    await new Promise((resolve) => setTimeout(resolve, 250));

    const mobileHydration = await verificationPage.evaluate(() => ({
      hydrationError: document.getElementById('root')?.dataset.hydrationError || '',
      heading: document.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim() || ''
    }));
    if (mobileHydration.hydrationError || !mobileHydration.heading.includes('Free Typing Test Practice')) {
      throw new Error(`Mobile homepage hydration verification failed: ${mobileHydration.hydrationError || 'missing heading'}`);
    }

    await verificationPage.setViewport({ width: 1365, height: 768, deviceScaleFactor: 1 });
    await verificationPage.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
    await verificationPage.waitForFunction(() => (
      document.querySelectorAll('#home-page > section').length === 12
      && document.querySelectorAll('.home-deferred-content-marker').length === 0
    ), { timeout: 30000 });

    const desktopHydrationError = await verificationPage.evaluate(() => (
      document.getElementById('root')?.dataset.hydrationError || ''
    ));
    if (desktopHydrationError || runtimeErrors.length > 0) {
      throw new Error(`Homepage runtime verification failed: ${runtimeErrors.join('; ') || desktopHydrationError}`);
    }
    console.log('Verified exact mobile hydration and full desktop rendering.');
  } finally {
    if (browser) await browser.close();
    if (server.listening) await closeServer(server);
  }
};

const main = async () => {
  console.log('=== Starting SEO pre-rendering ===');
  // Route-specific files intentionally keep an empty root because each route
  // has a different React tree. Generate them before inserting homepage HTML.
  generateRouteMetadata();
  await prerenderHomepage();
  console.log('=== Pre-rendering completed successfully ===');
};

main().catch((error) => {
  console.error('[Prerender Error]', error);
  process.exit(1);
});
