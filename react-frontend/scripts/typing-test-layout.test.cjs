// Run after prerender with the same BUILD_PATH. Exercise the built page without
// live ad requests, a student account, or any writes to the API.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const puppeteer = require('puppeteer');
const build = path.resolve(__dirname, '..', process.env.BUILD_PATH || 'build');
const origin = 'http://127.0.0.1:39751';
const types = {
  '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2',
  '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml',
};

async function respond(request, route, html, categories) {
  const url = new URL(request.url());
  if (url.pathname.startsWith('/api/')) {
    const bank = categories.find(c => url.pathname === '/api/passages/test/' + encodeURIComponent(c.category));
    return request.respond({
      contentType: 'application/json',
      headers: {
        'access-control-allow-origin': origin, 'access-control-allow-credentials': 'true',
        'access-control-allow-methods': 'GET,OPTIONS',
        'access-control-allow-headers': request.headers()['access-control-request-headers'] || 'content-type',
      },
      body: JSON.stringify(bank?.passages || []),
    });
  }
  if (url.origin !== origin) return request.abort();
  if (url.pathname === route) return request.respond({ contentType: 'text/html; charset=utf-8', body: html });
  const file = path.resolve(build, '.' + url.pathname);
  if (!file.startsWith(build + path.sep) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
    return request.abort();
  }
  return request.respond({
    contentType: types[path.extname(file)] || 'application/octet-stream',
    body: fs.readFileSync(file),
  });
}

async function check(browser, width, route) {
  const html = fs.readFileSync(path.join(build, route, 'index.html'), 'utf8');
  const bootstrap = html.match(/<script id="th-initial-passages"[^>]*>(.*?)<\/script>/s);
  assert(bootstrap, 'Expected prerendered passages for ' + route);
  const { categories } = JSON.parse(bootstrap[1]);
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const mobile = width <= 900;
  await page.setViewport({ width, height: 850, isMobile: mobile, hasTouch: mobile });
  await page.setRequestInterception(true);
  page.on('request', request => respond(request, route, html, categories));
  await page.goto(origin + route, { waitUntil: 'networkidle0', timeout: 60000 });
  await page.waitForFunction(() => document.querySelector('.sample-text')?.textContent.trim());
  const selector = '.typing-test-page .tt-inner > .tt-section';
  const result = await page.evaluate(selector => {
    const sections = [...document.querySelectorAll(selector)];
    return {
      ids: sections.map(s => s.getAttribute('aria-labelledby')),
      visibility: sections.map(s => getComputedStyle(s).contentVisibility),
      footer: getComputedStyle(document.querySelector('footer')).contentVisibility,
      nestedAds: document.querySelectorAll(selector + ' .th-ad-slot').length,
      engine: getComputedStyle(document.querySelector('.typing-test-container')).contentVisibility,
      zoomSize: document.querySelector('.typing-test-container').style.getPropertyValue('--th-exam-text'),
      overflow: document.documentElement.scrollWidth - innerWidth,
      canonical: document.querySelector('link[rel="canonical"]').href,
      headings: document.querySelectorAll('h1').length,
    };
  }, selector);
  assert.equal(result.headings, 1);
  assert.equal(result.canonical, 'https://typinghub.in' + route);
  assert.equal(result.overflow, 0);
  assert.equal(result.nestedAds, 0);
  assert.equal(result.engine, 'visible');
  assert.equal(Boolean(result.zoomSize), !mobile);
  assert(result.ids.includes(route === '/typing-test' ? 'tt-guides-heading' : 'mg-vowels'));
  const policy = mobile ? 'auto' : 'visible';
  assert(result.visibility.every(value => value === policy));
  assert.equal(result.footer, policy);
  if (route === '/typing-test') {
    await checkTyping(page);
  }
  await checkGuide(page, result.ids, route);
  assert.deepEqual(errors, []);
  await page.close();
  console.log('PASS', route, width, 'px:', result.ids.length, 'sections, FAQ and footer');
}

async function checkTyping(page) {
  await page.click('textarea');
  await page.keyboard.type('practicx', { delay: 50 });
  await page.keyboard.press('Backspace');
  await page.keyboard.type('e');
  assert.equal(await page.$eval('textarea', el => el.value), 'practice');
  await page.$eval('textarea', el => el.blur());
}

async function checkGuide(page, ids, route) {
  for (const id of [...ids, 'site-footer']) {
    const item = await page.$('#' + id);
    assert(item, 'Missing ' + id);
    // A newly visible card can change the offset of the following heading.
    // Bring it back into view if the estimated height has just been replaced.
    await page.waitForFunction(el => {
      const rect = el.getBoundingClientRect();
      if (rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight && el.innerText.trim()) return true;
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
      return false;
    }, { timeout: 15000 }, item).catch(error => { throw new Error('Cannot reach ' + id, { cause: error }); });
  }
  if (route === '/typing-test') {
    assert.equal(await page.$$eval('section[aria-labelledby="tt-guides-heading"] a[href^="/blog/"]', a => a.length), 4);
  }
  const faq = '.th-faq-item';
  const wasOpen = await page.$eval(faq, el => el.open);
  const summary = await page.$(faq + ' summary');
  await summary.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  // Chromium before 128 reports unscaled DOM rects on zoomed desktop pages.
  // Check which element the pointer will actually hit before clicking.
  const target = await page.waitForFunction(el => {
    const box = el.getBoundingClientRect();
    const zoom = parseFloat(getComputedStyle(document.querySelector('.typing-test-page')).zoom);
    for (const scale of [1, zoom]) {
      const x = (box.left + box.width / 2) * scale;
      const y = (box.top + box.height / 2) * scale;
      if (el.contains(document.elementFromPoint(x, y))) return { x, y };
    }
    return false;
  }, { timeout: 15000 }, summary);
  const { x, y } = await target.jsonValue();
  await page.mouse.click(x, y);
  await page.waitForFunction((q, old) => document.querySelector(q).open !== old, { timeout: 5000 }, faq, wasOpen);
  await summary.focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction((q, old) => document.querySelector(q).open === old, { timeout: 5000 }, faq, wasOpen);
}

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: [
    '--no-sandbox', '--disable-background-networking', '--host-resolver-rules=MAP * ~NOTFOUND',
  ] });
  try {
    for (const route of ['/typing-test', '/mangal-typing-test']) {
      for (const width of [390, 1365]) await check(browser, width, route);
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
