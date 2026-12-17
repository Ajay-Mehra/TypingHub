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
const wrap = word => `<span class="word">${word}</span>`;
const opening = Array.from({ length: 320 }, (_, index) => wrap(String(index + 1))).join(' ');
const protectedTokens = ['court-room', '02/03', '&amp;', '&lt;tag&gt;', 'हिंदी', '$1'].map(wrap).join(' ');
const passage = tail => `<p class="sample-text">${opening} ${tail} ${protectedTokens}</p>`;
const original = passage([wrap('English,'), wrap('35'), wrap('WPM.')].join(' '));
const simplified = passage('English, 35 WPM.');
assert.equal(compactPassageMarkup(original), simplified, 'Only compact simple words beyond the opening lines');
assert.equal(compactPassageMarkup(simplified), simplified, 'Repeated builds must preserve the same opening');
assert.equal(compactPassageMarkup(original.replace('sample-text', 'sample-text is-hindi')),
  original.replace('sample-text', 'sample-text is-hindi'), 'Keep the Hindi layout even with English words');
assert.equal(compactPassageMarkup(original.replace('sample-text', 'guide')),
  original.replace('sample-text', 'guide'), 'Never rewrite the surrounding guide content');
console.log('Route stylesheet, script and passage discovery checks passed.');

const { withVisiblePassageFallback } = require('./route-assets');
const emptyLists = [{category:'RSMSSB LDC',passages:[]},{category:'Hindi Typing Test',passages:[]}];
const fallback = withVisiblePassageFallback('rsmssb-ldc-test',emptyLists,'  The existing visible practice text.  ');
assert.equal(fallback[0].passages[0].content,'The existing visible practice text.');
assert.equal(emptyLists[0].passages.length,0,'never mutate the fetched catalogue');
assert.equal(fallback[1].passages.length,0,'do not put English fallback into the Hindi category');
const realLists=[{category:'RSMSSB LDC',passages:[{content:'Real public matter.'}]}];
assert.deepEqual(withVisiblePassageFallback('rsmssb-ldc-test',realLists,'Fallback'),realLists);
assert.deepEqual(withVisiblePassageFallback('rsmssb-ldc-test',emptyLists,'Fallback',['RSMSSB LDC']),emptyLists,'do not override explicit access denial');
assert.deepEqual(withVisiblePassageFallback('courses/delhi-high-court',emptyLists,'Private'),[]);
assert.deepEqual(withVisiblePassageFallback('custom-typing-test',emptyLists,'Personal'),[]);
const paid=[{category:'Delhi High Court Course',passages:[]}];
assert.deepEqual(withVisiblePassageFallback('unexpected-route',paid,'Private'),paid,'never bootstrap a course alias');
console.log('Passage bootstrap checks passed: visible public fallback, real catalogue, denial and private-input boundaries.');

const { minimalPracticeRows } = require('./route-assets');
const bank = [
  { title: '10. Later English', content: 'Later reference.', language: 'english', practiceRoute: 'english-typing-test', contentHash: 'later' },
  { title: '2. First English', content: 'Starting reference.', language: 'english', practiceRoute: 'english-typing-test', contentHash: 'first' },
  { title: '1. Hindi', content: 'हिन्दी अभ्यास।', language: 'hindi', practiceRoute: 'hindi-typing-paragraph', contentHash: 'hindi' }
];
assert.deepEqual(minimalPracticeRows(bank, ['english', 'hindi']).map(row => row.contentHash), ['first', 'hindi']);
assert.deepEqual(minimalPracticeRows(bank, ['english'], bank[0].content), [bank[0]], 'Preserve the currently visible reference, including its route/hash metadata');
assert.deepEqual(minimalPracticeRows(bank, ['hindi']), [bank[2]], 'A Hindi bootstrap does not borrow an English reference');
assert.deepEqual(minimalPracticeRows([], ['english', 'hindi']), []);
assert.equal(bank.length, 3, 'The full bank is preserved for async loading and the visible library');
console.log('Minimal normal-practice bootstrap checks passed: one own reference per language, visible selection and full-bank preservation.');
