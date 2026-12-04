const cache = require('../utils/cache');
const http = require('http');
const { runAgentReadinessTests } = require('./agent_readiness.test');
const { runCourseEntitlementTests } = require('./course_entitlement.test');
const { runCoursePurchaseAdminTests } = require('./course_purchase_admin.test');
const { runAdminDepartmentTests } = require('./admin_departments.test');
const { runCoursePresentationTests } = require('./course_presentation.test');
const { runCoursePageIdTests } = require('./course_page_ids.test');
const { runCoursePassageGateTests } = require('./course_passage_gate.test');
const { runAccountSecurityTests } = require('./account_security.test');
const { runTrustedProxyTests } = require('./trusted_proxies.test');
const { runDbBackupTests } = require('./db_backup.test');
const { runCertificateAttemptTests } = require('./certificate_attempts.test');
const { runCourseLevelAttemptTests } = require('./course_level_attempts.test');
const { runTypingScoringSyncTests } = require('./typing_scoring_sync.test');
const { runSecurityParityTests } = require('./security_parity.test');
const { runPassageMetadataTests } = require('./passage_metadata.test');
const { runCoursePassageRevisionTests } = require('./course_passage_revision.test');

// Helper to make async HTTP GET requests
const getJson = (url) => {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    http.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          data: data,
          responseTime: Date.now() - start
        });
      });
    }).on('error', reject);
  });
};

