// Offline browser checks for mobile controls, typing interactions and honest
// product error states. Run after build: BUILD_PATH=build-next node scripts/mobile-regression.cjs
// Public API fixtures below are local test data; no backend/database is started.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const puppeteer = require('puppeteer');
const frontend = path.resolve(__dirname, '..');
const build = path.resolve(frontend, process.env.BUILD_PATH || 'build');
const passage = 'The quick brown fox jumps over the lazy dog. '.repeat(45).trim();
const course = { _id: 'test-course', courseId: 'ssc-chsl', title: 'SSC CHSL', description: 'Test course', category: 'SSC', originalPrice: 199, discountedPrice: 79, validityMonths: 6, isActive: true, features: [], featured: true };
const cglCourse = { ...course, _id: 'test-cgl', courseId: 'ssc-cgl', title: 'SSC CGL', discountedPrice: 137 };
const sscLiveSchedule = {
  serverNow: '2026-10-29T08:00:00Z',
  exams: ['/ssc-cgl-test', '/ssc-chsl-test'].map(practicePath => ({
    practicePath, status: 'later-today', startTime: '19:00', endTime: '21:00', allDay: false,
  })),
};
const article = { _id: 'test-article', slug: 'test-article', title: 'Typing practice guide', content: '<p>A local article fixture for checking card controls.</p>', createdAt: '2026-09-29', updatedAt: '2026-09-29', category: 'typing-tips', views: 1234, likes: 123 };
const product = { _id: 'test-product', slug: 'test-product', title: 'Test keyboard', description: 'Local test fixture', images: ['/images/Main_LOGO.webp'], features: [], specs: {}, originalPrice: 100, discountedPrice: 90, currency: 'INR', rating: 0, reviewCount: 0, isActive: true, productType: 'affiliate', affiliateUrl: 'https://example.com', category: 'keyboard' };
const mime = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };

async function main() {
  assert.ok(fs.existsSync(path.join(build, 'spa-shell.html')), 'Build and prerender before running this test');
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = path.resolve(build, `.${pathname}`);
    if (!file.startsWith(`${build}${path.sep}`) && file !== build) { res.writeHead(400); return res.end(); }
    if (fs.existsSync(file) && fs.statSync(file).isFile()) {
      res.setHeader('Content-Type', mime[path.extname(file)] || 'text/plain');
      return fs.createReadStream(file).pipe(res);
    }
    res.setHeader('Content-Type', 'text/html');
    // Render only the route under test, never mount a Home snapshot elsewhere.
    fs.createReadStream(path.join(build, pathname === '/' ? 'index.html' : 'spa-shell.html')).pipe(res);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = process.env.PREVIEW_ORIGIN || `http://127.0.0.1:${server.address().port}`;
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'], ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {}) });
  const failures = [];
  let productStatus = 200;
  let courseStatus = 200;
  let activeCoupons = [];
  try {
    const pending = new Set();
    const createPage = async () => {
      const target = await browser.newPage();
      // Real font files still load; avoid Chromium's cached-font/interception
      // bookkeeping carrying unfinished requests across hard navigations.
      await target.setCacheEnabled(false);
      target.on('pageerror', err => failures.push(err.message));
      await target.setRequestInterception(true);
      target.on('request', req => {
        const url = new URL(req.url());
        if (url.pathname.startsWith('/api/')) {
          const headers = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true', 'Access-Control-Allow-Headers': req.headers()['access-control-request-headers'] || 'content-type', 'Access-Control-Allow-Methods': 'GET, OPTIONS' };
          if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers });
          let body = {}, status = 200;
          if (url.pathname.includes('/passages/')) body = [{ id: 1, title: 'Practice passage', content: passage,
            ...(decodeURIComponent(url.pathname).endsWith('/General Daily Practice') ? {legacyGeneralPractice:true} : {}) }];
          else if (url.pathname === '/api/courses') { body = courseStatus === 200 ? [course, cglCourse] : { message: 'Unavailable' }; status = courseStatus; }
          else if (url.pathname === '/api/live-exams') body = sscLiveSchedule;
          else if (url.pathname.includes('/coupons/')) body = activeCoupons;
          else if (url.pathname.includes('/hero-slides/')) body = [];
          else if (url.pathname.includes('/products/slug/')) { body = productStatus === 200 ? product : { message: 'Fixture error' }; status = productStatus; }
          else if (url.pathname.includes('/products/')) { body = { message: 'Unavailable' }; status = 503; }
          else if (url.pathname.includes('/blogs/categories')) body = [];
          else if (url.pathname.includes('/blogs')) body = { blogs: [article], totalPages: 1, total: 1 };
          else if (url.pathname.includes('/certificates/verify/')) body = { success: true, certificate: { userName: 'Local Test Candidate', fatherName: 'Local Test Parent', typingSpeed: 40, accuracy: 98, testDate: '2026-09-28', certificateId: 'LOCAL-TEST', verificationCode: 'VC-LOCAL' } };
          return req.respond({ status, contentType: 'application/json', headers, body: JSON.stringify(body) });
        }
        return url.origin === origin || ['data:', 'blob:'].includes(url.protocol) ? req.continue() : req.abort();
      });
      target.on('request', request => pending.add(request));
      target.on('requestfinished', request => pending.delete(request));
      target.on('requestfailed', request => pending.delete(request));
      return target;
    };
    let page = await createPage();
    const go = async route => {
      // A hard navigation is a new fixture. Dispose the old document so
      // cancelled certificate/font loads cannot remain in Puppeteer's idle
      // accounting. In-app CTA navigation below is still tested on one page.
      const viewport = page.viewport();
      await page.close();
      pending.clear();
      page = await createPage();
      if (viewport) await page.setViewport(viewport);
      try {
        await page.goto(origin + route, { waitUntil: 'networkidle0' });
        // Home starts its bundle only after the first contentful paint, which can
        // follow network idle in headless runs; test the page React controls.
        await page.waitForFunction(() => {
          const root = document.getElementById('root');
          return !root || Object.keys(root).some(key => key.startsWith('__reactContainer'));
        });
        await page.waitForNetworkIdle({ idleTime: 300 });
        await page.evaluate(async () => { document.documentElement.style.scrollBehavior = 'auto'; await document.fonts.ready; });
      } catch (error) {
        console.error('Navigation diagnostic:', { route, url: page.url(), pending: [...pending].map(request => request.url()) });
        throw error;
      }
    };
    const fits = async selector => {
      try { await page.waitForSelector(selector); }
      catch (err) {
        console.error('Missing UI diagnostic:', await page.evaluate(() => ({ url: location.href, title: document.title, appError: document.getElementById('root')?.dataset.appError, text: document.body.innerText.slice(0, 900) })), failures);
        throw err;
      }
      await page.$eval(selector, el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const rects = await page.$$eval(selector, els => els.filter(e => e.getBoundingClientRect().width).map(e => {
        // Cards inside a phone swipe row sit partly off-screen by design; the
        // row itself must still fit the viewport.
        let box = e;
        for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
          if (/(auto|scroll)/.test(getComputedStyle(p).overflowX) && getComputedStyle(p).scrollSnapType !== 'none') { box = p; break; }
        }
        const r = box.getBoundingClientRect();
        return { text: e.getAttribute('aria-label') || e.className, left: r.left, right: r.right, width: innerWidth };
      }));
      assert.ok(rects.length, `Missing ${selector}`);
      for (const r of rects) assert.ok(r.left >= -1 && r.right <= r.width + 1, `${selector} clipped: ${JSON.stringify(r)}`);
    };
    for (const width of (process.env.MOBILE_WIDTHS || '320,360,390,430').split(',').map(Number)) {
      await page.setViewport({ width, height: 780, isMobile: true, hasTouch: true });
      await go('/');
      const ticker = await page.$eval('.home-hero-ticker-group:not([aria-hidden])', el => el.textContent);
      assert.ok(ticker.includes('SSC CGL DEST practice') && ticker.includes('7:00 PM – 9:00 PM IST'), 'SSC spotlight must show the practice link and the API-provided live window');
      assert.ok(!ticker.includes('December 2026 (tentative)'), 'SSC spotlight must not repeat the old tentative exam date');
      assert.equal(await page.$eval('.home-hero-ticker-group a', el => el.getAttribute('href')), '/ssc-cgl-test');
      await fits('header .brand-logo-lockup,header .mobile-menu-btn,header .header-telegram-mobile');
      await page.click('.mobile-menu-btn');
      assert.equal(await page.$eval('.mobile-menu-btn', e => e.getAttribute('aria-expanded')), 'true');
      await fits('#primary-navigation');
      await page.click('.mobile-menu-btn');
      assert.equal(await page.$eval('body', e => e.classList.contains('nav-open')), false);
      await page.keyboard.press('a');
      // The hero slider replaced the speed gauge: the h1 slide must be showing,
      // the wide-screen typing mascot must stay hidden on phones, and a stray
      // key press must not move the slides.
      assert.equal(await page.$eval('#home-page .hero-slide.is-active h1', e => Boolean(e.textContent.trim())), true, 'Hero must show the h1 slide');
      // The mascot is in the Home snapshot (desktop LCP), so phones carry its
      // markup; it must take no box there.
      assert.equal(await page.$eval('#home-page .hero-mascot', e => {
        const r = e.getBoundingClientRect();
        return getComputedStyle(e).display === 'none' && r.width === 0 && r.height === 0;
      }), true, 'Typing mascot must stay hidden on phones');
      // The hero keeps zoom: 0.9 on phones, so compare the buttons with the
      // hero's own box (same coordinate space) rather than the viewport.
      const heroButtons = await page.evaluate(() => {
        const hero = document.querySelector('#home-page .hero-section').getBoundingClientRect();
        return [...document.querySelectorAll('#home-page .hero-slide.is-active .hero-slide-actions .th-btn')]
          .map(b => b.getBoundingClientRect())
          .map(r => ({ inside: r.left >= hero.left - 1 && r.right <= hero.right + 1, left: r.left, right: r.right, heroLeft: hero.left, heroRight: hero.right }));
      });
      assert.equal(heroButtons.length, 2, 'Hero must show its two action buttons');
      for (const b of heroButtons) assert.ok(b.inside, `Hero button outside the hero: ${JSON.stringify(b)}`);
      for (const [route, selector] of [
        ['/typing-course', '.tcl-category-dropdown,.tcl-search-input,.tcl-search-submit-btn'],
        ['/blog', '.blog-category-dropdown,.blog-search-input,.blog-search-submit-btn'],
        ['/typegear', '.amazon-category-dropdown,.amazon-search-input,.amazon-search-submit-btn,.amazon-action-btn'],
        ['/certificate-verification', '.cv-support-actions .th-btn']
      ]) {
        await go(route); await fits(selector);
        if (route === '/typing-course') {
          await page.waitForSelector('.course-card');
          await fits('.course-card,.why-feature-pill-card,.tcl-pricing-card');
          // Benefits must not squeeze four to a row: either one column, or a
          // swipe row whose cards keep most of the viewport width.
          const benefits = await page.$eval('.why-grid-container', e => ({
            cols: getComputedStyle(e).gridTemplateColumns.split(' ').length,
            swipe: getComputedStyle(e).scrollSnapType !== 'none' && /(auto|scroll)/.test(getComputedStyle(e).overflowX),
            narrowest: Math.min(...[...e.children].map(c => c.getBoundingClientRect().width)) / e.getBoundingClientRect().width
          }));
          assert.ok(benefits.cols === 1 || (benefits.swipe && benefits.narrowest >= 0.7), `Course benefits must stack or swipe on phones: ${JSON.stringify(benefits)}`);
        }
        if (route === '/certificate-verification') {
          await page.type('#verificationCode', 'VC-LOCAL');
          await page.type('#candidateName', 'Local Test Candidate');
          await page.click('.cv-form button[type="submit"]');
          await page.waitForSelector('.official-certificate-root');
          assert.ok(await page.$eval('.official-certificate-root', e => e.textContent.includes('Local Test Candidate')), 'Certificate must render even when remote fonts are blocked');
        }
      }
      await go('/typing-test');
      await fits('.typing-test-container .test-main,.typing-test-container .result-section');
      await page.click('.test-mobile-settings-toggle');
      const controls = await page.$$eval('.selector-group select', els => els.map(e => ({ h: e.getBoundingClientRect().height, size: parseFloat(getComputedStyle(e).fontSize) })));
      assert.ok(controls.every(x => x.h >= 43 && x.size >= 16), 'Phone selectors must be legible and touch-sized');
      await page.click('.test-mobile-settings-toggle');
      console.log(`Mobile layout and menu passed: ${width}px`);
    }
    await page.setViewport({ width: 320, height: 780, isMobile: true, hasTouch: true });
    await go('/blog');
    await fits('.blog-actions .copy-link-btn,.blog-actions .share-btn,.blog-actions .like-btn');
    await go('/create-test');
    await fits('.ct-tool-tab');
    const builderFields = await page.$$eval('input.ct-control-field,select.ct-control-field', els => els.map(e => ({ height: e.getBoundingClientRect().height, font: parseFloat(getComputedStyle(e).fontSize) })));
    assert.ok(builderFields.length >= 2 && builderFields.every(e => e.height >= 43 && e.font >= 16), 'Stacked builder fields must keep their height and legible text');
    const builderActions = await page.$$eval('.ct-generate-btn,.ct-action-btn', els => els.map(e => e.getBoundingClientRect().height));
    assert.ok(builderActions.length && builderActions.every(height => height >= 43), 'Mobile builder actions must be touch-sized');
    const customTab = await page.$$('.ct-tool-tab');
    await customTab[1].click();
    await fits('.ct-textarea');

    // The course home (v2) dropped the auto-playing finger demo; on a phone the
    // sales hero must render with its actions inside the viewport.
    await go('/courses/complete-typing-course');
    await page.waitForSelector('#complete-typing-course-page .ctc-title');
    await fits('#complete-typing-course-page .ctc-hero-actions .th-btn');
    assert.equal(await page.$('.text-typed'), null, 'The old auto-playing demo is gone from the course page');
    console.log('Blog sharing controls and course page on phones passed.');

    // Off-screen guide sections and the footer can defer layout on phones.
    // Their shortcuts and links still need to reveal the actual content.
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await go('/mp-cpct-test');
    const sourceLink = '.exam-guide-nav a[href$="-sources"]';
    const sourceSection = await page.$eval(sourceLink, link => link.getAttribute('href'));
    assert.equal(await page.$eval(sourceSection, el => getComputedStyle(el).contentVisibility), 'auto');
    await page.click(sourceLink);
    const inViewport = selector => {
      const box = document.querySelector(selector)?.getBoundingClientRect();
      return box && box.top >= 0 && box.bottom <= innerHeight && box.height > 0;
    };
    await page.waitForFunction(inViewport, {}, `${sourceSection} h2`);
    const footerLink = '#site-footer a[href="/about-us"]';
    await page.focus(footerLink);
    await page.waitForFunction(inViewport, {}, footerLink);
    assert.equal(await page.$eval(footerLink, link => link === document.activeElement), true);
    console.log('Mobile exam guide shortcuts and deferred footer focus passed.');

    // Simulate the shortened viewport while typing with a software keyboard.
    await page.setViewport({ width: 390, height: 420, isMobile: true, hasTouch: true });
    await go('/typing-test');
    await page.waitForSelector('.sample-text .word');
    await page.evaluate(() => { window.__firstPassageWord = document.querySelector('.sample-text .word'); });
    assert.equal(await page.$$eval('.sample-text .passage-char', nodes => nodes.length), 0, 'Startup keeps the passage compact');
    await page.click('.typing-area');
    assert.ok(await page.evaluate(() => window.__firstPassageWord === document.querySelector('.sample-text .word')), 'Starting must reuse the same word wrappers during focus');
    assert.equal(await page.$$eval('.sample-text .passage-char', nodes => nodes.length), 0, 'Focus does not create highlight spans');
    await page.evaluate(() => {
      window.__highlightMutations = 0;
      new MutationObserver(records => { window.__highlightMutations += records.length; }).observe(document.querySelector('.sample-text'), { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    });
    const beforeY = await page.evaluate(() => scrollY);
    await page.type('.typing-area', 'The ', { delay: 40 });
    const correctChars = () => Array.from(document.querySelectorAll('.sample-text .correct-char'))
      .reduce((length, node) => length + node.textContent.length, 0);
    await page.waitForFunction(() => document.querySelector('.sample-text .correct-char')?.textContent === 'The');
    const state = await page.evaluate(() => ({ y: scrollY, mutations: window.__highlightMutations }));
    assert.ok(Math.abs(state.y - beforeY) <= 2, 'Passage highlighting must not scroll the page away from the input');
    assert.equal(await page.evaluate(correctChars), 3);
    assert.ok(state.mutations < 40, `One word must not rewrite a whole passage: ${state.mutations} mutations`);
    await page.keyboard.press('Backspace');
    await page.keyboard.press('Backspace');
    // Live highlights intentionally run after a frame and a queued task. Wait
    // for the observable result instead of racing a fixed 100ms sleep on CI.
    await page.waitForFunction(() => document.querySelector('.typing-area')?.value === 'Th'
      && document.querySelector('.sample-text .correct-char')?.textContent === 'Th', { timeout: 2000 });
    assert.equal(await page.$eval('.typing-area', e => e.value), 'Th');
    assert.equal(await page.evaluate(correctChars), 2);
    // Software keyboards can insert text without dispatching keydown. They
    // commit a word at a time; one huge insert is refused like a paste.
    for (const chunk of passage.slice(2, 450).match(/\S*\s*/g).filter(Boolean)) {
      await page.keyboard.sendCharacter(chunk);
    }
    await new Promise(r => setTimeout(r, 150));
    assert.ok(await page.$eval('.sample-text-container', e => e.scrollTop > 0), 'Passage pane must follow a longer attempt');
    assert.ok(Math.abs(await page.evaluate(() => scrollY) - beforeY) <= 2, 'Longer input must not move the outer page');
    const actions = await page.$$('.control-buttons .btn-danger');
    let submit;
    for (const action of actions) if (await action.evaluate(e => e.textContent.includes('Submit'))) submit = action;
    assert.ok(submit, 'Submit action must be available during a test');
    await submit.click();
    await page.waitForSelector('.typing-report-modal');
    assert.ok(await page.$eval('.typing-report-modal', e => e.textContent.includes('Gross')));
    console.log(`Typing/keyboard viewport passed; ${state.mutations} highlight mutations for one word`);

    // The longer exam-specific offer must fit small phones and desktop, keep a
    // failed short attempt failed, and lead through the course landing page.
    for (const [route, courseId, label] of [
      ['/ssc-cgl-test', 'ssc-cgl', 'Explore SSC CGL Course'],
      ['/ssc-chsl-test', 'ssc-chsl', 'Explore SSC CHSL Course'],
    ]) {
      for (const width of [320, 390, 1365]) {
        // A fresh page avoids carrying a mobile-emulation reload and cancelled
        // font requests into the next desktop navigation on Windows Chromium.
        await page.close();
        pending.clear();
        page = await createPage();
        await page.setViewport({ width, height: 844, isMobile: width < 900, hasTouch: width < 900 });
        await go(route);
        await page.type('.typing-area', 'The quick brown fox ', { delay: 40 });
        const buttons = await page.$$('.control-buttons .btn-danger');
        let submitTest;
        for (const button of buttons) if (await button.evaluate(el => el.textContent.includes('Submit'))) submitTest = button;
        assert.ok(submitTest, 'Test submission stays available');
        // Keyboard activation also verifies the button remains accessible;
        // Puppeteer 22's pointer coordinates predate standard CSS zoom bounds.
        await submitTest.focus();
        await page.keyboard.press('Enter');
        await page.waitForSelector('.typing-report-modal');
        await fits('.typing-report-offer');
        await fits('.report-offer-btn');
        const offer = await page.$eval('.typing-report-offer', el => ({
          text: el.textContent, overflows: el.scrollWidth > el.clientWidth + 1,
          href: el.querySelector('.report-offer-btn').getAttribute('href'),
        }));
        assert.ok(offer.text.includes('Practice target not met yet') && !offer.text.includes('Practice target met.'), 'Speed alone must not claim a pass');
        assert.ok(offer.text.includes(label) && !offer.overflows, `Offer must fit at ${width}px`);
        assert.equal(offer.href, `/courses/${courseId}`);
        if (process.env.SSC_PREVIEW_DIR) {
          fs.mkdirSync(process.env.SSC_PREVIEW_DIR, { recursive: true });
          await page.screenshot({ path: path.join(process.env.SSC_PREVIEW_DIR, `${courseId}-${width}.png`) });
        }
        await page.focus('.report-offer-btn');
        await page.keyboard.press('Enter');
        try { await page.waitForSelector('.course-enroll-actions'); }
        catch (error) {
          console.error('Course CTA diagnostic:', await page.evaluate(() => ({
            url: location.href, dialog: Boolean(document.querySelector('[role="dialog"]')),
            text: document.body.innerText.slice(0, 700),
          })));
          throw error;
        }
        assert.equal(new URL(page.url()).pathname, `/courses/${courseId}`);
        assert.equal(await page.$('.typing-report-modal'), null);
        assert.equal(await page.$('[role="dialog"]'), null, 'Course CTA must open details before sign-in or checkout');
      }
    }
    console.log('CGL/CHSL scorecard offers and landing-page navigation passed at 320/390/1365px.');

    // A temporary catalogue failure must not invent a price or enable checkout.
    for (const status of [503, 200]) {
      courseStatus = status;
      await go('/courses/ssc-chsl');
      const enrollment = await page.$eval('.course-enroll-actions .th-btn--primary', e => ({ text: e.textContent, disabled: e.disabled }));
      assert.equal(enrollment.disabled, status !== 200);
      if (status === 503) assert.ok(enrollment.text.includes('unavailable') && !enrollment.text.includes('₹'));
      else assert.ok(enrollment.text.includes('79'));
    }
    console.log('Course catalogue failure and recovered live price passed.');

    for (const status of [404, 503, 200]) {
      productStatus = status;
      await go('/products/test-product');
      const data = await page.evaluate(() => ({ text: document.body.innerText, noindex: [...document.querySelectorAll('meta[name="robots"]')].some(e => e.content.includes('noindex')) }));
      assert.ok(!data.text.includes('3,420') && !data.text.includes('Redragon K552'), 'No fabricated product fallback');
      if (status === 404) assert.ok(data.noindex && data.text.includes('Product Not Found'));
      if (status === 503) assert.ok(!data.noindex && data.text.includes('temporarily unavailable'));
      if (status === 200) assert.ok(data.text.includes('Test keyboard') && !data.text.includes('(0 ratings)'));
    }
    activeCoupons = [{
      code: 'XMAS15', title: 'Christmas Offer', discountType: 'percentage', discountValue: 15,
      validTo: new Date(Date.now() + 86_400_000).toISOString(),
    }];
    await page.setViewport({ width: 390, height: 780, isMobile: true, hasTouch: true });
    await go('/');
    await page.waitForFunction(() => document.querySelector('.home-hero-ticker-group')?.textContent.includes('XMAS15'));
    const offerLink = await page.$eval('.home-hero-ticker-group a', link => ({ href: link.getAttribute('href'), text: link.textContent }));
    assert.equal(offerLink.href, '/typing-course');
    assert.match(offerLink.text, /View Offer/);
    const offerTicker = await page.$eval('.home-hero-ticker-group', el => el.textContent);
    assert.match(offerTicker, /15% off paid typing courses.*XMAS15.*IST/);
    assert.doesNotMatch(offerTicker, /Christmas Offer/);
    assert.match(await page.$eval('.hero-slide.is-active.hero-promotion', el => el.textContent), /15% OFF.*XMAS15/);
    assert.equal(await page.$eval('.hero-slide.is-active.hero-promotion a', el => el.getAttribute('href')), '/typing-course');
    assert.equal(await page.$$eval('.hero-slider h1', headings => headings.length), 1);
    await fits('.hero-slide.is-active.hero-promotion .th-christmas-offer');
    console.log('Active December coupon leads the Home ticker without an extra heading.');
    assert.deepEqual(failures, [], 'No uncaught browser errors');
    console.log('Product 404/transient-error/valid-data checks passed.');
  } finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
}
main().catch(err => { console.error(err); process.exitCode = 1; });
