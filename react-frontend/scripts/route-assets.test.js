const assert = require('node:assert/strict');
const { withRouteAssets, deferSnapshotMain, compactPassageMarkup } = require('./route-assets');
const shell = '<head><script defer src="/static/js/main.abc.js"></script><link rel="stylesheet" href="/static/css/main.abc.css"></head><body>Page</body>';
const assets = {
  styles: ['/static/css/main.abc.css', '/static/css/123.abc.chunk.css', '/static/css/123.abc.chunk.css', 'https://other.test/external.css', '/static/css/../../private.css'],
  scripts: ['/static/js/main.abc.js', '/static/js/123.abc.chunk.js', '/static/js/123.abc.chunk.js', '/static/js/bad".js'],
  fetches: ['/api/passages/test/SSC%20CHSL', '/api/passages/test/SSC%20CHSL', '/api/passages/1234', '/api/passages/test/x"y', 'https://other.test/api/passages/test/A']
};
const html = withRouteAssets(shell, assets);
assert.ok(html.includes('rel="stylesheet" href="/static/css/123.abc.chunk.css"'));
assert.ok(html.includes('rel="preload" as="script" href="/static/js/123.abc.chunk.js"'));
assert.ok(html.includes('<link rel="preload" as="fetch" href="/api/passages/test/SSC%20CHSL" crossorigin="anonymous" data-route-asset>'));
assert.equal((html.match(/data-route-asset/g) || []).length, 3);
assert.ok(html.includes('<link rel="stylesheet" href="/static/css/main.abc.css">'));
assert.ok(!html.includes('other.test') && !html.includes('private') && !html.includes('bad"') && !html.includes('x"y') && !html.includes('/api/passages/1234'));
assert.equal(withRouteAssets(html, assets), html, 'Route hints must be idempotent');
const deferred = deferSnapshotMain(html);
assert.ok(!deferred.includes('<script defer src="/static/js/main.abc.js">'));
assert.ok(deferred.includes('window.thAfterPaint(g)') && deferred.includes('setTimeout(g,1500)'));
assert.ok(deferred.includes('<link rel="stylesheet" href="/static/css/main.abc.css">'), 'Snapshot CSS must remain render blocking and available without JS');
assert.equal(deferSnapshotMain(deferred), deferred, 'Only one runtime loader');
assert.equal(deferSnapshotMain('<head></head><body>Missing bundle</body>'), '<head></head><body>Missing bundle</body>');
const marked = '<p class="sample-text is-hindi" lang="hi"><span class="word"><span class="passage-char">हिं</span><span class="passage-char">दी</span></span> &amp; English &lt;span&gt;</p><p class="guide"><span>Keep this</span></p>';
const compact = '<p class="sample-text is-hindi" lang="hi"><span class="word">हिंदी</span> &amp; English &lt;span&gt;</p><p class="guide"><span>Keep this</span></p>';
assert.equal(compactPassageMarkup(marked), compact, 'Keep Unicode, encoded text, spaces, paragraph styles and unrelated markup');
assert.equal(compactPassageMarkup(compact), compact);
console.log('Route stylesheet, script and passage discovery checks passed.');
