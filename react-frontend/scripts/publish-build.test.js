const assert = require('assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { publishBuild } = require('./publish-build');
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'typinghub-publish-'));
const staging = path.join(root, 'next');
const live = path.join(root, 'live');
function write(directory, file, content) {
  const target = path.join(directory, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
}
const oldHome = '<html>old working homepage</html>';
const newHome = '<div data-prerendered="home">new homepage</div>';
const realRename = fs.renameSync;
try {
  write(live, 'index.html', oldHome);
  write(live, 'static/js/old.js', 'old lazy route');
  write(staging, 'index.html', newHome);
  assert.throws(() => publishBuild(staging, live), /Incomplete build/);
  assert.equal(fs.readFileSync(path.join(live, 'index.html'), 'utf8'), oldHome);

  write(staging, 'spa-shell.html', '<div id="root"></div>');
  write(staging, 'sitemap.xml', '<urlset/>');
  write(staging, 'asset-manifest.json', JSON.stringify({
    files: {'main.js':'/static/js/new.js','main.css':'/static/css/new.css'},
    entrypoints:['static/js/new.js','static/css/new.css']
  }));
  assert.throws(() => publishBuild(staging, live), /Missing or invalid build asset/);
  assert.equal(fs.readFileSync(path.join(live, 'index.html'), 'utf8'), oldHome);
  write(staging, 'static/js/new.js', 'new app');
  write(staging, 'static/css/new.css', 'new styles');
  write(staging, 'fonts/font.woff2', 'new font');
  write(staging, 'contact-us/index.html', '<html>contact</html>');

  // A publication interrupted before the homepage swap must still serve old
  // HTML and its old chunks. New HTML must never precede its assets.
  fs.renameSync = (from, to) => {
    if (to.endsWith('.html')) {
      assert.equal(fs.readFileSync(path.join(live, 'static/css/new.css'), 'utf8'), 'new styles');
      assert.equal(fs.readFileSync(path.join(live, 'fonts/font.woff2'), 'utf8'), 'new font');
      assert.equal(fs.readFileSync(path.join(live, 'index.html'), 'utf8'), oldHome);
    }
    if (to === path.join(live, 'index.html')) throw new Error('simulated interruption');
    return realRename(from, to);
  };
  assert.throws(() => publishBuild(staging, live), /simulated interruption/);
  assert.equal(fs.readFileSync(path.join(live, 'index.html'), 'utf8'), oldHome);
  assert.equal(fs.readFileSync(path.join(live, 'static/js/old.js'), 'utf8'), 'old lazy route');
  fs.renameSync = realRename;
  publishBuild(staging, live);
  assert.equal(fs.readFileSync(path.join(live, 'index.html'), 'utf8'), newHome);
  assert.equal(fs.readFileSync(path.join(live, 'static/js/old.js'), 'utf8'), 'old lazy route');
  assert.equal(fs.readFileSync(path.join(live, 'contact-us/index.html'), 'utf8'), '<html>contact</html>');
  assert.throws(() => publishBuild(live, live), /separate directories/);
  assert.throws(() => publishBuild(live, path.join(live, 'nested')), /separate directories/);
  console.log('Build publication checks passed: incomplete/interrupted builds preserve live HTML, assets precede HTML, and old chunks remain available.');
} finally {
  fs.renameSync = realRename;
  // Only remove the exact temporary directory allocated by this test.
  const resolved = path.resolve(root);
  if (path.dirname(resolved) === path.resolve(os.tmpdir()) && path.basename(resolved).startsWith('typinghub-publish-')) {
    fs.rmSync(resolved, { recursive: true, force: true });
  }
}
