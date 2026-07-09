/* eslint-disable no-console */
const config = require('../config');

const BASE_URL = `http://localhost:${config.PORT || 9501}`;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const getStatus = async (url, options = {}) => {
  const response = await fetch(url, options);
  return response;
};

async function checkCsp() {
  const res = await getStatus(`${BASE_URL}/api/health`);
  assert(res.ok, `CSP check failed: /api/health returned ${res.status}`);

  const csp = res.headers.get('content-security-policy') || '';
  assert(csp.length > 0, 'CSP header missing');
  assert(!csp.includes("'unsafe-inline'"), "CSP still contains 'unsafe-inline'");
  assert(csp.includes("'nonce-"), 'CSP nonce missing in directives');
  console.log('PASS CSP: nonce present, unsafe-inline absent');
}

async function checkOauthDisabled() {
  const res = await getStatus(`${BASE_URL}/api/admin/auth/google`);
  assert(res.status === 404, `OAuth route expected 404, got ${res.status}`);
  console.log('PASS OAuth gating: /api/admin/auth/google is disabled (404)');
}

async function checkCsrfRefresh() {
  const noCsrfRes = await getStatus(`${BASE_URL}/api/auth/refresh-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert(noCsrfRes.status === 403, `Refresh without CSRF should be 403, got ${noCsrfRes.status}`);

  const withCsrfRes = await getStatus(`${BASE_URL}/api/auth/refresh-token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': 'abc123',
      Cookie: 'refreshToken=dummy; csrfToken=abc123',
    },
    body: JSON.stringify({}),
  });
  assert(withCsrfRes.status === 401, `Refresh with CSRF should reach auth layer (401), got ${withCsrfRes.status}`);
  console.log('PASS CSRF: refresh blocked without token and allowed to auth layer with token');
}

async function checkBruteforce() {
  const email = `verify-${Date.now()}@example.com`;
  let saw401 = false;
  let saw429 = false;

  for (let i = 0; i < 12; i += 1) {
    const res = await getStatus(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'wrong' }),
    });

    if (res.status === 401) saw401 = true;
    if (res.status === 429) {
      saw429 = true;
      break;
    }
    await wait(30);
  }

  assert(saw401, 'Brute-force check did not observe initial auth failures (401)');
  assert(saw429, 'Brute-force check did not observe lockout (429)');
  console.log('PASS Brute-force: 401 followed by 429 lockout observed');
}

async function main() {
  try {
    await checkCsp();
    await checkOauthDisabled();
    await checkCsrfRefresh();
    await checkBruteforce();
    console.log('\nSecurity verification passed.');
    process.exit(0);
  } catch (error) {
    console.error('\nSecurity verification failed:', error.message);
    process.exit(1);
  }
}

main();

