// JSON data shared by the first HTML response and the first React render.
// Never put account, checkout, draft or other private data in these blocks.
const publicJson = value => JSON.stringify(value)
  .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
  .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

function withPublicBootstrap(html, id, value) {
  if (!/^th-[a-z-]+$/.test(id)) throw new Error('Invalid public bootstrap id');
  const previous = new RegExp(`<script id="${id}" type="application/json">[\\s\\S]*?<\\/script>`, 'g');
  const script = `<script id="${id}" type="application/json">${publicJson(value)}</script>`;
  const clean = html.replace(previous, '');
  // A request-time refresh must not move data behind the loader. A cached
  // main.js can execute while the last HTML packets are still being parsed.
  const runtime = /<script\b[^>]*\bdata-snapshot-runtime[^>]*>/;
  if (runtime.test(clean)) return clean.replace(runtime, tag => `${script}${tag}`);
  const closingTag = clean.includes('</body>') ? '</body>' : '</head>';
  return clean.replace(closingTag, () => `${script}${closingTag}`);
}

function readPublicBootstrap(id) {
  if (typeof document === 'undefined') return null;
  const element = document.getElementById(id);
  if (!element || element.getAttribute('type') !== 'application/json') return null;
  try { return JSON.parse(element.textContent || 'null'); } catch { return null; }
}

module.exports = { publicJson, withPublicBootstrap, readPublicBootstrap };
