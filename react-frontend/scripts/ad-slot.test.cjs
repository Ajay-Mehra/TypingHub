// Real component + CSS, synthetic ad responses only. Every request is intercepted.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const puppeteer = require('puppeteer');
const root = path.resolve(__dirname, '..');
(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    const external = [];
    await page.setRequestInterception(true);
    page.on('request', req => {
      if (req.isNavigationRequest() && req.url() === 'https://ad-slot.test/') {
        return req.respond({ status: 200, contentType: 'text/html', body: '<!doctype html><html><head><link rel="icon" href="data:,"></head><body><div id="root"></div></body></html>' });
      }
      external.push(req.url()); return req.abort();
    });
    await page.setViewport({ width: 1365, height: 844 });
    await page.goto('https://ad-slot.test/');
    await page.addScriptTag({ content: fs.readFileSync(path.join(root, 'node_modules/react/umd/react.development.js'), 'utf8') });
    await page.addScriptTag({ content: fs.readFileSync(path.join(root, 'node_modules/react-dom/umd/react-dom.development.js'), 'utf8') });
    await page.addStyleTag({ content: fs.readFileSync(path.join(root, 'src/components/common/AdSlot.css'), 'utf8') });
    const code = ts.transpileModule(fs.readFileSync(path.join(root, 'src/components/common/AdSlot.tsx'), 'utf8'), {
      compilerOptions: { jsx: ts.JsxEmit.React, module: ts.ModuleKind.CommonJS, esModuleInterop: true }
    }).outputText;
    await page.evaluate(code => {
      Object.defineProperty(navigator, 'webdriver', { get: () => false });
      window.thAdsAllowed = () => true;
      window.adTimeouts = [];
      const original = window.setTimeout;
      window.setTimeout = (fn, ms, ...args) => ms === 10000 ? (window.adTimeouts.push(fn), 123) : original(fn, ms, ...args);
      const module = { exports: {} };
      new Function('require', 'exports', code)(name => name === 'react' ? window.React : {}, module.exports);
      window.AdSlot = module.exports.default;
      window.adRoot = ReactDOM.createRoot(document.getElementById('root'));
      ReactDOM.flushSync(() => window.adRoot.render(React.createElement(window.AdSlot, { kind: 'top-banner' })));
    }, code);
    await page.waitForSelector('ins.adsbygoogle');
    const state = () => page.$eval('.th-ad-slot', el => ({ display: getComputedStyle(el).display, height: el.getBoundingClientRect().height, released: el.classList.contains('is-released'), units: el.querySelectorAll('ins').length }));
    assert.equal((await state()).units, 1);
    assert.ok((await state()).height >= 115, JSON.stringify(await state())); // fractional CSS-pixel rounding
    await page.evaluate(() => window.adTimeouts.forEach(fn => fn()));
    assert.equal((await state()).released, false, 'An unanswered placed unit cannot be released after ten seconds');
    await page.$eval('ins', el => { el.style.height = '0'; el.dataset.adStatus = 'unfilled'; });
    assert.notEqual((await state()).display, 'none', 'Desktop unfilled response must retain the initial top-banner reservation');
    assert.ok((await state()).height >= 115);
    await page.$eval('ins', el => { el.style.height = '90px'; el.dataset.adStatus = 'filled'; });
    assert.notEqual((await state()).display, 'none', 'Late fill stays visible');
    // Defensive CSS: even a stale release marker cannot hide a placed unit.
    await page.$eval('.th-ad-slot', el => el.classList.add('is-released'));
    assert.notEqual((await state()).display, 'none');
    await page.setViewport({ width: 390, height: 844 });
    assert.notEqual((await state()).display, 'none', 'Resizing never hides an existing filled unit');
    await page.$eval('ins', el => { el.dataset.adStatus = 'unfilled'; });
    assert.notEqual((await state()).display, 'none', 'An unfilled response keeps the visit reservation stable');
    await page.evaluate(() => {
      ReactDOM.flushSync(() => window.adRoot.unmount());
      window.adRoot = ReactDOM.createRoot(document.getElementById('root'));
      ReactDOM.flushSync(() => window.adRoot.render(React.createElement(window.AdSlot, { kind: 'top-banner' })));
    });
    assert.equal((await state()).units, 0, 'Fresh mobile page requests no manual top banner');
    assert.equal((await state()).display, 'none');
    // Deferred units must have their final label, margins and likely creative
    // space before intersection, and cannot hide an oversized/late filled ad.
    for (const width of [390, 1365]) {
      await page.setViewport({ width, height: 844 });
      for (const kind of ['display', 'in-article', 'multiplex', 'below-test']) {
        await page.evaluate(kind => {
          ReactDOM.flushSync(() => window.adRoot.unmount());
          window.adRoot = ReactDOM.createRoot(document.getElementById('root'));
          document.documentElement.classList.add('th-ads-enabled');
          document.getElementById('root').style.paddingTop = '1800px';
          ReactDOM.flushSync(() => window.adRoot.render(React.createElement(window.AdSlot, { kind })));
        }, kind);
        const fresh = await state();
        if (kind === 'below-test' && width < 1024) {
          assert.equal(fresh.units, 0);
          assert.equal(fresh.display, 'none');
          continue;
        }
        assert.ok(fresh.height >= (kind === 'below-test' ? 115 : kind === 'multiplex' && width < 1024 ? 639 : width < 1024 ? 419 : 319), `${kind} at ${width}: ${JSON.stringify(fresh)}`);
        // Watch a sibling position, including after response status changes.
        await page.evaluate(() => {
          const next = document.createElement('p'); next.id = 'after-ad'; next.textContent = 'Content after this advertisement';
          document.querySelector('.th-ad-slot').after(next);
          window.adNextTop = next.getBoundingClientRect().top;
          document.querySelector('.th-ad-slot').scrollIntoView();
        });
        await page.waitForSelector('ins.adsbygoogle');
        const before = await page.$eval('#after-ad', el => el.getBoundingClientRect().top + scrollY);
        await page.$eval('ins', (el, height) => { el.style.height = `${height}px`; el.dataset.adStatus = 'filled'; }, kind === 'below-test' ? 90 : width < 1024 ? 390 : 280);
        const after = await page.$eval('#after-ad', el => el.getBoundingClientRect().top + scrollY);
        assert.ok(Math.abs(after - before) < 1, `${kind} at ${width} moved content ${after - before}px`);
        await page.$eval('ins', el => { el.dataset.adStatus = 'unfilled'; el.style.height = '0'; });
        assert.ok(Math.abs(await page.$eval('#after-ad', el => el.getBoundingClientRect().top + scrollY) - before) < 1, 'Unfilled keeps content stable');
        await page.$eval('ins', el => { el.style.height = '950px'; el.dataset.adStatus = 'filled'; });
        assert.ok((await state()).height >= 950, 'Large creative expands without clipping');
        assert.equal(await page.$eval('.th-ad-slot', el => getComputedStyle(el).overflow), 'visible');
        await page.evaluate(() => { document.getElementById('after-ad')?.remove(); scrollTo(0, 0); });
      }
    }
    assert.deepEqual(external, [], 'No ad service or external request');
    console.log('PASS ad lifecycle, deferred reservations, filled/unfilled geometry, responsive gates and unclipped large creatives (no external requests)');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
