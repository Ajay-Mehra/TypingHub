// Production-browser regression with isolated synthetic data. No live APIs or DB.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const puppeteer = require('puppeteer');
const { syntheticBank } = require('../../backend/tests/general_practice.test');
const { decoratePassage, hashContent } = require('../../backend/utils/passageMetadata');
const Passage = require('../../backend/models/Passage');
const Publication = require('../../backend/models/GeneralPracticePublication');
const { CATEGORY, withGeneralPracticeHtml, loadGeneralPractice } = require('../../backend/utils/generalPractice');
const cache = require('../../backend/utils/cache');
const build = path.resolve(__dirname, '..', process.env.BUILD_PATH || 'build');
const output = process.env.GENERAL_PRACTICE_SCREENSHOTS || path.resolve(__dirname, '../../tmp/general-practice-verified');
// Optional local content QA only. CI uses synthetic text; no bank is checked in
// or imported by the application, build, startup or deployment.
const sourceRows = process.env.GENERAL_PRACTICE_PREVIEW_JSON
  ? JSON.parse(fs.readFileSync(process.env.GENERAL_PRACTICE_PREVIEW_JSON, 'utf8')).passages : syntheticBank();
const rows = sourceRows.map((p, i) => ({ ...p, _id: (i + 1).toString(16).padStart(24, '0'), testTypes: [CATEGORY] }));
const manifest = rows.map(p => ({ passageId: p._id, contentHash: hashContent(p.content) }));
const mime = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.png':'image/png', '.webp':'image/webp', '.svg':'image/svg+xml', '.jpg':'image/jpeg' };
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const oldFind = Passage.find, oldPublication = Publication.findById;
  Passage.find = () => ({ lean: async () => rows.map(decoratePassage) });
  Publication.findById = () => ({ lean: async () => ({ revision:'browser-fixture', manifest }) });
  cache.clear();
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      let file = path.resolve(build, `.${url.pathname}`);
      if (file !== build && !file.startsWith(build + path.sep)) { res.writeHead(400); return res.end(); }
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
      if (!fs.existsSync(file)) { res.writeHead(404); return res.end(); }
      res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
      if (url.pathname === '/typing-test') {
        let html = await withGeneralPracticeHtml(fs.readFileSync(file, 'utf8'), '/typing-test', res);
        if (url.searchParams.has('no-bootstrap')) html = html.replace(/<script id="th-initial-passages"[^>]*>[\s\S]*?<\/script>/g, '');
        return res.end(html);
      }
      fs.createReadStream(file).pipe(res);
    } catch (error) { res.writeHead(500); res.end(error.message); }
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await puppeteer.launch({headless:true,args:['--no-sandbox'],...(process.env.BROWSER_EXECUTABLE ? {executablePath:process.env.BROWSER_EXECUTABLE}: {})});
  const errors = [];
  let release; let gate = new Promise(r => { release = r; }); let apiFailure = false;
  try {
    fs.mkdirSync(output, {recursive:true});
    const page = await browser.newPage();
    page.on('dialog', dialog => dialog.accept()); // confirm leaving the local running attempt
    page.on('pageerror', e => errors.push(e.message));
    await page.setRequestInterception(true);
    page.on('request', async req => {
      const url = new URL(req.url());
      if (url.pathname.startsWith('/api/')) {
        if (req.method() !== 'GET') return req.abort();
        let body = [], status = 200;
        if (decodeURIComponent(url.pathname).endsWith('/passages/test/' + CATEGORY)) {
          await gate;
          if (apiFailure) {status=503;body={message:'Injected outage'};}
          else body=(await loadGeneralPractice()).passages;
        } else if (url.pathname.includes('/blogs')) body={blogs:[],total:0,totalPages:1};
        return req.respond({status,headers:{'Access-Control-Allow-Origin':origin},contentType:'application/json',body:JSON.stringify(body)});
      }
      return url.origin === origin || ['data:','blob:'].includes(url.protocol) ? req.continue() : req.abort();
    });
    const reactReady = () => page.waitForFunction(() => {const p=document.querySelector('.typing-area');return p && Object.keys(p).some(k=>k.startsWith('__reactProps'));});
    const open = async () => {await page.click('.th-passage-picker-button');await page.waitForSelector('.th-passage-library');};
    const choose = async text => {await page.evaluate(label => {const b=[...document.querySelectorAll('.th-practice-scope button')].find(b=>b.textContent===label);if(!b)throw Error('Missing scope '+label);b.click();},text);};
    await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
    await page.goto(origin+'/typing-test',{waitUntil:'domcontentloaded'}); await reactReady();
    const initial = await page.$eval('.sample-text', e=>e.textContent);
    assert(initial.trim().length > 100, 'public HTML survives React while the API stalls');
    await open(); assert.equal(await page.$$eval('.th-passage-choice', els=>els.length),3); await page.click('.th-passage-library-close');
    release(); await page.waitForNetworkIdle({idleTime:100});
    assert.equal(await page.$eval('.sample-text', e=>e.textContent), initial, 'full bank arrival preserves the daily passage');
    for (const width of [320,390,768,1365]) {
      await page.setViewport({width,height:844,isMobile:width<=900,hasTouch:width<=900});
      // Changing Chrome's mobile emulation can reload the document. Wait for
      // the new React controls before taking element handles or clicking.
      await reactReady(); await page.waitForNetworkIdle({idleTime:100});
      const layout = await page.evaluate(() => ({overflow:document.documentElement.scrollWidth-innerWidth,toolbar:document.querySelector('.test-header').getBoundingClientRect().height}));
      assert.equal(layout.overflow,0,`Page overflow ${width}`);
      if(width<=900)assert(layout.toolbar<170,`Daily toolbar too tall ${width}: ${layout.toolbar}`);
      await open();
      assert.equal(await page.$$eval('.th-passage-choice', els=>els.length),3);
      await choose('All passages (51)'); await page.waitForFunction(()=>document.querySelectorAll('.th-passage-choice').length===51);
      const geometry = await page.$eval('.th-passage-library', e=>({left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right,width:innerWidth,scroll:e.scrollWidth,client:e.clientWidth}));
      assert(geometry.left>=-1 && geometry.right<=geometry.width+1 && geometry.scroll<=geometry.client+1,`Picker overflow ${width}: ${JSON.stringify(geometry)}`);
      assert.equal(await page.$$eval('.th-passage-tag--easy', els=>els.length)>=17,true);
      assert.equal(await page.$$eval('.th-passage-tag--medium', els=>els.length)>=17,true);
      assert.equal(await page.$$eval('.th-passage-tag--hard', els=>els.length)>=17,true);
      await page.screenshot({path:path.join(output,`picker-${width}.png`)});
      await choose('Today’s practice'); await page.waitForFunction(()=>document.querySelectorAll('.th-passage-choice').length===3);
      await page.keyboard.press('Escape');
      assert.equal(await page.$('.th-passage-library'),null);
      assert.equal(await page.$eval('.th-passage-picker-button',e=>document.activeElement===e),true);
      console.log(`PASS daily picker ${width}px: three featured / 51 available, coloured levels and focus return`);
    }
    await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
    await reactReady(); await page.waitForNetworkIdle({idleTime:100});
    await page.click('.test-mobile-settings-toggle'); await page.select('#typing-language','hindi');
    await page.waitForSelector('.sample-text.is-hindi');
    assert.match(await page.$eval('.sample-text',e=>e.textContent),/[\u0900-\u097f]/u);
    await page.click('.test-mobile-settings-toggle'); await open();
    await choose('All passages (51)'); await page.waitForFunction(()=>document.querySelectorAll('.th-passage-choice').length===51);
    await choose('Today’s practice'); await page.keyboard.press('Escape');
    await page.click('.test-mobile-settings-toggle'); await page.select('#typing-language','english'); await page.click('.test-mobile-settings-toggle');
    const typed = initial.slice(0, 12);
    await page.click('.typing-area'); await page.type('.typing-area',typed,{delay:25});
    assert.equal(await page.$eval('.typing-area',e=>e.value),typed);
    assert.equal(await page.$eval('.th-passage-picker-button',e=>e.disabled),true);
    assert(await page.$$eval('.correct-char',els=>els.length)>2);
    assert.equal(await page.$eval('.sample-text',e=>e.textContent),initial);
    // A fresh visit with a failing API retains its own English/Hindi bootstrap.
    apiFailure=true;
    await page.goto(origin+'/typing-test',{waitUntil:'domcontentloaded'}); await reactReady(); await wait(100);
    assert.equal(await page.$eval('.sample-text',e=>e.textContent),initial);
    assert.equal(await page.$('.passage-access-note'),null);
    await page.goto(origin+'/typing-test?no-bootstrap=1',{waitUntil:'networkidle0'}); await reactReady();
    assert.match(await page.$eval('.passage-access-note',e=>e.textContent),/Retry passages/);
    assert.equal(await page.$eval('.sample-text',e=>e.textContent),'');
    assert.deepEqual(errors,[]);
    console.log('PASS published general bank: stalled startup, bilingual selection, active-attempt lock and own-only outage behaviour.');
  } finally {
    release(); await browser.close(); await new Promise(r=>server.close(r));
    Passage.find=oldFind; Publication.findById=oldPublication; cache.clear();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
