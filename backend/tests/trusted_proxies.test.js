// The client IP that rate limits and the login lockout see, for requests
// arriving through Cloudflare and nginx, or straight at the origin.
const express = require('express');
const { PRODUCTION_TRUSTED_PROXIES } = require('../utils/trustedProxies');

function runTrustedProxyTests(assert) {
  console.log('\n\x1b[33m%s\x1b[0m', '--- Trusted Proxy Tests ---');
  const app = express();
  app.set('trust proxy', PRODUCTION_TRUSTED_PROXIES);
  const ipFor = (socketIp, xff) => {
    const req = Object.create(app.request);
    req.app = app;
    req.connection = req.socket = { remoteAddress: socketIp };
    req.headers = xff ? { 'x-forwarded-for': xff } : {};
    return req.ip;
  };
  assert(ipFor('127.0.0.1', '49.36.10.20, 162.158.33.4') === '49.36.10.20', 'Visitor IP is read through Cloudflare and nginx');
  assert(ipFor('127.0.0.1', '1.1.1.1, 49.36.10.20, 162.158.33.4') === '49.36.10.20', 'A forged left-most X-Forwarded-For entry is ignored');
  assert(ipFor('127.0.0.1', '9.9.9.9, 203.0.113.7') === '203.0.113.7', 'A direct-to-origin client cannot pose as someone else');
}

module.exports = { runTrustedProxyTests };
