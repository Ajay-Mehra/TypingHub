const cache = require('../utils/cache');
const http = require('http');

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

  } catch (err) {
    failed++;
    console.error('Cache Unit tests failed with error:', err);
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
