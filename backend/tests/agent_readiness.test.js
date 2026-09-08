/**
 * Agent Readiness Verification Tests for TypingHub.in
 *
 * Validates:
 * 1. Agent-friendly 404s (nonexistent paths return HTTP 404, not soft-200)
 * 2. Acceptmarkdown content negotiation (Accept: text/markdown returns text/markdown with Vary: Accept, Accept-Encoding)
 * 3. llms.txt & llms-full.txt machine-readable files and when-to-use guidance
 * 4. robots.txt explicit AI crawler permissions (ChatGPT-User, ClaudeBot, GPTBot, PerplexityBot, etc.)
 * 5. index.html metadata completeness (canonical URL, lang, og:image, og:type)
 * 6. Organization schema completeness (PostalAddress and contactPoint)
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const {
  isKnownRoute,
  get404Markdown,
  getMarkdownForPath,
  agentReadinessMiddleware
} = require('../middleware/agentHandler');

async function runAgentReadinessTests() {
  console.log('\x1b[36m%s\x1b[0m', '==================================================');
  console.log('\x1b[36m%s\x1b[0m', '       RUNNING AGENT READINESS TEST SUITE         ');
  console.log('\x1b[36m%s\x1b[0m', '==================================================');

  let passed = 0;
  let failed = 0;

  function testAssert(condition, message) {
    if (condition) {
      passed++;
      console.log(`\x1b[32m✔ PASS:\x1b[0m ${message}`);
    } else {
      failed++;
      console.log(`\x1b[31m✘ FAIL:\x1b[0m ${message}`);
    }
  }

  // --- 1. Route Recognition Tests ---
  console.log('\n\x1b[33m%s\x1b[0m', '--- 1. Route Recognition Tests ---');
  testAssert(await isKnownRoute('/') === true, 'Root path "/" must be recognized as valid');
  testAssert(await isKnownRoute('/typing-test') === true, '"/typing-test" must be recognized as valid');
  testAssert(await isKnownRoute('/ssc-cgl-test') === true, '"/ssc-cgl-test" must be recognized as valid');
  testAssert(await isKnownRoute('/courses/complete-typing-course') === true, 'Course paths must be recognized as valid');
  testAssert(await isKnownRoute('/courses') === true, '"/courses" catalog must be recognized as valid');
  testAssert(await isKnownRoute('/llms.txt') === true, '"/llms.txt" must be recognized as valid');
  testAssert(await isKnownRoute('/robots.txt') === true, '"/robots.txt" must be recognized as valid');
  testAssert(await isKnownRoute('/sitemap.xml') === true, '"/sitemap.xml" must be recognized as valid');

  testAssert(await isKnownRoute('/some-path-that-does-not-exist') === false, 'Unknown path must NOT be recognized as valid');
  testAssert(await isKnownRoute('/random-probe-404-endpoint') === false, 'Random probing path must be recognized as invalid');
  testAssert(await isKnownRoute('/admin.html') === false, 'Direct legacy admin.html must not be treated as a valid SPA route');

  // --- 2. 404 Markdown Generation Tests ---
  console.log('\n\x1b[33m%s\x1b[0m', '--- 2. 404 Markdown Body Tests ---');
  const md404 = get404Markdown('/some-nonexistent-path');
  testAssert(md404.includes('# 404 Not Found'), '404 markdown must have "# 404 Not Found" heading');
  testAssert(md404.includes('/llms.txt'), '404 markdown must direct agents to /llms.txt');
  testAssert(md404.includes('/sitemap.xml'), '404 markdown must direct agents to /sitemap.xml');
  testAssert(md404.includes('https://typinghub.in/'), '404 markdown must provide canonical homepage link');

  // --- 3. Content Negotiation Tests ---
  console.log('\n\x1b[33m%s\x1b[0m', '--- 3. Content Negotiation Tests ---');
  const homeMd = await getMarkdownForPath('/');
  testAssert(homeMd.includes('# Official TypingHub'), 'Home markdown must contain Official TypingHub heading');
  testAssert(homeMd.includes('SSC CGL'), 'Home markdown must mention SSC CGL exam');
  testAssert(homeMd.includes('llms.txt'), 'Home markdown must link to llms.txt');

  const courseMd = await getMarkdownForPath('/courses');
  testAssert(courseMd.includes('Complete Typing Course'), 'Course markdown must summarize courses');

  // Test middleware execution for unknown route
  let statusSet = 0;
  let headersSet = {};
  let bodySent = '';

  const mockRes = {
    setHeader: (key, val) => { headersSet[key] = val; },
    status: (code) => { statusSet = code; return mockRes; },
    send: (body) => { bodySent = body; return mockRes; },
    sendFile: (file) => { bodySent = file; return mockRes; }
  };

  await agentReadinessMiddleware(
    { path: '/some-path-that-does-not-exist', originalUrl: '/some-path-that-does-not-exist', headers: {} },
    mockRes,
    () => {}
  );
  testAssert(statusSet === 404, 'Unknown path must produce HTTP 404 status code');
  testAssert(headersSet['Vary'] === 'Accept, Accept-Encoding', '404 response must include Vary: Accept, Accept-Encoding header');

  // Test middleware execution for Accept: text/markdown on known route
  let mdStatus = 0;
  let mdHeaders = {};
  let mdBody = '';

  const mockMdRes = {
    setHeader: (key, val) => { mdHeaders[key] = val; },
    status: (code) => { mdStatus = code; return mockMdRes; },
    send: (body) => { mdBody = body; return mockMdRes; },
    sendFile: (file) => { mdBody = file; return mockMdRes; }
  };

  await agentReadinessMiddleware(
    { path: '/', originalUrl: '/', headers: { accept: 'text/markdown' } },
    mockMdRes,
    () => {}
  );
  testAssert(mdStatus === 200, 'Accept: text/markdown must produce HTTP 200 status code');
  testAssert(mdHeaders['Content-Type'] === 'text/markdown; charset=utf-8', 'Content-Type must be text/markdown; charset=utf-8');
  testAssert(mdHeaders['Vary'] === 'Accept, Accept-Encoding', 'Vary must be Accept, Accept-Encoding');
  testAssert(mdBody.includes('# Official TypingHub'), 'Body must return Markdown representation of Home');

  // Test middleware execution for ?mode=agent
  let agentModeStatus = 0;
  let agentModeHeaders = {};
  let agentModeJson = null;

  const mockAgentRes = {
    setHeader: (key, val) => { agentModeHeaders[key] = val; },
    status: (code) => { agentModeStatus = code; return mockAgentRes; },
    json: (data) => { agentModeJson = data; return mockAgentRes; }
  };

  await agentReadinessMiddleware(
    { path: '/', originalUrl: '/?mode=agent', query: { mode: 'agent' }, headers: {} },
    mockAgentRes,
    () => {}
  );
  testAssert(agentModeStatus === 200, '?mode=agent must return HTTP 200');
  testAssert(agentModeHeaders['Content-Type'].includes('json'), '?mode=agent must return JSON content-type');
  testAssert(agentModeJson && agentModeJson.api && Boolean(agentModeJson.api.openapi_json), '?mode=agent must provide openapi_json URL');
  testAssert(agentModeJson && agentModeJson.llms && Boolean(agentModeJson.llms.guide), '?mode=agent must provide llms guide URL');

  // --- 4. File Existence & Content Tests ---
  console.log('\n\x1b[33m%s\x1b[0m', '--- 4. Machine-Readable Files Verification ---');
  const publicDir = path.resolve(__dirname, '../../react-frontend/public');
  const llmsTxtPath = path.join(publicDir, 'llms.txt');
  const llmsFullTxtPath = path.join(publicDir, 'llms-full.txt');
  const robotsTxtPath = path.join(publicDir, 'robots.txt');
  const indexPath = path.join(publicDir, 'index.html');

  testAssert(fs.existsSync(llmsTxtPath), 'react-frontend/public/llms.txt must exist');
  if (fs.existsSync(llmsTxtPath)) {
    const content = fs.readFileSync(llmsTxtPath, 'utf8');
    testAssert(content.includes('## When to Use TypingHub.in'), 'llms.txt must include "## When to Use TypingHub.in" section');
    testAssert(content.includes('## When NOT to Use TypingHub.in'), 'llms.txt must include "## When NOT to Use TypingHub.in" section');
    testAssert(content.includes('SSC CGL'), 'llms.txt must specify government exam targets');
  }

  testAssert(fs.existsSync(llmsFullTxtPath), 'react-frontend/public/llms-full.txt must exist');

  testAssert(fs.existsSync(robotsTxtPath), 'react-frontend/public/robots.txt must exist');
  if (fs.existsSync(robotsTxtPath)) {
    const robots = fs.readFileSync(robotsTxtPath, 'utf8');
    testAssert(robots.includes('User-agent: ChatGPT-User'), 'robots.txt must explicitly allow ChatGPT-User');
    testAssert(robots.includes('User-agent: ClaudeBot'), 'robots.txt must explicitly allow ClaudeBot');
    testAssert(robots.includes('User-agent: GPTBot'), 'robots.txt must explicitly allow GPTBot');
    testAssert(robots.includes('User-agent: PerplexityBot'), 'robots.txt must explicitly allow PerplexityBot');
    testAssert(robots.includes('User-agent: Google-Extended'), 'robots.txt must explicitly allow Google-Extended');
    testAssert(robots.includes('Allow: /llms.txt'), 'robots.txt must allow /llms.txt');
  }

  // OpenAPI & API Catalog Verification
  const openapiJsonPath = path.join(publicDir, 'openapi.json');
  const openapiYamlPath = path.join(publicDir, 'openapi.yaml');
  const apiCatalogPath = path.join(publicDir, '.well-known/api-catalog');
  const pricingMdPath = path.join(publicDir, 'pricing.md');

  testAssert(fs.existsSync(openapiJsonPath), 'openapi.json must exist in public directory');
  if (fs.existsSync(openapiJsonPath)) {
    try {
      const openapi = JSON.parse(fs.readFileSync(openapiJsonPath, 'utf8'));
      testAssert(openapi.openapi.startsWith('3.'), 'openapi.json must be OpenAPI 3.x');
      testAssert(Boolean(openapi.paths['/api/courses']), 'openapi.json must define /api/courses path');
      testAssert(Boolean(openapi.paths['/api/health']), 'openapi.json must define /api/health path');
      testAssert(Boolean(openapi.paths['/api/courses'].get.operationId), 'openapi.json operations must contain operationId');
    } catch (e) {
      testAssert(false, 'openapi.json must be valid JSON');
    }
  }

  testAssert(fs.existsSync(openapiYamlPath), 'openapi.yaml must exist in public directory');
  testAssert(fs.existsSync(apiCatalogPath), '.well-known/api-catalog must exist');
  if (fs.existsSync(apiCatalogPath)) {
    try {
      const catalog = JSON.parse(fs.readFileSync(apiCatalogPath, 'utf8'));
      testAssert(Array.isArray(catalog.linkset), 'api-catalog must contain linkset array');
      testAssert(catalog.linkset[0]['service-desc'], 'api-catalog linkset must contain service-desc');
    } catch (e) {
      testAssert(false, 'api-catalog must be valid JSON');
    }
  }

  testAssert(fs.existsSync(pricingMdPath), 'pricing.md must exist in public directory');
  if (fs.existsSync(pricingMdPath)) {
    const pricing = fs.readFileSync(pricingMdPath, 'utf8');
    testAssert(pricing.split('\n').length >= 80, 'pricing.md must be comprehensive (>= 80 lines)');
    testAssert(pricing.includes('SSC CGL'), 'pricing.md must describe SSC CGL plan');
    testAssert(pricing.includes('Complete Typing Course'), 'pricing.md must describe Complete Typing Course');
  }

  // --- 5. Homepage HTML Metadata & Organization Schema ---
  console.log('\n\x1b[33m%s\x1b[0m', '--- 5. Homepage HTML Signals & Schema Verification ---');
  testAssert(fs.existsSync(indexPath), 'react-frontend/public/index.html must exist');
  if (fs.existsSync(indexPath)) {
    const html = fs.readFileSync(indexPath, 'utf8');
    testAssert(/<link\b(?=[^>]*\brel="canonical")(?=[^>]*\bhref="https:\/\/typinghub\.in\/")[^>]*>/i.test(html), 'index.html must contain a static homepage canonical (independent of attribute order)');
    testAssert(/<html[^>]*\blang="en"/i.test(html), 'index.html must contain <html lang="en">');
    testAssert(/<meta[^>]*\bproperty="og:image"/i.test(html), 'index.html must contain <meta property="og:image">');
    testAssert(/<meta[^>]*\bproperty="og:type"/i.test(html), 'index.html must contain <meta property="og:type">');
    testAssert(html.includes('"@type": "PostalAddress"'), 'index.html Organization schema must contain PostalAddress');
    testAssert(html.includes('"addressCountry": "IN"'), 'index.html Organization schema must specify country');
    testAssert(html.includes('"contactType": "customer service"'), 'index.html Organization schema must contain contactPoint');
    testAssert(html.includes('"support@typinghub.in"'), 'index.html Organization schema must contain support email');
  }

  console.log('\n\x1b[36m%s\x1b[0m', '==================================================');
  console.log(`RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('\x1b[36m%s\x1b[0m', '==================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

if (require.main === module) {
  runAgentReadinessTests().catch((err) => {
    console.error('Test execution failed:', err);
    process.exit(1);
  });
}

module.exports = { runAgentReadinessTests };
