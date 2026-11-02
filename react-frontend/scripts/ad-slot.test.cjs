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
    await page.$eval('ins', el => { el.style.height = '90px'; el.dataset.adStatus = 'filled'; });
    assert.notEqual((await state()).display, 'none', 'Late fill stays visible');
    // Defensive CSS: even a stale release marker cannot hide a placed unit.
    await page.$eval('.th-ad-slot', el => el.classList.add('is-released'));
    assert.notEqual((await state()).display, 'none');
    await page.setViewport({ width: 390, height: 844 });
    assert.notEqual((await state()).display, 'none', 'Resizing never hides an existing filled unit');
    await page.$eval('ins', el => { el.dataset.adStatus = 'unfilled'; });
    assert.equal((await state()).display, 'none', 'Explicit unfilled response still collapses');
    await page.evaluate(() => {
      ReactDOM.flushSync(() => window.adRoot.unmount());
      window.adRoot = ReactDOM.createRoot(document.getElementById('root'));
      ReactDOM.flushSync(() => window.adRoot.render(React.createElement(window.AdSlot, { kind: 'top-banner' })));
    });
    assert.equal((await state()).units, 0, 'Fresh mobile page requests no manual top banner');
    assert.equal((await state()).display, 'none');
    assert.deepEqual(external, [], 'No ad service or external request');
    console.log('PASS unanswered / late filled / stale marker / resized filled / unfilled / fresh mobile ad lifecycle');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
