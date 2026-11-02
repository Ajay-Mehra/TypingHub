// Production bundle, loopback static server, fake API. Never opens a real account.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const puppeteer = require('puppeteer');
const build = path.resolve(__dirname, '../build');
const out = path.resolve(__dirname, '../../tmp/affiliate-read-audit-ui');
const partner = '507f1f77bcf86cd799439011';
const base = '/api/course-affiliates/read-only-audit/';
const sections = ['settings', 'partners', 'courses', 'pair-rates', 'coupons', 'sales', 'ledger', 'balances', 'payouts', 'refunds', 'emails', 'webhooks'];
fs.mkdirSync(out, { recursive: true });
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  let file = path.resolve(build, '.' + pathname);
  if (!file.startsWith(build + path.sep)) file = path.join(build, 'spa-shell.html');
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) file = path.join(build, 'spa-shell.html');
  if (!fs.existsSync(file)) file = path.join(build, 'index.html');
  const type = { '.js': 'application/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json' };
  res.setHeader('Content-Type', type[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const evidence = [];
  try {
    for (const width of [320, 390, 1365]) {
      const page = await browser.newPage();
      const unexpected = [], errors = [], reads = [];
      let failure = 0;
      page.on('pageerror', error => errors.push(error.message));
      await page.setViewport({ width, height: 900 });
      await page.evaluateOnNewDocument(() => localStorage.setItem('admin_accessToken', 'offline-audit-token'));
      await page.setRequestInterception(true);
      page.on('request', request => {
        const url = new URL(request.url());
        if (url.pathname.startsWith('/api/')) {
          const headers = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'authorization', 'Cache-Control': 'no-store' };
          if (request.method() === 'OPTIONS') return request.respond({ status: 204, headers });
          if (request.method() !== 'GET' || !url.pathname.startsWith(base)) {
            unexpected.push(request.method() + ' ' + url.pathname); return request.abort();
          }
          reads.push(url.pathname + url.search);
          if (failure) return request.respond({ status: failure, headers, contentType: 'application/json', body: JSON.stringify({ error: 'Stored audit data is unavailable. No recovery was attempted.' }) });
          const section = url.pathname.slice(base.length);
          let items = [{ _id: partner, status: 'pending', commissionRateBps: 2500, amountPaise: 1250,
            referenceFingerprint: 'sha256:' + 'a'.repeat(64), pendingRefund: { amountPaise: 2000, deltaPaise: -500 } }];
          if (section === 'partners' && url.searchParams.get('page') === '2') items = [{ _id: '507f1f77bcf86cd799439012', affiliateCode: 'SECOND' }];
          const body = { mode: 'stored-read-only', items, total: section === 'partners' ? 51 : 1, page: Number(url.searchParams.get('page')), limit: 50,
            startedAt: '2026-11-02T00:00:00.000Z', completedAt: '2026-11-02T00:00:00.100Z',
            ...(section === 'balances' ? { summary: { pendingPaise: 2000, availablePaise: 700, paidPaise: 300, outstandingPaise: 2700 } } : {}),
            ...(section === 'emails' ? { emailScope: 'affiliate_* only; sent means SMTP accepted, not inbox delivery.' } : {}) };
          return request.respond({ status: 200, headers, contentType: 'application/json', body: JSON.stringify(body) });
        }
        return url.origin === origin || ['data:', 'blob:'].includes(url.protocol) ? request.continue() : request.abort();
      });
      await page.goto(origin + '/admin/affiliate-business?mode=read-only', { waitUntil: 'networkidle0' });
      await page.waitForSelector('[aria-label="Stored audit results"]');
      assert.equal(await page.$('.dept-navigation-tabbar'), null, 'Operational dashboard must never mount');
      const click = async text => {
        const button = await page.evaluateHandle(value => Array.from(document.querySelectorAll('button')).find(el => el.textContent === value), text);
        await button.asElement().click(); await button.dispose();
      };
      for (const section of sections) {
        await click(section);
        if (section === 'balances') {
          await page.waitForSelector('[role="alert"]');
          await page.type('#audit-partner', partner); await click('Apply filter');
        }
        await page.waitForSelector('[aria-label="Stored audit results"]');
        await page.click('details summary');
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `${width} ${section} overflow`);
        if (section === 'partners') {
          await click('Next');
          await page.waitForFunction(() => document.querySelector('.audit-pages')?.textContent.includes('Page 2'));
          assert((await page.$eval('details', el => el.textContent)).includes('SECOND'));
          await click('Previous');
          await page.waitForFunction(() => document.querySelector('.audit-pages')?.textContent.includes('Page 1'));
        }
      }
      await click('sales'); await page.waitForSelector('[aria-label="Stored audit results"]');
      await page.click('details summary');
      await page.screenshot({ path: path.join(out, `audit-${width}.png`), fullPage: true });
      for (const status of [401, 403, 503]) {
        failure = status; await click('Refresh read');
        await page.waitForSelector('[role="alert"]');
        assert.equal(await page.$('[aria-label="Stored audit results"]'), null, 'Failed read must clear stale data');
        const message = await page.$eval('[role="alert"]', el => el.textContent);
        assert(message.includes(status === 401 ? 'Session expired' : status === 403 ? 'Access denied' : 'unavailable'));
        failure = 0; await click('Retry read'); await page.waitForSelector('[aria-label="Stored audit results"]');
      }
      assert.deepEqual(unexpected, [], 'Only read-only audit GETs may run, including expired sessions');
      assert.deepEqual(errors, []);
      assert(reads.some(url => url.includes('ledger?')));
      assert(reads.some(url => url.includes('affiliateId=' + partner)));
      evidence.push({ width, sections: sections.length, errorCases: [401, 403, 503], unexpectedRequests: unexpected, errors });
      await page.close();
    }
    const signedOut = await browser.newPage();
    const requests = [];
    await signedOut.evaluateOnNewDocument(() => localStorage.removeItem('admin_accessToken'));
    await signedOut.setRequestInterception(true);
    signedOut.on('request', req => {
      const url = new URL(req.url());
      if (url.pathname.startsWith('/api/')) { requests.push(url.pathname); return req.abort(); }
      return url.origin === origin || url.protocol === 'data:' ? req.continue() : req.abort();
    });
    await signedOut.goto(origin + '/admin/affiliate-business?mode=read-only', { waitUntil: 'networkidle0' });
    await signedOut.waitForSelector('[role="alert"]');
    assert.deepEqual(requests, [], 'No session means no auth refresh or operational API calls');
    evidence.push({ signedOut: true, apiRequests: requests });
    fs.writeFileSync(path.join(out, 'VERIFICATION.json'), JSON.stringify(evidence, null, 2));
    console.log('PASS 36 audit section/viewport states, 9 error/retry cases, pagination/filtering and signed-out entry; no operational or write requests.');
  } finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
})().catch(error => { console.error(error); server.close(); process.exitCode = 1; });
