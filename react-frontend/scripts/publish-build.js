// Publish a verified CRA/prerender staging build without removing the live
// directory. Assets arrive first; each HTML file is replaced atomically.
// Retain old hashed chunks so already-open tabs can still load their routes.
const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');

function listFiles(directory, prefix = '') {
  return fs.readdirSync(path.join(directory, prefix), { withFileTypes: true }).flatMap(entry => {
    const relative = path.join(prefix, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Unexpected build symlink: ${relative}`);
    return entry.isDirectory() ? listFiles(directory, relative) : [relative];
  });
}

function publishBuild(staging, destination) {
  staging = path.resolve(staging);
  destination = path.resolve(destination);
  if (staging === destination || staging.startsWith(destination + path.sep)
      || destination.startsWith(staging + path.sep)) {
    throw new Error('Staging and live build must be separate directories.');
  }
  // Validate before touching any live file. A failed/incomplete build must
  // leave the previous release available, including its HTML and assets.
  const files = listFiles(staging).map(file => file.split(path.sep).join('/'));
  for (const required of ['index.html', 'spa-shell.html', 'sitemap.xml', 'asset-manifest.json']) {
    if (!files.includes(required)) throw new Error(`Incomplete build: missing ${required}`);
  }
  const home = fs.readFileSync(path.join(staging, 'index.html'), 'utf8');
  if (!home.includes('data-prerendered="home"')) throw new Error('Homepage was not prerendered.');
  const manifest = JSON.parse(fs.readFileSync(path.join(staging, 'asset-manifest.json'), 'utf8'));
  if (!Array.isArray(manifest.entrypoints) || !manifest.entrypoints.length) throw new Error('Missing build entrypoints.');
  for (const asset of Object.values(manifest.files || {})) {
    if (typeof asset !== 'string') throw new Error('Invalid build asset.');
    const resolved = path.resolve(staging, asset.replace(/^\//, ''));
    if (!resolved.startsWith(staging + path.sep) || !fs.existsSync(resolved)) {
      throw new Error(`Missing or invalid build asset: ${asset}`);
    }
  }
  for (const asset of manifest.entrypoints) {
    if (!files.includes(asset)) throw new Error(`Missing entrypoint: ${asset}`);
  }
  const html = files.filter(file => file.endsWith('.html')).sort((a,b) => {
    if (a === 'index.html') return 1;
    if (b === 'index.html') return -1;
    return a.localeCompare(b);
  });
  const ordered = [...files.filter(file => !file.endsWith('.html')), ...html];
  for (const relative of ordered) {
    const target = path.join(destination, relative);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    const temporary = `${target}.publish-${randomUUID()}`;
    try {
      fs.copyFileSync(path.join(staging, relative), temporary);
      fs.renameSync(temporary, target);
    } finally {
      if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
    }
  }
  return ordered.length;
}

if (require.main === module) {
  const [staging, destination] = process.argv.slice(2);
  if (!staging || !destination) throw new Error('Usage: node publish-build.js STAGING LIVE');
  console.log(`Published ${publishBuild(staging, destination)} files; previous hashed assets retained.`);
}
module.exports = { publishBuild };
