const assert = require('node:assert/strict');
const { withRouteAssets } = require('./route-assets');
const shell = '<head><script defer src="/static/js/main.abc.js"></script><link rel="stylesheet" href="/static/css/main.abc.css"></head><body>Page</body>';
const assets = {
  styles: ['/static/css/main.abc.css', '/static/css/123.abc.chunk.css', '/static/css/123.abc.chunk.css', 'https://other.test/external.css', '/static/css/../../private.css'],
  scripts: ['/static/js/main.abc.js', '/static/js/123.abc.chunk.js', '/static/js/123.abc.chunk.js', '/static/js/bad".js']
};
const html = withRouteAssets(shell, assets);
assert.ok(html.includes('rel="stylesheet" href="/static/css/123.abc.chunk.css"'));
assert.ok(html.includes('rel="preload" as="script" href="/static/js/123.abc.chunk.js"'));
assert.equal((html.match(/data-route-asset/g) || []).length, 2);
assert.ok(html.includes('<link rel="stylesheet" href="/static/css/main.abc.css">'));
assert.ok(!html.includes('other.test') && !html.includes('private') && !html.includes('bad"'));
assert.equal(withRouteAssets(html, assets), html, 'Route hints must be idempotent');
console.log('Route stylesheet and script discovery checks passed.');
