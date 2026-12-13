// Production bundles + request-time HTML, delayed local API fixtures only.
// This measures lab startup/scrolling and catches visible snapshot replacement.
// It is deliberately not a CrUX/field pass or a real-ad fill measurement.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const puppeteer = require('puppeteer');
const { applyCourseLandingSnapshot } = require('../../backend/utils/courseLandingHtml');
const { applyBlogArticleSnapshot } = require('../../backend/utils/blogCrawlerHtml');
const { withRouteAssets, deferSnapshotMain } = require('./route-assets');
const { withPublicBootstrap } = require('../src/utils/publicPageBootstrap');
const frontend = path.resolve(__dirname, '..');
const build = path.resolve(frontend, process.env.BUILD_PATH || 'build');
const baseline = process.argv.includes('--baseline');
const courses = [
  { _id: 'course-complete', courseId: 'complete-typing-course', title: 'Complete Typing Course', discountedPrice: 199, originalPrice: 399, validityMonths: 6, category: 'General', features: [], isActive: true, featured: true },
  { _id: 'course-all', courseId: 'all-courses-access', title: 'All Courses Access Pass', discountedPrice: 349, originalPrice: 799, validityMonths: 12, category: 'General', features: [], isActive: true, featured: true },
  { _id: 'course-cgl', courseId: 'ssc-cgl', title: 'SSC CGL Typing Course', discountedPrice: 79, originalPrice: 199, validityMonths: 6, category: 'SSC', features: [], isActive: true, featured: true }
];
for (const id of ['ssc-chsl', 'rrb-ntpc', 'supreme-court-jca', 'delhi-high-court', 'csir-jsa']) {
  courses.push({ ...courses[2], _id: `course-${id}`, courseId: id, title: `${id.toUpperCase()} Typing Course`, featured: ['ssc-chsl', 'rrb-ntpc'].includes(id) });
}
const coupons = process.env.CWV_WITHOUT_OFFER ? [] : [{ _id: 'local-coupon', code: 'XMAS15', discountType: 'percentage', discountValue: 15, appliesTo: ['all'], validTo: new Date(Date.now() + 7 * 86400000).toISOString() }];
const article = { _id: 'local-article', slug: 'cwv-local-article', title: 'A steady routine for typing practice', content: '<h2>Daily practice</h2><p>Keep a steady pace and focus on accurate words. Review the result before your next attempt.</p>'.repeat(16), image: '/images/og/home.jpg', category: 'typing-tips', createdAt: '2026-12-01', updatedAt: '2026-12-01', readTime: 4, author: 'TypingHub Editorial', views: 0, likes: 0 };
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const requests = [];
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function apiFixture(route) {
  if (route === '/api/courses') { await pause(850); return courses; }
  if (route.includes('/coupons/active')) { await pause(850); return coupons; }
  if (route === '/api/blogs/slug/cwv-local-article' || route === '/api/blogs/local-article') { await pause(850); return article; }
  if (route === '/api/blogs/catalog' || route === '/api/blogs') { await pause(850); return { blogs: [article] }; }
  if (route.endsWith('/view')) return { views: 1 };
  if (route.endsWith('/comments')) return { comments: [] };
  if (route.includes('/normal-practice/') || route.includes('/general-practice/')) return { passages: [] };
  if (route === '/api/competition/status') return { isCompetitionActive: false, isRegistrationActive: false };
  // Keep each route's embedded public reference. An access/network failure
  // must retain that own-route reference instead of introducing a fixture bank.
  if (route.startsWith('/api/passages/')) return null;
  return [];
}

