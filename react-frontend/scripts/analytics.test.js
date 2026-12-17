// Offline browser/loader regression: no DB and no real Analytics submissions.
const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const puppeteer = require('puppeteer');
const frontend = path.resolve(__dirname, '..');
const template = fs.readFileSync(path.join(frontend, 'public/index.html'), 'utf8');
const bootstrap = template.match(/<script>\s*(window\.dataLayer[\s\S]*?)<\/script>/)[1];
// Isolated AdSense fixtures need the same host predicate as the page.
const productionHost = bootstrap.match(/function thProductionHost[\s\S]*?window\.thProductionHost = thProductionHost;/)[0];
const adsBootstrap = productionHost + '\n' + template.match(/<script>\s*(\(function deferThirdParties\(\)[\s\S]*?)<\/script>/)[1];

for (const [hostname, port = ''] of [
  ['192.168.1.12', '3000'], ['[::1]'], ['preview.typinghub.in'],
  ['typinghub.in.example.org'], ['typinghub.in', '3200'], [''], ['localhost'],
]) {
  const context = {
    location: { hostname, port, pathname: '/typing-test' },
    document: {},
    setTimeout: () => assert.fail('Unexpected timer on ' + hostname),
    addEventListener: () => assert.fail('Unexpected listener on ' + hostname),
  };
  context.window = context;
  vm.runInNewContext(bootstrap, context);
  vm.runInNewContext(adsBootstrap, context);
  assert.equal(context['ga-disable-G-815F7YF0FN'], true);
  assert.equal(context.thAdsAllowed, undefined);
  assert.equal(context.thMaybeLoadAds, undefined);
}

// If the current route changes during the paint delay, honour the new route.
{
  const timers = [];
  const context = {
    location: { hostname: 'typinghub.in', pathname: '/' },
    document: { getElementById: () => assert.fail('GA4 should stay off on admin pages') },
    setTimeout: fn => timers.push(fn),
  };
  context.window = context;
  vm.runInNewContext(bootstrap, context);
  assert.ok(timers.length);
  context.location.pathname = '/admin/dashboard';
  timers.forEach(fn => fn());
}

for (const hostname of ['typinghub.in', 'www.typinghub.in', 'localhost', '127.0.0.1']) {
  for (const frameRuns of [true, false]) {
    const appended = [];
    const frames = [];
    const timers = [];
    const context = {
      location: { hostname },
      document: {
        readyState: 'loading',
        createElement: () => ({}),
        getElementById: id => appended.find(script => script.id === id),
        head: { appendChild: script => appended.push(script) }
      },
      addEventListener: () => assert.fail('Analytics must not depend on a later load event'),
      requestAnimationFrame: callback => frames.push(callback),
      setTimeout: (callback, delay) => timers.push({ callback, delay }),
    };
    context.window = context;
    vm.runInNewContext(bootstrap, context);
    const local = ['localhost', '127.0.0.1'].includes(hostname);
    assert.equal(appended.length, 0, 'The tag must not compete with the first paint');
    assert.equal(context['ga-disable-G-815F7YF0FN'] === true, local);
    assert.equal(context.dataLayer[1][1], 'G-815F7YF0FN');
    assert.equal(context.dataLayer[1][2].send_page_view, false,
      'The router reports every view, so the config command must not send one too');
    if (local) {
      assert.equal(frames.length + timers.length, 0, 'Local development never schedules the tag');
      continue;
    }
    const fallback = timers.find(timer => timer.delay > 0);
    assert.ok(fallback && fallback.delay <= 1500,
      'A short timer must load the tag where frames never run (background tabs)');
    if (frameRuns) {
      // Right after the first frame: the frame callback queues a zero-delay task.
      assert.equal(frames.length, 1);
      frames[0]();
      const afterFrame = timers.find(timer => timer.delay === 0);
      assert.ok(afterFrame, 'The frame callback must defer the download to the next task');
      afterFrame.callback();
    } else {
      fallback.callback();
    }
    assert.equal(appended.length, 1);
    assert.equal(appended[0].async, true);
    assert.equal(appended[0].fetchPriority, 'low');
    assert.equal(appended[0].src, 'https://www.googletagmanager.com/gtag/js?id=G-815F7YF0FN');
    for (const timer of timers) timer.callback();
    vm.runInNewContext(bootstrap, context);
    for (const timer of timers) timer.callback();
    assert.equal(appended.length, 1, 'Do not download the tag twice');
  }
}

// Automated browsers, admin routes, and logged-in admins never download or send GA4.
for (const scenario of [
  { hostname: 'typinghub.in', navigator: { webdriver: true } },
  { hostname: 'typinghub.in', pathname: '/admin/dashboard' },
  { hostname: 'typinghub.in', pathname: '/admin-secret-9382xj' },
  { hostname: 'typinghub.in', pathname: '/ssc-cgl-test', adminToken: 'admin-jwt' },
]) {
  const appended = [];
  const frames = [];
  const timers = [];
  const context = {
    location: { hostname: scenario.hostname, pathname: scenario.pathname || '/' },
    navigator: scenario.navigator,
    localStorage: { getItem: k => (k === 'admin_accessToken' ? (scenario.adminToken || null) : null) },
    document: {
      readyState: 'loading',
      createElement: () => ({}),
      getElementById: id => appended.find(script => script.id === id),
      head: { appendChild: script => appended.push(script) }
    },
    addEventListener: () => assert.fail('Disabled analytics must not register load listeners'),
    requestAnimationFrame: callback => frames.push(callback),
    setTimeout: (callback, delay) => timers.push({ callback, delay }),
  };
  context.window = context;
  vm.runInNewContext(bootstrap, context);
  assert.equal(context['ga-disable-G-815F7YF0FN'], true);
  assert.equal(frames.length + timers.length + appended.length, 0);
}

// Where paint timing exists, the first (often blank) frame is not enough: the
// tag waits for the first contentful paint and the fonts it uses, or it lands
// before the hero text's final paint and Lighthouse counts it towards LCP.
const paintGate = (async () => {
  const appended = [];
  const frames = [];
  const timers = [];
  const observers = [];
  let fontsLoaded;
  const context = {
    location: { hostname: 'typinghub.in' },
    document: {
      readyState: 'loading',
      createElement: () => ({}),
      getElementById: id => appended.find(script => script.id === id),
      head: { appendChild: script => appended.push(script) },
      fonts: { ready: new Promise(resolve => { fontsLoaded = resolve; }) }
    },
    performance: { getEntriesByName: () => [] },
    PerformanceObserver: function (callback) {
      observers.push(this);
      this.callback = callback;
      this.observe = options => { this.options = options; };
      this.disconnect = () => { this.disconnected = true; };
    },
    addEventListener: () => assert.fail('Analytics must not depend on a later load event'),
    requestAnimationFrame: callback => frames.push(callback),
    setTimeout: (callback, delay) => timers.push({ callback, delay })
  };
  context.window = context;
  vm.runInNewContext(bootstrap, context);
  const flush = () => new Promise(resolve => setImmediate(resolve));
  assert.equal(observers.length, 1);
  assert.equal(observers[0].options.type, 'paint');
  observers[0].callback({ getEntriesByName: name => (name === 'first-paint' ? [{}] : []) });
  await flush();
  assert.equal(frames.length, 0, 'A non-contentful paint must not start the tag');
  observers[0].callback({ getEntriesByName: name => (name === 'first-contentful-paint' ? [{}] : []) });
  assert.equal(observers[0].disconnected, true);
  await flush();
  assert.equal(frames.length, 0, 'The tag waits for the fonts used by the first paint');
  fontsLoaded();
  await flush();
  assert.equal(frames.length, 1, 'One frame paints with the loaded fonts first');
  frames[0]();
  const afterFrame = timers.find(timer => timer.delay === 0);
  assert.ok(afterFrame);
  afterFrame.callback();
  assert.equal(appended.length, 1);
  assert.ok(timers.some(timer => timer.delay > 0 && timer.delay <= 1500), 'The fallback timer stays');
})();

// The service worker block: register() already fetches and compares sw.js, and
// an extra update() right behind it rejected with "Failed to update a
// ServiceWorker" whenever an audit tore the page down mid-fetch (a console
// error on every PageSpeed run). Later update() calls must swallow rejections.
const swBlock = template.match(/<!-- Service Worker \/ PWA -->\s*<script>([\s\S]*?)<\/script>/)[1];
assert.match(swBlock, /serviceWorker\.register\('\/sw\.js'\)\s*\.catch\(/, 'register() is followed only by its catch');
assert.doesNotMatch(swBlock, /registration\.update\(\)/, 'No update() right after register()');
assert.match(swBlock, /return reg\.update\(\);\s*\}\)\.catch\(/, 'The visibility update() must not leave an unhandled rejection');

// Repeating the config command re-initialised the tag and produced a second
// page_view on every load, so the router has to emit an explicit event instead.
const tracker = fs.readFileSync(path.join(frontend, 'src/components/common/RouteAnalyticsTracker.tsx'), 'utf8');
assert.match(tracker, /gtag\('event', 'page_view'/, 'The router must report views as a page_view event');
assert.doesNotMatch(tracker, /gtag\('config'/, 'A repeated config command double-counts every page load');

// AdSense stays off the critical path, but a review crawler fires none of the
// interaction events, so the fallback has to be bounded and independent of `load`.
for (const hostname of ['typinghub.in', 'localhost']) {
  const appended = [];
  const windowEvents = [];
  const documentEvents = [];
  const timers = [];
  const context = {
    location: { hostname },
    document: {
      readyState: 'loading',
      createElement: () => ({}),
      getElementById: id => appended.find(script => script.id === id),
      head: { appendChild: script => appended.push(script) },
      addEventListener: (name, handler) => documentEvents.push({ name, handler })
    },
    addEventListener: (name, handler) => windowEvents.push({ name, handler }),
    removeEventListener: () => {},
    setTimeout: (handler, delay) => timers.push({ handler, delay })
  };
  context.window = context;
  vm.runInNewContext(adsBootstrap, context);

  if (hostname === 'localhost') {
    assert.deepEqual([windowEvents.length, documentEvents.length, appended.length], [0, 0, 0]);
    continue;
  }

  assert.deepEqual(windowEvents.map(event => event.name).sort(), ['keydown', 'pointerdown', 'touchstart']);
  assert.deepEqual(documentEvents.map(event => event.name), ['DOMContentLoaded'],
    'Ads must not wait for the load event, which sits behind slow images');

  documentEvents[0].handler();
  assert.equal(timers.length, 1);
  assert.ok(timers[0].delay <= 3000,
    `Ad fallback delay ${timers[0].delay}ms is too long for a review crawler to observe`);

  timers[0].handler();
  assert.deepEqual(appended.map(script => script.id), ['th-google-adsense', 'th-google-fc', 'th-cuelinks']);
  assert.equal(context.cId, '308011');
  assert.ok(appended[0].src.includes('ca-pub-9840881106215536'));
  assert.equal(appended[0].crossOrigin, 'anonymous');
}

// Course pages and private/near-empty/timed-exam pages never load AdSense; other partner
// scripts still load, and the router can bring ads back on an ordinary page.
for (const [pathname, wantsAds] of [
  ['/courses/ssc-cgl', false],
  ['/typing-course', false],
  ['/user/dashboard', false],
  ['/dashboard', false],
  ['/competition-test', false],
  ['/competition-results', false],
  ['/live-exam/6ad38b1af4329ba45d0d8fbb', false],
  ['/admin/dashboard', false],
  ['/Admin/Dashboard', false],
  ['/COURSES/ssc-cgl', false],
  ['/blog/preview', false],
  ['/create-test/testing/', false],
  ['/blog/preview-typing', true],
  ['/create-test', true],
  ['/ssc-cgl-test', true],
]) {
  const appended = [];
  const timers = [];
  const context = {
    location: { hostname: 'typinghub.in', pathname },
    document: {
      readyState: 'complete',
      createElement: () => ({}),
      getElementById: id => appended.find(script => script.id === id),
      head: { appendChild: script => appended.push(script) },
      addEventListener: () => {},
      documentElement: { classList: { toggle: () => {} } }
    },
    addEventListener: () => {},
    removeEventListener: () => {},
    setTimeout: (handler, delay) => timers.push({ handler, delay })
  };
  context.window = context;
  vm.runInNewContext(adsBootstrap, context);
  timers[0].handler();
  const ids = appended.map(script => script.id);
  assert.equal(ids.includes('th-google-adsense'), wantsAds, `${pathname} ${wantsAds ? 'loads' : 'must not load'} AdSense`);
  assert.equal(ids.includes('th-google-fc'), wantsAds, `${pathname} ${wantsAds ? 'loads' : 'must not load'} the ad blocking recovery tag`);
  assert.ok(ids.includes('th-cuelinks'), `${pathname} still loads the partner link script`);
  if (!wantsAds) {
    context.location.pathname = '/typing-test';
    context.thMaybeLoadAds();
    assert.ok(appended.some(script => script.id === 'th-google-adsense'), 'Leaving an ad-free page loads AdSense for the ordinary page');
  }
}

// Automated browsers and logged-in admin sessions must never fire live AdSense scripts or reserve ad space.
for (const blockCase of [
  { name: 'webdriver', navigator: { webdriver: true } },
  { name: 'admin session', adminToken: 'admin-jwt' },
]) {
  const appended = [];
  const timers = [];
  const classState = { enabled: false };
  const context = {
    location: { hostname: 'typinghub.in', pathname: '/ssc-cgl-test' },
    navigator: blockCase.navigator,
    localStorage: { getItem: k => (k === 'admin_accessToken' ? (blockCase.adminToken || null) : null) },
    document: {
      readyState: 'complete',
      createElement: () => ({}),
      getElementById: id => appended.find(script => script.id === id),
      head: { appendChild: script => appended.push(script) },
      addEventListener: () => {},
      documentElement: { classList: { toggle: (_name, val) => { classState.enabled = Boolean(val); } } }
    },
    addEventListener: () => {},
    removeEventListener: () => {},
    setTimeout: (handler, delay) => timers.push({ handler, delay })
  };
  context.window = context;
  vm.runInNewContext(adsBootstrap, context);
  timers[0].handler();
  context.thMaybeLoadAds();
  const ids = appended.map(script => script.id);
  assert.equal(classState.enabled, false, `${blockCase.name} must not enable th-ads-enabled`);
  assert.equal(ids.includes('th-google-adsense'), false, `${blockCase.name} must not load AdSense`);
  assert.equal(ids.includes('th-google-fc'), false, `${blockCase.name} must not load Funding Choices`);
}

// Read one Helmet directive without importing server.js or connecting to Mongo.
// Anchoring on the closing bracket's own line keeps sibling arrays out of the match.
const source = fs.readFileSync(path.join(frontend, '../backend/server.js'), 'utf8');
const readDirective = name => {
  const match = source.match(new RegExp(`${name}:\\s*(\\[[\\s\\S]*?\\n\\s*\\])`));
  assert.ok(match, `Could not read ${name} from server.js`);
  return vm.runInNewContext(match[1], { config: { CORS_ORIGIN: [] } });
};

// Reports whether the live policy lets this element reach the network at all.
const permits = (page, tag, url) => page.evaluate((tag, url) => new Promise(resolve => {
  let blocked = false;
  const onViolation = event => {
    if (event.blockedURI && url.indexOf(event.blockedURI) === 0) blocked = true;
  };
  document.addEventListener('securitypolicyviolation', onViolation);
  const settle = () => setTimeout(() => {
    document.removeEventListener('securitypolicyviolation', onViolation);
    resolve(!blocked);
  }, 100);
  const element = document.createElement(tag);
  element.addEventListener('load', settle);
  element.addEventListener('error', settle);
  element.src = url;
  document.body.appendChild(element);
  setTimeout(settle, 2000);
}), tag, url);

(async () => {
  await paintGate;
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.setRequestInterception(true);
    page.on('request', request => request.respond({ status: 204, headers: { 'Access-Control-Allow-Origin': '*' } }));

    // gtag routes collection through analytics.google.com and falls back to
    // www.google.com; allowing only *.google-analytics.com drops every hit.
    const connectSrc = readDirective('connectSrc');
    await page.setContent(`<meta http-equiv="Content-Security-Policy" content="connect-src ${connectSrc.join(' ')}">`);
    for (const origin of ['https://analytics.google.com', 'https://region1.analytics.google.com',
      'https://www.google-analytics.com', 'https://region1.google-analytics.com',
      'https://www.googletagmanager.com', 'https://www.google.com',
      'https://ep1.adtrafficquality.google', 'https://stats.g.doubleclick.net',
      'https://csi.gstatic.com', 'https://accounts.google.com']) {
      assert.equal(await page.evaluate(url => fetch(url + '/g/collect').then(r => r.status).catch(() => 0), origin), 204, `CSP blocked ${origin}`);
    }
    for (const origin of ['https://untrusted.invalid', 'https://analytics.google.com.untrusted.invalid',
      'https://adtrafficquality.google.untrusted.invalid']) {
      assert.equal(await page.evaluate(url => fetch(url).then(r => r.status).catch(() => 0), origin), 0, `CSP unexpectedly allowed ${origin}`);
    }

    // Sodar also needs its script and its hidden frame, not just the config fetch.
    const scriptSrc = readDirective('scriptSrc');
    await page.setContent(`<meta http-equiv="Content-Security-Policy" content="script-src ${scriptSrc.join(' ')}">`);
    for (const url of ['https://ep2.adtrafficquality.google/sodar/sodar2.js',
      'https://cdn0.cuelinks.com/js/cuelinksv2.js',
      'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js',
      'https://www.googletagmanager.com/gtag/js?id=G-815F7YF0FN',
      'https://accounts.google.com/gsi/client',
      'https://fundingchoicesmessages.google.com/i/ca-pub-9840881106215536?ers=2',
      'https://fundingchoicesmessages.google.com/i/pub-9840881106215536?ers=1']) {
      assert.equal(await permits(page, 'script', url), true, `CSP blocked script ${url}`);
    }
    for (const url of ['https://untrusted.invalid/x.js', 'https://adtrafficquality.google.untrusted.invalid/x.js']) {
      assert.equal(await permits(page, 'script', url), false, `CSP unexpectedly allowed script ${url}`);
    }

    const frameSrc = readDirective('frameSrc');
    await page.setContent(`<meta http-equiv="Content-Security-Policy" content="frame-src ${frameSrc.join(' ')}">`);
    for (const url of ['https://ep1.adtrafficquality.google/sodar/sodar2.html',
      'https://www.google.com/', 'https://googleads.g.doubleclick.net/pagead/html/zrt_lookup.html',
      'https://accounts.google.com/gsi/iframe/select',
      'https://fundingchoicesmessages.google.com/f/AGSKWxV']) {
      assert.equal(await permits(page, 'iframe', url), true, `CSP blocked frame ${url}`);
    }
    assert.equal(await permits(page, 'iframe', 'https://untrusted.invalid/x.html'), false,
      'CSP unexpectedly allowed frame https://untrusted.invalid/x.html');
  } finally { await browser.close(); }
  console.log('Analytics checks passed: early async loading, local opt-out, one library, bounded ad fallback, Google collection and Sodar allowed, unrelated hosts blocked.');
})().catch(error => { console.error(error); process.exitCode = 1; });
