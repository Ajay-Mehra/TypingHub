// Real browser/web-vitals regression for a snapshot node lost before load.
// Local fixture only; analytics is replaced with an in-memory event recorder.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const ts = require('typescript');
const puppeteer = require('puppeteer');
const source = fs.readFileSync(path.join(__dirname, '../src/utils/webVitalsRum.ts'), 'utf8');
const rum = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019 } }).outputText;
const vitals = fs.readFileSync(require.resolve('web-vitals').replace(/web-vitals(?:\.umd)?\.cjs$/, 'web-vitals.attribution.iife.js'), 'utf8');
const wrapper = `(function(){var exports={},process={env:{NODE_ENV:'production'}};function require(name){
  if(name==='./analytics')return {GA_MEASUREMENT_ID:'G-815F7YF0FN',currentPagePath:()=>location.pathname,trackEvent:(event,params)=>window.rumEvents.push({event,params})};
  if(name==='web-vitals/attribution')return {...window.webVitals,onLCP:(callback)=>window.webVitals.onLCP(metric=>{window.nativeElementWasNull=metric.attribution.lcpEntry?.element===null;callback(metric)}),onTTFB:(callback)=>{window.webVitals.onTTFB(callback);window.rumReady=true}};
  throw Error('Unexpected fixture import');
}window.rumEvents=[];${rum}\nwindow.rumModule=exports;})();`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  body{font-family:Arial;margin:12px}.tcl-festive{width:700px}h1{font-size:44px;line-height:1.4}
  </style><script src="/vitals.js"></script><script src="/rum.js"></script></head><body>
  <aside class="tcl-festive"><h1 id="private-user-id">private-user@example.test snapshot attribution fixture</h1></aside>
  <img src="/finish-load.png" width="1" height="1" alt="">
  <script>requestAnimationFrame(()=>requestAnimationFrame(()=>{
    window.probedBeforeLoad=document.readyState!=='complete';var startAfterRender=window.rumModule.prepareWebVitalsRum();
    setTimeout(()=>{document.querySelector('.tcl-festive').replaceWith(document.createTextNode('Ready'));window.snapshotGone=true;startAfterRender();fetch('/release-load')},100);
  }));</script></body></html>`;
(async () => {
  let imageResponse, released = false;
  const finishLoad = () => {
    released = true;
    if (imageResponse) { imageResponse.setHeader('Content-Type', 'image/png'); imageResponse.end(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aG2kAAAAASUVORK5CYII=', 'base64')); imageResponse = undefined; }
  };
  const server = http.createServer((req, res) => {
    if (req.url === '/rum.js' || req.url === '/vitals.js') {
      res.setHeader('Content-Type', 'text/javascript'); return res.end(req.url === '/rum.js' ? wrapper : vitals);
    }
    if (req.url === '/finish-load.png') {
      imageResponse = res; if (released) finishLoad(); return;
    }
    if (req.url === '/release-load') { finishLoad(); res.writeHead(204); return res.end(); }
    res.setHeader('Content-Type', 'text/html'); res.end(html);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'], ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {}) });
  try {
    const page = await browser.newPage(), errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewport({ width: 900, height: 700 });
    await page.evaluateOnNewDocument(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
    await page.goto(`http://127.0.0.1:${server.address().port}/typing-course?token=private-query`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.rumReady && window.snapshotGone);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await page.keyboard.press('a');
    await page.waitForFunction(() => window.rumEvents.some(event => event.params.metric_name === 'lcp'));
    const actual = await page.evaluate(() => ({ events: window.rumEvents, detached: window.nativeElementWasNull, beforeLoad: window.probedBeforeLoad }));
    assert.equal(actual.beforeLoad, true, 'Probe should precede load while the full library is deferred');
    assert.equal(actual.detached, true, 'Native LCP entry must have lost its snapshot element');
    const lcp = actual.events.filter(event => event.params.metric_name === 'lcp');
    assert.equal(lcp.length, 1, 'Remembering a label must not send extra LCP events');
    assert.equal(lcp[0].params.lcp_element, 'course_offer');
    assert.equal(lcp[0].params.page_path, '/typing-course');
    assert(!JSON.stringify(actual.events).includes('private-'), 'Do not transmit source text, IDs or queries');
    assert.deepEqual(errors, []);
    console.log('PASS native LCP attribution: detached snapshot label retained, deferred library, one LCP event and no private values.');
  } finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
})().catch(error => { console.error(error); process.exitCode = 1; });
