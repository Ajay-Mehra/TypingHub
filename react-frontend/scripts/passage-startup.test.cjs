// Production HTML -> React handoff with a deliberately stalled passage API.
// Anonymous fixtures only: this test never starts the backend or writes data.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const puppeteer = require('puppeteer');
const build = path.resolve(__dirname, '..', process.env.BUILD_PATH || 'build');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    let file = path.resolve(build, `.${pathname}`);
    if (!file.startsWith(build + path.sep) && file !== build) { res.writeHead(400); return res.end(); }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) { res.writeHead(404); return res.end(); }
    res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'], ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {}) });
  try {
    for (const route of ['/typing-test', '/wbpsc-clerkship-test', '/mp-cpct-test', '/cpct-hindi-typing-test', '/rsmssb-ldc-test', '/ssc-chsl-test', '/mp-high-court-test', '/custom-typing-test'].filter(r => !process.env.CHECK_ROUTE || process.env.CHECK_ROUTE === r)) {
      const html = fs.readFileSync(path.join(build, route, 'index.html'), 'utf8');
      const data = /<script id="th-initial-passages" type="application\/json">([^<]*)<\/script>/.exec(html);
      const snapshot = data ? JSON.parse(data[1]) : null;
      if (route !== '/custom-typing-test') assert.ok(snapshot?.categories.some(c => c.passages.length), `${route}: missing public bootstrap`);
      else assert.equal(snapshot, null, 'Never publish personal custom input in the bootstrap');
      const page = await browser.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
      await page.evaluateOnNewDocument(() => {
        window.passagePaints = [];
        let last;
        new MutationObserver(() => {
          const p = document.querySelector('.sample-text');
          const state = !p ? 'absent' : p.textContent.trim() ? 'text' : 'empty';
          if (last !== state) window.passagePaints.push(state);
          last = state;
        }).observe(document, { subtree: true, childList: true });
      });
      let release;
      const gate = new Promise(resolve => { release = resolve; });
      await page.setRequestInterception(true);
      page.on('request', async request => {
        const url = new URL(request.url());
        if (url.pathname.startsWith('/api/')) {
          let body = [];
          if (url.pathname.startsWith('/api/passages/test/')) {
            await gate;
            const category = decodeURIComponent(url.pathname.slice('/api/passages/test/'.length));
            body = snapshot?.categories.find(c => c.category === category)?.passages || [];
          }
          return request.respond({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': origin }, body: JSON.stringify(body) });
        }
        return url.origin === origin || ['data:', 'blob:'].includes(url.protocol) ? request.continue() : request.abort();
      });
      try {
        await page.goto(origin + route, { waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => {
          const root = document.getElementById('root');
          const area = document.querySelector('.typing-area');
          return root && area && Object.keys(area).some(key => key.startsWith('__reactProps'));
        });
        await wait(100);
        assert.ok(await page.$eval('.sample-text', p => p.textContent.trim().length > 20), `${route}: React waits for API`);
        const transitions = await page.evaluate(() => window.passagePaints);
        const firstText = transitions.indexOf('text');
        assert.ok(firstText >= 0 && transitions.slice(firstText).every(s => s === 'text'), `${route}: passage disappears during startup (${transitions})`);
        if (route === '/mp-cpct-test' || route === '/cpct-hindi-typing-test') {
          const hindi = route === '/cpct-hindi-typing-test';
          const states = await page.evaluate(markup => {
            const initial = new DOMParser().parseFromString(markup, 'text/html');
            return [initial, document].map(doc => ({
              headings: Array.from(doc.querySelectorAll('h1'), h => h.textContent.trim()),
              canonical: doc.querySelector('link[rel="canonical"]').getAttribute('href'),
              description: doc.querySelector('meta[name="description"]').content,
              hindi: doc.querySelector('.sample-text').lang === 'hi',
              links: Array.from(doc.querySelectorAll('.exam-overview-copy a'), a => a.getAttribute('href')),
            }));
          }, html);
          assert.deepEqual(states[0], states[1], route + ': guide changed during startup');
          const guide = states[1];
          assert.equal(guide.canonical, 'https://typinghub.in' + route);
          assert.equal(guide.hindi, hindi);
          assert.equal(guide.headings.length, 1);
          if (!hindi) {
            assert.equal(guide.headings[0], 'MP CPCT Typing Test in English and Hindi');
            assert.ok(guide.links.includes('/cpct-hindi-typing-test'));
            assert.ok(guide.links.includes('/blog/mp-cpct-typing-test-30-wpm-english-20-wpm-hindi-15-minutes-scorecard'));
          } else {
            assert.ok(!guide.links.includes(route), 'Do not send Hindi learners back to the same test');
          }
        }
        if (route === '/mp-cpct-test') {
          // This long passage can have a plain-text tail before React mounts.
          // The typing engine still needs a node for every word to scroll to it.
          const paragraph = html.match(/<p class="sample-text">[\s\S]*?<\/p>/)?.[0];
          assert.ok(paragraph, 'Expected the CPCT passage in the initial HTML');
          const result = await page.$eval('.sample-text', (p, markup) => {
            const source = new DOMParser().parseFromString(markup, 'text/html').body.textContent;
            const words = Array.from(p.querySelectorAll('.word'), node => node.textContent);
            return { sameText: source === p.textContent, wrapped: words.join(' ') === source };
          }, paragraph);
          assert.deepEqual(result, { sameText: true, wrapped: true }, 'Preserve all CPCT words and spacing through startup');
        }
        if (route === '/custom-typing-test') {
          for (const width of [320, 390, 1365]) {
            await page.setViewport({ width, height: 844, isMobile: width < 900, hasTouch: width < 900 });
            await page.$eval('.custom-test-action-strip-btn', el => el.scrollIntoView({ block: 'center' }));
            const geometry = await page.$eval('.custom-test-action-strip-btn', el => {
              const r = el.getBoundingClientRect();
              // Chromium bundled with Puppeteer 22 predates standardised CSS
              // zoom geometry; its client rects exclude an ancestor's zoom.
              let legacyZoom = 1;
              if (!('currentCSSZoom' in el)) {
                for (let p = el; p; p = p.parentElement) legacyZoom *= parseFloat(getComputedStyle(p).zoom) || 1;
              }
              return { left: r.left * legacyZoom, right: r.right * legacyZoom, viewport: innerWidth, scroll: el.scrollWidth, client: el.clientWidth };
            });
            assert.ok(geometry.left >= 0 && geometry.right <= geometry.viewport + 1 && geometry.scroll <= geometry.client + 1,
              `Custom generator button overflows at ${width}px: ${JSON.stringify(geometry)}`);
          }
        }
        release();
        await page.waitForNetworkIdle({ idleTime: 100 });
        assert.deepEqual(errors, [], `${route}: browser errors`);
        console.log(`PASS ${route}: passage survives HTML/React handoff with the API stalled`);
      } finally {
        release();
        await page.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