(async () => {
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    requests.push({ path: url.pathname, method: req.method });
    if (url.pathname.startsWith('/api/')) {
      const route = url.pathname;
      let data = [];
      if (route === '/api/courses') { await pause(850); data = courses; }
      else if (route.includes('/coupons/active')) { await pause(850); data = coupons; }
      else if (route === '/api/blogs/slug/cwv-local-article' || route === '/api/blogs/local-article') { await pause(850); data = article; }
      else if (route === '/api/blogs/catalog' || route === '/api/blogs') { await pause(850); data = { blogs: [article] }; }
      else if (route.endsWith('/view')) data = { views: 1 };
      else if (route.endsWith('/comments')) data = { comments: [] };
      else if (route.includes('/normal-practice/') || route.includes('/general-practice/')) data = { passages: [] };
      else if (route === '/api/competition/status') data = { isCompetitionActive: false, isRegistrationActive: false };
      res.setHeader('Content-Type', 'application/json'); return res.end(JSON.stringify(data));
    }
    const target = path.resolve(build, `.${decodeURIComponent(url.pathname)}`);
    if (target !== build && !target.startsWith(`${build}${path.sep}`)) { res.writeHead(400); return res.end(); }
    if (fs.existsSync(target) && fs.statSync(target).isFile()) {
      res.setHeader('Content-Type', mime[path.extname(target)] || 'application/octet-stream');
      return fs.createReadStream(target).pipe(res);
    }
    const file = path.join(target, 'index.html');
    let html = fs.readFileSync(fs.existsSync(file) ? file : path.join(build, 'spa-shell.html'), 'utf8');
    if (url.pathname === '/typing-course') html = applyCourseLandingSnapshot(html, courses, coupons);
    if (url.pathname === '/blog/cwv-local-article') {
      const assetFile = path.join(build, 'blog-route-assets.json');
      if (fs.existsSync(assetFile)) html = withRouteAssets(html, JSON.parse(fs.readFileSync(assetFile, 'utf8')));
      html = deferSnapshotMain(applyBlogArticleSnapshot(html, article, { catalog: [article] }));
      // A CDN can serve the HTML beyond the client's two-minute data TTL.
      // Revalidation must keep the visible body throughout the delayed GET.
      const initial = JSON.parse(html.match(/<script id="th-blog-bootstrap" type="application\/json">([\s\S]*?)<\/script>/)[1]);
      initial.generatedAt -= 600000;
      html = withPublicBootstrap(html, 'th-blog-bootstrap', initial);
    }
    // Optional local CSS comparison. Release/CI checks leave CWV_STYLE unset.
    if (process.env.CWV_STYLE) html = html.replace('</head>', `<style>${fs.readFileSync(path.resolve(process.env.CWV_STYLE), 'utf8')}</style></head>`);
    res.setHeader('Content-Type', 'text/html'); res.end(html);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'], ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {}) });
  const results = [];
  try {
    for (const width of (process.env.CWV_WIDTHS || '390,1365').split(',').map(Number)) {
      if (process.env.CWV_WIDTH && width !== Number(process.env.CWV_WIDTH)) continue;
      for (const route of ['/typing-course', '/blog/cwv-local-article', '/', '/mp-cpct-test', '/hindi-typing-paragraph']) {
        if (process.env.CWV_ROUTE && route !== process.env.CWV_ROUTE) continue;
        const page = await browser.newPage();
        const runtimeErrors = [];
        page.on('pageerror', error => runtimeErrors.push(error.message));
        await page.setViewport({ width, height: 844, deviceScaleFactor: 1 });
        await page.setRequestInterception(true);
        page.on('request', async req => {
          const url = new URL(req.url());
          if (url.pathname.startsWith('/api/')) {
            requests.push({ path: url.pathname, method: req.method() });
            const headers = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true', 'Access-Control-Allow-Headers': req.headers()['access-control-request-headers'] || 'content-type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
            if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers });
            const data = await apiFixture(url.pathname);
            return req.respond({ status: data === null ? 503 : 200, headers, contentType: 'application/json', body: JSON.stringify(data) });
          }
          // Server article HTML uses absolute public cover URLs. Serve their
          // existing local assets too, so the LCP test includes a loaded cover
          // without contacting the live site or backend.
          if (url.origin !== origin && /^\/images\/[\w/.-]+$/.test(url.pathname)) {
            const image = path.resolve(build, `.${url.pathname}`);
            if (image.startsWith(`${build}${path.sep}`) && fs.existsSync(image) && fs.statSync(image).isFile()) {
              return req.respond({ status: 200, contentType: mime[path.extname(image)], body: fs.readFileSync(image) });
            }
          }
          return url.origin === origin || ['data:', 'blob:'].includes(url.protocol) ? req.continue() : req.abort();
        });
        const client = await page.target().createCDPSession();
        if (width < 600) await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });
        const selector = route === '/typing-course' ? coupons.length ? '.tcl-festive' : '.tcl-courses-header-text' : route.startsWith('/blog/') ? '.ind-article-body' : '';
        await page.evaluateOnNewDocument(selector => {
          Object.defineProperty(navigator, 'webdriver', { get: () => false });
          // Before Chrome 128 client rects divide out CSS zoom, whereas
          // screenshot pixels and native mouse coordinates include it.
          window.cwvRect = element => {
            const r = element.getBoundingClientRect();
            let zoom = 1;
            if (element.currentCSSZoom === undefined) for (let node = element; node; node = node.parentElement) zoom *= parseFloat(getComputedStyle(node).getPropertyValue('zoom')) || 1;
            return { x: r.x * zoom, y: r.y * zoom, left: r.left * zoom, right: r.right * zoom, top: r.top * zoom, bottom: r.bottom * zoom, width: r.width * zoom, height: r.height * zoom };
          };
          window.metrics = { lcp: 0, cls: 0, sessions: [], shifts: [], longTasks: [], interactions: [], gaps: 0, appeared: false, presentAtDomReady: false };
          for (const type of ['largest-contentful-paint', 'layout-shift', 'longtask', 'event']) {
            try {
              new PerformanceObserver(list => {
                for (const entry of list.getEntries()) {
                  if (type === 'largest-contentful-paint') {
                    window.metrics.lcp = entry.startTime;
                    window.metrics.lcpSource = { tag: entry.element?.tagName, id: entry.element?.id, className: entry.element?.className, loadTime: entry.loadTime, renderTime: entry.renderTime };
                  }
                  if (type === 'longtask') window.metrics.longTasks.push(entry.duration);
                  if (type === 'event' && entry.interactionId) window.metrics.interactions.push(entry.duration);
                  if (type === 'layout-shift' && !entry.hadRecentInput) {
                    window.metrics.shifts.push({ value: entry.value, time: entry.startTime, nodes: (entry.sources || []).map(s => s.node?.id || s.node?.className || s.node?.parentElement?.className || s.node?.nodeName) });
                    const groups = window.metrics.sessions;
                    let group = groups[groups.length - 1];
                    if (!group || entry.startTime - group.last > 1000 || entry.startTime - group.start > 5000) groups.push(group = { start: entry.startTime, last: entry.startTime, value: 0 });
                    group.last = entry.startTime; group.value += entry.value;
                    window.metrics.cls = Math.max(window.metrics.cls, group.value);
                  }
                }
              }).observe({ type, buffered: true, ...(type === 'event' ? { durationThreshold: 16 } : {}) });
            } catch { /* unsupported optional observer */ }
          }
          document.addEventListener('DOMContentLoaded', () => { window.metrics.presentAtDomReady = !!(selector && document.querySelector(selector)); });
          function frame() {
            if (selector) {
              const element = document.querySelector(selector);
              // Observe disappearance without forcing synchronous layout on
              // every frame (which would distort the timings being measured).
              const visible = !!element;
              if (visible) window.metrics.appeared = true;
              else if (window.metrics.appeared) window.metrics.gaps++;
            }
            requestAnimationFrame(frame);
          }
          requestAnimationFrame(frame);
        }, selector);
        if (process.env.CWV_TRACE) await page.tracing.start({ path: path.resolve(frontend, '..', 'tmp', 'cwv-startup-trace.json'), categories: ['devtools.timeline', 'v8.execute', 'disabled-by-default-v8.cpu_profiler'] });
        const start = requests.length;
        await page.goto(`${origin}${route}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
        await pause(width < 600 ? 5000 : 3500);
        // A real user's scroll ends LCP observation. Freeze the initial-view
        // sample before our programmatic scroll can introduce new candidates.
        await page.evaluate(() => { window.metrics.startupLcp = window.metrics.lcp; window.metrics.startupLcpSource = window.metrics.lcpSource; });
        if (route === '/typing-course') {
          for (const offset of [1000, 2000, 3200]) {
            await page.evaluate(offset => scrollTo(0, Math.min(document.body.scrollHeight - innerHeight, offset)), offset);
            await pause(700);
          }
          await page.evaluate(() => scrollTo(0, 0));
          await pause(700);
        }
        // Cover the below-fold reading path as well as the initial viewport.
        if (!selector) {
          await page.evaluate(() => scrollTo(0, Math.min(document.body.scrollHeight - innerHeight, 1400)));
          await pause(700);
          await page.evaluate(() => scrollTo(0, 0));
        }
        if (route === '/mp-cpct-test') {
          if (process.env.CWV_LONG_TYPING) {
            await page.addScriptTag({ content: fs.readFileSync(path.join(frontend, 'node_modules/web-vitals/dist/web-vitals.iife.js'), 'utf8') });
            await page.evaluate(() => webVitals.onINP(metric => { window.metrics.inp = metric.value; }, { reportAllChanges: true }));
          }
          if (!baseline && width >= 901) {
            const sizes = await page.$$eval('.sample-text, textarea.typing-area', elements => elements.map(element => {
              let zoom = 1;
              for (let node = element; node; node = node.parentElement) zoom *= parseFloat(getComputedStyle(node).getPropertyValue('zoom')) || 1;
              return parseFloat(getComputedStyle(element).fontSize) * zoom;
            }));
            assert.ok(sizes.every(size => Math.abs(size - 19.5) < 0.1), `Desktop passage/input must remain 19.5px: ${sizes}`);
          }
          // Keyboard activation also avoids legacy Chromium's CSS-zoom click
          // coordinate mismatch, while measuring a trusted user interaction.
          await page.$eval('.control-buttons .btn-primary', element => element.focus());
          await page.keyboard.press('Enter');
          await page.waitForFunction(() => {
            const input = document.querySelector('textarea.typing-area');
            return input && document.activeElement === input && !input.readOnly && !input.disabled;
          });
          await pause(80); // let the started attempt and focus effects paint
          const text = process.env.CWV_LONG_TYPING
            ? await page.$eval('.sample-text', element => {
              const reference = element.textContent.replace(/\s+/g, ' ');
              return reference.slice(0, Math.min(4000, Math.max(1, reference.length - 20)));
            }) : 'Careful typing.';
          await page.keyboard.type(text, { delay: process.env.CWV_LONG_TYPING ? 3 : 45 });
          await pause(400);
          assert.ok(await page.$eval('textarea.typing-area', (element, expected) => element.value === expected, text), 'Keyboard input must be preserved');
          await page.evaluate(length => { window.metrics.typedCharacters = length; }, text.length);
        }
        const metrics = await page.evaluate(() => ({ ...window.metrics, overflow: document.documentElement.scrollWidth > innerWidth + 1, inputs: document.querySelectorAll('textarea').length }));
        if (process.env.CWV_TRACE) await page.tracing.stop();
        const articleRefreshes = requests.slice(start).filter(r => r.path === '/api/blogs/slug/cwv-local-article');
        const relatedBodyFetches = requests.slice(start).filter(r => r.path === '/api/blogs' || (r.path.includes('/blogs/slug/') && r.path !== '/api/blogs/slug/cwv-local-article'));
        const row = { route, width, lcpMs: Math.round(metrics.startupLcp), cls: Number(metrics.cls.toFixed(5)), longestTaskMs: Math.round(Math.max(0, ...metrics.longTasks)), interactionMaxMs: Math.max(0, ...metrics.interactions), missingFrames: metrics.gaps, presentAtDomReady: metrics.presentAtDomReady, overflow: metrics.overflow, relatedBodyFetches: relatedBodyFetches.length, articleRefreshes: articleRefreshes.length };
        if (process.env.CWV_LONG_TYPING) Object.assign(row, { labInpMs: metrics.inp ?? null, typedCharacters: metrics.typedCharacters });
        if (process.env.CWV_STYLE) row.diagnosticCss = true;
        if (process.env.CWV_TRACE) Object.assign(row, { lcpSource: metrics.startupLcpSource, longTasks: metrics.longTasks, resources: await page.evaluate(() => performance.getEntriesByType('resource').filter(entry => /christmas-santa|montserrat-critical|\.css$|\/main\.[^/]+\.js$/.test(entry.name)).map(entry => ({ path: new URL(entry.name).pathname, start: Math.round(entry.startTime), end: Math.round(entry.responseEnd), duration: Math.round(entry.duration), bytes: entry.transferSize }))) });
        results.push(row);
        console.log(JSON.stringify(row));
        if (row.cls > 0.1) console.log('SHIFT SOURCES', JSON.stringify(metrics.shifts.sort((a, b) => b.value - a.value).slice(0, 3)));
        if (!baseline && selector) {
          assert.equal(metrics.presentAtDomReady, true, `${route} first response must contain visible primary content`);
          assert.equal(metrics.gaps, 0, `${route} primary content disappeared during React startup`);
          assert.ok(metrics.cls <= 0.1, `${route} CLS ${metrics.cls} exceeds Good threshold in this fixture`);
          assert.equal(relatedBodyFetches.length, 0, 'Related cards must use the metadata-only catalogue');
          if (route.startsWith('/blog/')) assert.equal(articleRefreshes.length, 1, 'Refresh the expired current article once in the background');
        }
        if (!baseline && route === '/') assert.ok(metrics.cls <= 0.1, `Home scroll/reveal CLS ${metrics.cls}`);
        if (!baseline) assert.ok(metrics.cls <= 0.1, `${route} scroll/reveal CLS ${metrics.cls}`);
        if (!baseline) assert.equal(metrics.overflow, false, `${route} at ${width}px overflows`);
        if (route === '/typing-course') {
          const leadingCard = await page.$eval('.tcl-slider-card-item .course-card', element => getComputedStyle(element).contentVisibility);
          if (!baseline) assert.equal(leadingCard, 'visible', 'Leading cards keep their existing natural layout with and without an offer');
          const directory = path.resolve(frontend, '..', process.env.CWV_ARTIFACT_DIR || 'tmp/cwv-verified');
          fs.mkdirSync(directory, { recursive: true });
          await page.screenshot({ path: path.join(directory, `typing-course-${width}.png`) });
          if (process.env.CWV_CHECK_COURSE_UI && width <= 576) {
            const initialScroll = await page.$eval('.tcl-horizontal-courses-row', element => element.scrollLeft);
            await page.waitForFunction(previous => document.querySelector('.tcl-horizontal-courses-row').scrollLeft !== previous, { timeout: 7000 }, initialScroll);
            await page.hover('.tcl-horizontal-courses-row');
            await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
            const pausedScroll = await page.$eval('.tcl-horizontal-courses-row', element => element.scrollLeft);
            await pause(4300);
            assert.ok(Math.abs(await page.$eval('.tcl-horizontal-courses-row', element => element.scrollLeft) - pausedScroll) <= 1, 'Course swipe autoplay must keep its mouse pause');
          }
          await page.focus('.tcl-slider-card-item:nth-child(6) .course-card__title-link');
          await page.waitForFunction(() => {
            const link = document.querySelector('.tcl-slider-card-item:nth-child(6) .course-card__title-link');
            const box = link?.getBoundingClientRect();
            return document.activeElement === link && box.top >= 0 && box.bottom <= innerHeight;
          });
          if (process.env.CWV_CHECK_COURSE_UI) {
            await page.waitForFunction(() => {
              const box = document.querySelector('.tcl-slider-card-item:nth-child(6) .course-card__title-link').getBoundingClientRect();
              return box.left >= -1 && box.right <= innerWidth + 1;
            });
            console.log(`PASS course swipe/autoplay, mouse pause and visible keyboard focus at ${width}px`);
          }
          if (process.env.CWV_CHECK_PAINT) for (const cardNumber of [1, 5, 6]) {
            const card = `.tcl-slider-card-item:nth-child(${cardNumber})`;
            if (cardNumber !== 6) assert.ok(await page.$(`${card} .course-card__ribbon`), 'Featured fixtures must cover leading and already-contained cards');
            const { PNG } = require('pngjs');
            const capture = async () => {
              await page.$eval(card, element => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
              const hover = await page.$eval(`${card} .course-card`, element => window.cwvRect(element));
              await page.mouse.move(hover.x + hover.width / 2, hover.y + hover.height / 2); await pause(300);
              await page.waitForFunction(selector => document.querySelector(selector).getAnimations({ subtree: true }).every(animation => animation.playState !== 'running'), {}, card);
              const clip = await page.$eval(card, element => { const r = window.cwvRect(element), c = window.cwvRect(element.querySelector('.course-card')), badge = element.querySelector('.course-card__ribbon'), ribbon = badge ? window.cwvRect(badge) : null; const x = Math.max(0, Math.floor(r.x) - 20), y = Math.max(0, Math.floor(r.y) - 20); return { x, y, width: Math.floor(Math.min(innerWidth - x, r.width + 40)), height: Math.floor(Math.min(innerHeight - y, r.height + 40)), box: { left: c.left - x, right: c.right - x, top: c.top - y, bottom: c.bottom - y }, ribbon: ribbon ? { left: ribbon.left - x, right: ribbon.right - x, top: ribbon.top - y, bottom: ribbon.bottom - y } : null, shape: [c.width, c.height] }; });
              const viewport = PNG.sync.read(await page.screenshot());
              const neighbors = await page.$eval(card, (element, offset) => [...element.parentElement.querySelectorAll('.course-card')].filter(other => other !== element.querySelector('.course-card')).map(other => { const r = window.cwvRect(other); return { left: r.left - offset.x, right: r.right - offset.x, top: r.top - offset.y, bottom: r.bottom - offset.y }; }), { x: clip.x, y: clip.y });
              const cropped = new PNG({ width: clip.width, height: clip.height });
              PNG.bitblt(viewport, cropped, clip.x, clip.y, clip.width, clip.height, 0, 0);
              const paint = await page.$eval(`${card} .course-card`, element => ({ visibility: getComputedStyle(element).contentVisibility, clipMargin: getComputedStyle(element).overflowClipMargin, containment: getComputedStyle(element).contain }));
              return { pixels: cropped, image: PNG.sync.write(cropped), box: clip.box, ribbon: clip.ribbon, neighbors, shape: clip.shape, paint };
            };
            const before = await capture();
            const control = await page.addStyleTag({ content: `${card},${card}>.course-card${cardNumber === 1 ? ',.tcl-slider-card-item:nth-child(-n+4)>.course-card' : ''}{content-visibility:visible!important}` });
            const after = await capture();
            fs.writeFileSync(path.join(directory, `card-${cardNumber}-contained-${width}.png`), before.image);
            fs.writeFileSync(path.join(directory, `card-${cardNumber}-natural-${width}.png`), after.image);
            fs.writeFileSync(path.join(directory, `card-${cardNumber}-geometry-${width}.json`), JSON.stringify({ box: before.box, ribbon: before.ribbon, shape: before.shape, paint: before.paint }));
            assert.deepEqual(before.shape, after.shape, 'Visible card geometry must match natural layout');
            assert.deepEqual(before.ribbon, after.ribbon, 'Featured ribbon geometry must match natural layout');
            assert.equal(before.pixels.width, after.pixels.width); assert.equal(before.pixels.height, after.pixels.height);
            let outerDifference = 0, ribbonDifference = 0, outerPoint;
            const ribbonSamples = [];
            const { left, right, top, bottom } = before.box;
            for (let y = 0; y < before.pixels.height; y++) for (let x = 0; x < before.pixels.width; x++) {
              if (x >= Math.floor(left) && x <= Math.ceil(right) && y >= Math.floor(top) && y <= Math.ceil(bottom)) continue;
              // The phone crop also contains the next swipe card's edge.
              // Its ink occludes the target shadow and is not part of it.
              if (before.neighbors.some(r => x >= Math.floor(r.left) - 1 && x <= Math.ceil(r.right) + 1 && y >= Math.floor(r.top) - 1 && y <= Math.ceil(r.bottom) + 1)) continue;
              const offset = (y * before.pixels.width + x) * 4;
              const ribbon = before.ribbon;
              const inRibbon = ribbon && x >= Math.floor(ribbon.left) - 1 && x <= Math.ceil(ribbon.right) + 1 && y >= Math.floor(ribbon.top) - 1 && y <= Math.ceil(ribbon.bottom) + 1;
              if (inRibbon) ribbonSamples.push({ before: [...before.pixels.data.slice(offset, offset + 3)], after: [...after.pixels.data.slice(offset, offset + 3)] });
              for (let channel = 0; channel < 3; channel++) {
                const difference = Math.abs(before.pixels.data[offset + channel] - after.pixels.data[offset + channel]);
                if (inRibbon) ribbonDifference = Math.max(ribbonDifference, difference);
                else if (difference > outerDifference) { outerDifference = difference; outerPoint = { x, y }; }
              }
            }
            // Compare the solid pill, not glyph antialiasing, which differs
            // between compositor layers. Clipping loses the pill background.
            const palette = new Map();
            for (const sample of ribbonSamples) { const key = sample.after.join(','); palette.set(key, (palette.get(key) || 0) + 1); }
            const background = [...palette].sort((a, b) => b[1] - a[1])[0]?.[0];
            const backgroundPixels = ribbonSamples.filter(sample => sample.after.join(',') === background);
            const lostBackground = backgroundPixels.filter(sample => sample.before.some((value, channel) => Math.abs(value - sample.after[channel]) > 160)).length;
            const backgroundLoss = backgroundPixels.length ? lostBackground / backgroundPixels.length : 0;
            if (before.ribbon) assert.ok(backgroundPixels.length > 200, 'The above-card ribbon must be visible in the reference crop');
            assert.ok(backgroundLoss <= 0.1, `Card ${cardNumber} ribbon clipped: ${Math.round(backgroundLoss * 100)}% background lost`);
            assert.ok(outerDifference <= 8, `Card ${cardNumber} hover shadow changed: ${outerDifference}/255 at ${JSON.stringify(outerPoint)}`);
            console.log(`PASS course-card ${cardNumber} geometry, ribbon and hover shadow (${Math.round(backgroundLoss * 100)}% pill loss, ${ribbonDifference}/255 glyph difference, ${outerDifference}/255 shadow difference)`);
            await control.evaluate(element => element.remove());
          }
          // Below-fold plan containment must preserve keyboard access too.
          await page.focus('footer a[href="/privacy-policy"]');
          await page.waitForFunction(() => {
            const link = document.querySelector('footer a[href="/privacy-policy"]');
            const box = link?.getBoundingClientRect();
            return document.activeElement === link && box.top >= 0 && box.bottom <= innerHeight;
          });
        }
        assert.deepEqual(runtimeErrors, [], `${route} must not throw browser runtime errors`);
        await page.close();
      }
    }
    const output = path.resolve(frontend, '..', 'tmp', baseline ? 'cwv-baseline.json' : process.env.CWV_LONG_TYPING ? 'cwv-long-typing.json' : process.env.BROWSER_EXECUTABLE ? 'cwv-after-modern.json' : 'cwv-after.json');
    fs.mkdirSync(path.dirname(output), { recursive: true }); fs.writeFileSync(output, JSON.stringify(results, null, 2));
    console.log(`${baseline ? 'BASELINE' : process.env.CWV_STYLE ? 'DIAGNOSTIC' : 'PASS'} first-paint/scroll lab checks, delayed local fixtures, ${results.length} page/viewport cases. No live API or ad requests.`);
  } finally {
    await browser.close(); await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