async function runTests() {
  console.log('\x1b[36m%s\x1b[0m', '==================================================');
  console.log('\x1b[36m%s\x1b[0m', '      RUNNING SYSTEM AUDIT & OPTIMIZATION TESTS   ');
  console.log('\x1b[36m%s\x1b[0m', '==================================================');

  let passed = 0;
  let failed = 0;

  for (const run of [require('./public_first_paint.test').runPublicFirstPaintTests, runPassageMetadataTests, runCoursePassageRevisionTests, require('./general_practice.test').runGeneralPracticeTests, require('./certificate_assessment_v2.test').runCertificateAssessmentV2Tests, require('./normal_practice.test').runNormalPracticeTests]) {
    try { await run(); passed++; }
    catch (error) { failed++; console.error(error); }
  }

  function assert(condition, message) {
    if (condition) {
      passed++;
      console.log(`\x1b[32m✔ PASS:\x1b[0m ${message}`);
    } else {
      failed++;
      console.log(`\x1b[31m✘ FAIL:\x1b[0m ${message}`);
    }
  }

  // --- 1. Cache Utility Tests ---
  console.log('\n\x1b[33m%s\x1b[0m', '--- 1. Caching Engine Unit Tests ---');
  try {
    cache.clear();

    // Set & Get
    cache.set('test:key1', { name: 'TypingHub' }, 5);
    const item = cache.get('test:key1');
    assert(item && item.name === 'TypingHub', 'Should set and get cache items');

    // Invalidation
    cache.del('test:key1');
    assert(cache.get('test:key1') === null, 'Should delete cache items');

    // TTL Expiry
    cache.set('test:expired', 'hello', -1); // expired immediately
    assert(cache.get('test:expired') === null, 'Should evict expired items');

    // Pattern Invalidation
    cache.set('blogs:list:1', 'blogs-page-1');
    cache.set('blogs:list:2', 'blogs-page-2');
    cache.set('courses:active', 'courses-active');
    
    cache.invalidatePattern(/^blogs:list:/);
    assert(cache.get('blogs:list:1') === null, 'Should invalidate pattern-matched items');
    assert(cache.get('blogs:list:2') === null, 'Should invalidate multiple items in pattern');
    assert(cache.get('courses:active') !== null, 'Should preserve non-matching entries');

    // Bounded growth: cache keys are partly built from request query strings,
    // so the map must not grow without limit.
    const { MemoryCache } = require('../utils/cache');
    const bounded = new MemoryCache(10);
    for (let i = 0; i < 100; i++) bounded.set(`attacker:${i}`, i, 300);
    assert(bounded.size <= 10, 'Should cap the number of retained cache entries');
    assert(bounded.get('attacker:99') === 99, 'Should retain the most recently written entry');

  } catch (err) {
    failed++;
    console.error('Cache Unit tests failed with error:', err);
  }

  try {
    runAdminDepartmentTests(assert);
  } catch (err) {
    failed++;
    console.error('Admin department tests failed with error:', err);
  }

  try {
    runCourseEntitlementTests(assert);
    runCoursePresentationTests(assert);
    runCoursePageIdTests(assert);
  } catch (err) {
    failed++;
    console.error('Course entitlement tests failed with error:', err);
  }

  try {
    await runCoursePassageGateTests(assert);
    await runAccountSecurityTests(assert);
    runTrustedProxyTests(assert);
    await require('./gone_urls.test').runGoneUrlTests(assert);
    await runDbBackupTests(assert);
    await runCertificateAttemptTests(assert);
    await runCourseLevelAttemptTests(assert);
    runTypingScoringSyncTests(assert);
  } catch (err) {
    failed++;
    console.error('Course passage gate tests failed with error:', err);
  }

  try {
    const { runCourseV2Tests } = require('./course_v2.test');
    await runCourseV2Tests(assert);
  } catch (err) {
    failed++;
    console.error('Course v2 tests failed with error:', err);
  }

  try {
    const { runAiOpenRouterTests } = require('./ai_openrouter.test');
    await runAiOpenRouterTests(assert);
  } catch (err) {
    failed++;
    console.error('Create Test AI / OpenRouter tests failed with error:', err);
  }

  try {
    await runSecurityParityTests(assert);
  } catch (err) {
    failed++;
    console.error('Passage gate and scorer parity tests failed with error:', err);
  }

  try {
    const { runTypingResultTests } = require('./typing_results.test');
    await runTypingResultTests(assert);
  } catch (err) {
    failed++;
    console.error('Saved typing result tests failed with error:', err);
  }

  try {
    const { runPassageBulkRenameTests } = require('./passage_bulk_rename.test');
    await runPassageBulkRenameTests(assert);
  } catch (err) {
    failed++;
    console.error('Passage bulk rename tests failed with error:', err);
  }

  try {
    runCoursePurchaseAdminTests(assert);
  } catch (err) {
    failed++;
    console.error('Course purchase admin tests failed with error:', err);
  }

  try {
    const { runCoursePurchaseFlowTests } = require('./course_purchase_flow.test');
    await runCoursePurchaseFlowTests(assert);
  } catch (err) {
    failed++;
    console.error('Course purchase flow tests failed with error:', err);
  }

  try {
    const { runCourseAffiliateTests } = require('./course_affiliate.test');
    runCourseAffiliateTests(assert);
    const { runAffiliateSettlementTests } = require('./course_affiliate_settlement.test');
    await runAffiliateSettlementTests(assert);
    await require('./course_affiliate_read_audit.test').runAffiliateReadAuditTests(assert);
      const { runAffiliateDeliveryTests } = require('./course_affiliate_delivery.test');
      await runAffiliateDeliveryTests(assert);
  } catch (err) {
    failed++;
    console.error('Course affiliate tests failed with error:', err);
  }

  // --- 1a. Free daily Live Typing Test ---
  console.log('\n\x1b[33m%s\x1b[0m', '--- 1a. Live Typing Test Unit Tests ---');
  try {
    const { runLiveExamTests } = require('./live_exams.test');
    await runLiveExamTests(assert);
  } catch (err) {
    failed++;
    console.error('Live exam tests failed with error:', err);
  }

  try {
    const { runCompetitionTests } = require('./competition.test');
    await runCompetitionTests(assert);
  } catch (err) {
    failed++;
    console.error('Competition tests failed with error:', err);
  }

  try {
    const { runCompetitionRankingTests } = require('./competition_ranking.test');
    await runCompetitionRankingTests(assert);
  } catch (err) {
    failed++;
    console.error('Competition ranking tests failed with error:', err);
  }

  try {
    const { runCompetitionOrderTests } = require('./competition_orders.test');
    await runCompetitionOrderTests(assert);
  } catch (err) {
    failed++;
    console.error('Competition order tests failed with error:', err);
  }

  try {
    const { runBlogAdminTests } = require('./blog_admin.test');
    await runBlogAdminTests(assert);
  } catch (err) {
    failed++;
    console.error('Blog admin tests failed with error:', err);
  }

  try {
    const { runTransactionalEmailTests } = require('./transactional_emails.test');
    await runTransactionalEmailTests(assert);
  } catch (err) {
    failed++;
    console.error('Transactional email tests failed with error:', err);
  }

  try {
    const { runTypeGearStoreTests } = require('./typegear_store.test');
    await runTypeGearStoreTests(assert);
  } catch (err) {
    failed++;
    console.error('TypeGear store tests failed with error:', err);
  }

  // --- 1b. Server-side typing score ---
  // These metrics decide competition prize money, so they must be derived from
  // the typed text on the server rather than trusted from the browser.
  console.log('\n\x1b[33m%s\x1b[0m', '--- 1b. Typing Score Engine Unit Tests ---');
  try {
    const { computeTypingMetrics } = require('../utils/typingScore');

    const passage = 'the quick brown fox jumps over the lazy dog';

    const perfect = computeTypingMetrics({
      typedText: passage,
      passage,
      timeTakenSeconds: 60,
      backspaces: 0
    });
    assert(perfect.accuracy === 100, 'Perfect transcription should score 100% accuracy');
    assert(perfect.mistakes === 0, 'Perfect transcription should record zero mistakes');
    assert(perfect.correctWords === 9 && perfect.totalWords === 9, 'Should count all nine words as correct');
    // 43 chars / 5 = 8.6 words in one minute.
    assert(Math.abs(perfect.grossSpeed - 8.6) < 0.05, 'Gross WPM should be chars/5 per minute');
    assert(perfect.netSpeed === perfect.grossSpeed, 'Net should equal gross when there are no errors');

    const sloppy = computeTypingMetrics({
      typedText: 'the quikc brown fox',
      passage,
      timeTakenSeconds: 60,
      backspaces: 0
    });
    assert(sloppy.mistakes > 0, 'Transposed characters should register as mistakes');
    assert(sloppy.accuracy < 100, 'Accuracy should drop below 100% when characters differ');
    assert(sloppy.netSpeed <= sloppy.grossSpeed, 'Net speed must never exceed gross speed');

    // Division-by-zero guards: an empty attempt must not produce NaN/Infinity.
    const empty = computeTypingMetrics({
      typedText: '',
      passage,
      timeTakenSeconds: 0,
      backspaces: 0
    });
    assert(Number.isFinite(empty.grossSpeed) && empty.grossSpeed === 0, 'Empty attempt should give 0 gross speed, not NaN');
    assert(Number.isFinite(empty.accuracy) && empty.accuracy === 0, 'Empty attempt should give 0 accuracy, not NaN');
    assert(Number.isFinite(empty.netSpeed), 'Empty attempt should never produce Infinity net speed');

    // Typing far past the end of the passage must be penalised, not rewarded.
    const overrun = computeTypingMetrics({
      typedText: passage + ' aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      passage,
      timeTakenSeconds: 60,
      backspaces: 0
    });
    assert(overrun.mistakes >= 1, 'A word typed past the end of the passage should count as a mistake');
    assert(overrun.accuracy < 70, 'Every character typed past the passage should reduce accuracy');

    // One repeated word is one mistake; it must not shift every later word
    // out of line (the old positional comparison marked the rest wrong).
    const repeated = computeTypingMetrics({
      typedText: 'the quick quick brown fox jumps over the lazy dog',
      passage,
      timeTakenSeconds: 60,
      backspaces: 0
    });
    assert(repeated.mistakes === 1, 'A repeated word should cost exactly one mistake');
    assert(repeated.correctWords === 9, 'Words after a repeated word should still be correct');

    // Text that matches nothing must not keep a high accuracy.
    const garbage = computeTypingMetrics({
      typedText: 'xyz abc def ghi jkl mno pqr stu vwx',
      passage,
      timeTakenSeconds: 60,
      backspaces: 0
    });
    assert(garbage.accuracy < 20 && garbage.netSpeed === 0, 'Unrelated text should score near zero');

    // Backspaces are client-reported and must be clamped to something sane.
    const absurdBackspaces = computeTypingMetrics({
      typedText: passage,
      passage,
      timeTakenSeconds: 60,
      backspaces: 10 ** 9
    });
    assert(absurdBackspaces.backspaces <= passage.length * 2, 'Client-reported backspaces should be clamped');

    const negativeBackspaces = computeTypingMetrics({
      typedText: passage,
      passage,
      timeTakenSeconds: 60,
      backspaces: -500
    });
    assert(negativeBackspaces.backspaces === 0, 'Negative backspace counts should floor at zero');
  } catch (err) {
    failed++;
    console.error('Typing score tests failed with error:', err);
  }

  // --- 1c. Error redaction ---
  console.log('\n\x1b[33m%s\x1b[0m', '--- 1c. Error Handling Unit Tests ---');
  try {
    const { __redactObjectDeep, errorHandler } = require('../middleware/errorHandlers');

    const redacted = __redactObjectDeep({
      email: 'a@b.com',
      password: 'hunter2',
      nested: { refreshToken: 'abc', otp: '123456', safe: 'keep-me' }
    });
    assert(redacted.password === '[REDACTED]', 'Should redact passwords before logging');
    assert(redacted.nested.refreshToken === '[REDACTED]', 'Should redact nested refresh tokens');
    assert(redacted.nested.otp === '[REDACTED]', 'Should redact nested OTPs');
    assert(redacted.nested.safe === 'keep-me', 'Should leave non-sensitive values intact');
    assert(redacted.email === 'a@b.com', 'Should not over-redact ordinary fields');

    // A duplicate-key error without keyPattern used to throw inside the error
    // handler itself, leaving the request hanging with no response.
    const makeRes = () => {
      const res = { statusCode: 0, body: null, headersSent: false };
      res.status = (code) => { res.statusCode = code; return res; };
      res.json = (payload) => { res.body = payload; return res; };
      return res;
    };
    const req = { path: '/api/test', method: 'POST', body: {}, query: {}, params: {}, ip: '127.0.0.1' };

    const dupRes = makeRes();
    errorHandler({ code: 11000 }, req, dupRes, () => {});
    assert(dupRes.statusCode === 409, 'Duplicate key without keyPattern should return 409, not crash');
    assert(typeof dupRes.body.message === 'string', 'Duplicate key should still produce a message');

    const dupRes2 = makeRes();
    errorHandler({ code: 11000, keyPattern: { email: 1 } }, req, dupRes2, () => {});
    assert(dupRes2.body.field === 'email', 'Duplicate key should name the offending field when known');

    // Oversized bodies and malformed JSON should be 4xx, not 500.
    const bigRes = makeRes();
    errorHandler({ type: 'entity.too.large' }, req, bigRes, () => {});
    assert(bigRes.statusCode === 413, 'Oversized request bodies should return 413');

    const badJsonRes = makeRes();
    errorHandler({ type: 'entity.parse.failed' }, req, badJsonRes, () => {});
    assert(badJsonRes.statusCode === 400, 'Malformed JSON should return 400');

    // statusCode (not just status) must be honoured.
    const scRes = makeRes();
    errorHandler({ statusCode: 403, message: 'nope' }, req, scRes, () => {});
    assert(scRes.statusCode === 403, 'Errors carrying statusCode should keep their status');

    // Once headers are sent there is nothing safe to write.
    let handedOff = false;
    const sentRes = makeRes();
    sentRes.headersSent = true;
    errorHandler(new Error('late'), req, sentRes, () => { handedOff = true; });
    assert(handedOff && sentRes.statusCode === 0, 'Should delegate instead of double-sending a response');
  } catch (err) {
    failed++;
    console.error('Error handling tests failed with error:', err);
  }

  // --- 2. Live API Integration & Cache Latency Tests ---
  console.log('\n\x1b[33m%s\x1b[0m', '--- 2. Live API & Latency Tests ---');
  
  const baseUrl = 'http://localhost:9501';
  
  try {
    // Check if backend server is responsive
    const checkRes = await getJson(`${baseUrl}/api/courses`).catch(() => null);
    if (!checkRes) {
      console.log('\x1b[31m%s\x1b[0m', `Warning: Local server on ${baseUrl} is offline. Skipping API integration tests.`);
      console.log('\x1b[33m%s\x1b[0m', 'Please start the server (npm run dev or node server.js) to run live tests.');
    } else {
      // Test courses endpoint
      assert(checkRes.statusCode === 200, 'GET /api/courses should respond with 200 OK');
      
      // Test blogs endpoint caching & latency
      console.log('Testing GET /api/blogs latency...');
      const req1 = await getJson(`${baseUrl}/api/blogs`);
      assert(req1.statusCode === 200, 'GET /api/blogs should respond with 200 OK');
      
      // Second call (cache hit)
      const req2 = await getJson(`${baseUrl}/api/blogs`);
      assert(req2.statusCode === 200, 'GET /api/blogs (cache hit) should respond with 200 OK');
      assert(req2.responseTime < 30, `Cache hit latency should be extremely fast (<30ms), got: ${req2.responseTime}ms`);
      console.log(`- Request 1 (DB Query): ${req1.responseTime}ms`);
      console.log(`- Request 2 (Cache Hit): ${req2.responseTime}ms`);

      // Test sitemap endpoint
      console.log('Testing GET /api/blogs/sitemap.xml...');
      const sitemap = await getJson(`${baseUrl}/api/blogs/sitemap.xml`);
      assert(sitemap.statusCode === 200, 'GET /api/blogs/sitemap.xml should respond with 200 OK');
      assert(sitemap.headers['content-type'].includes('xml'), 'Sitemap content-type should be XML');
    }
  } catch (err) {
    failed++;
    console.error('API integration tests failed with error:', err);
  }

  // --- Agent Readiness Suite ---
  try {
    await runAgentReadinessTests();
  } catch (err) {
    failed++;
    console.error('Agent readiness tests failed with error:', err);
  }

  // --- Summary ---
  console.log('\n\x1b[36m%s\x1b[0m', '==================================================');
  console.log('                 TEST SUMMARY                     ');
  console.log('\x1b[36m%s\x1b[0m', '==================================================');
  console.log(`Total Passed: \x1b[32m${passed}\x1b[0m`);
  if (failed > 0) {
    console.log(`Total Failed: \x1b[31m${failed}\x1b[0m`);
    process.exit(1);
  } else {
    console.log(`Total Failed: \x1b[32m0\x1b[0m`);
    console.log('\x1b[32;1m✔ ALL TESTS PASSED SUCCESSFULLY!\x1b[0m');
    process.exit(0);
  }
}

runTests();
