/**
 * Server-side allowlist sanitiser for blog article HTML written in the admin
 * Blog Manager (Quill + quill-table-better output).
 *
 * The public reader still runs DOMPurify, but the request-time crawler
 * snapshot (utils/blogCrawlerHtml.js) and agent markdown use the stored HTML
 * with only a light strip, so stored content must already be safe.
 *
 * This is a tokenising allowlist, not a blocklist: unknown tags are dropped
 * (their text kept), unknown attributes are dropped, URLs must use a safe
 * scheme, and iframes survive only for the trusted video players the public
 * page also allows.
 */

const DROP_WITH_CONTENT = [
  'script', 'style', 'noscript', 'template', 'object', 'embed', 'applet',
  'svg', 'math', 'title', 'head', 'textarea', 'select', 'button', 'form',
  'frameset', 'noembed', 'noframes', 'xmp', 'plaintext'
];

const VOID_TAGS = new Set(['br', 'hr', 'img', 'col', 'wbr']);

const ALLOWED_TAGS = new Set([
  'p', 'br', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'b', 'em', 'i',
  'u', 's', 'strike', 'del', 'ins', 'sub', 'sup', 'blockquote', 'pre', 'code',
  'ul', 'ol', 'li', 'a', 'img', 'span', 'div', 'table', 'thead', 'tbody',
  'tfoot', 'tr', 'td', 'th', 'colgroup', 'col', 'caption', 'hr', 'figure',
  'figcaption', 'iframe', 'mark', 'small', 'wbr', 'dl', 'dt', 'dd', 'abbr'
]);

const GLOBAL_ATTRS = new Set(['class', 'style', 'id', 'title', 'dir', 'lang', 'spellcheck', 'contenteditable']);

const TAG_ATTRS = {
  a: new Set(['href', 'target', 'rel']),
  img: new Set(['src', 'alt', 'width', 'height', 'loading']),
  iframe: new Set(['src', 'width', 'height', 'allow', 'allowfullscreen', 'frameborder', 'scrolling']),
  td: new Set(['colspan', 'rowspan', 'width']),
  th: new Set(['colspan', 'rowspan', 'width', 'scope']),
  col: new Set(['width', 'span']),
  colgroup: new Set(['span']),
  table: new Set(['width', 'cellpadding', 'cellspacing', 'border']),
  ol: new Set(['start', 'type']),
  li: new Set(['value']),
  pre: new Set(['data-language']),
  abbr: new Set([])
};

const VIDEO_SRC = /^https:\/\/(www\.)?(youtube\.com\/embed\/|youtube-nocookie\.com\/embed\/|player\.vimeo\.com\/video\/)[^\s"'<>]*$/i;
const SAFE_LINK = /^(https?:|mailto:|tel:|\/(?!\/)|#|\.\.?\/)/i;
const SAFE_IMG = /^(https?:\/\/|\/(?!\/)|data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+/=\s]+$)/i;

const NAMED_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', colon: ':', tab: '\t', newline: '\n' };

/** Decodes the entities an attacker could use to hide a URL scheme. */
const decodeEntities = (value) => String(value)
  .replace(/&#x([0-9a-f]+);?/gi, (_, hex) => String.fromCodePoint(Math.min(parseInt(hex, 16), 0x10ffff)))
  .replace(/&#(\d+);?/g, (_, dec) => String.fromCodePoint(Math.min(parseInt(dec, 10), 0x10ffff)))
  .replace(/&([a-z]+);/gi, (match, name) => (
    Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, name.toLowerCase()) ? NAMED_ENTITIES[name.toLowerCase()] : match
  ));

const escapeAttr = (value) => String(value)
  .replace(/&(?!(#\d+|#x[0-9a-f]+|[a-z]+);)/gi, '&amp;')
  .replace(/"/g, '&quot;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;');

/** Normalised URL used only for the scheme check (never stored). */
const urlForCheck = (value) => decodeEntities(value)
  // Browsers ignore control characters and whitespace inside a scheme.
  .replace(/[\u0000- \u007f-\u009f]+/g, '')
  .trim();

const isSafeStyle = (value) => {
  const check = decodeEntities(value).toLowerCase().replace(/\\/g, '').replace(/\s+/g, '');
  return !/(expression\(|javascript:|vbscript:|behavior:|-moz-binding|@import|url\()/.test(check);
};

const ATTR_PATTERN = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

const cleanAttributes = (tag, rawAttrs) => {
  const allowedForTag = TAG_ATTRS[tag] || new Set();
  const kept = [];
  const seen = new Set();
  let target = '';
  let rel = '';
  let match;
  ATTR_PATTERN.lastIndex = 0;
  while ((match = ATTR_PATTERN.exec(rawAttrs)) !== null) {
    const name = match[1].toLowerCase();
    const hasValue = match[2] !== undefined || match[3] !== undefined || match[4] !== undefined;
    const value = match[2] ?? match[3] ?? match[4] ?? '';
    if (seen.has(name) || name.startsWith('on')) continue;
    const isData = /^data-[a-z0-9-]+$/.test(name);
    if (!isData && !GLOBAL_ATTRS.has(name) && !allowedForTag.has(name)) continue;
    seen.add(name);

    if (name === 'href') {
      const url = urlForCheck(value);
      if (!url || !SAFE_LINK.test(url)) continue;
    }
    if (name === 'src') {
      const url = urlForCheck(value);
      if (tag === 'iframe' ? !VIDEO_SRC.test(url) : !SAFE_IMG.test(url)) continue;
    }
    if (name === 'style' && !isSafeStyle(value)) continue;
    if (name === 'target') { target = value.trim().toLowerCase(); }
    if (name === 'rel') { rel = value; continue; }
    if (name === 'contenteditable' || name === 'spellcheck') continue; // Quill editor artefacts.

    kept.push(hasValue ? `${name}="${escapeAttr(value)}"` : name);
  }

  if (tag === 'a' && target === '_blank') {
    const tokens = new Set(rel.toLowerCase().split(/\s+/).filter(Boolean));
    tokens.add('noopener');
    tokens.add('noreferrer');
    kept.push(`rel="${[...tokens].join(' ')}"`);
  } else if (tag === 'a' && rel) {
    kept.push(`rel="${escapeAttr(rel)}"`);
  }
  return { attrs: kept, hasSrc: seen.has('src') && kept.some((a) => a.startsWith('src=')) };
};

const TOKEN = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|</g;

/**
 * Returns sanitised HTML. Input that is not a string becomes ''.
 */
const sanitizeArticleHtml = (input) => {
  if (typeof input !== 'string' || !input) return '';
  let html = input.replace(/\u0000/g, '');

  // Remove dangerous elements together with everything inside them.
  for (const tag of DROP_WITH_CONTENT) {
    html = html.replace(new RegExp(`<${tag}\\b[\\s\\S]*?<\\/${tag}\\s*>`, 'gi'), '');
  }

  let droppedIframeDepth = 0;
  const out = html.replace(TOKEN, (match, slash, rawTag, rawAttrs) => {
    if (match === '<') return '&lt;';
    if (!rawTag) return ''; // comment
    const tag = rawTag.toLowerCase();
    const closing = slash === '/';

    if (tag === 'iframe') {
      if (closing) {
        if (droppedIframeDepth > 0) { droppedIframeDepth -= 1; return ''; }
        return '</iframe>';
      }
      const { attrs, hasSrc } = cleanAttributes(tag, rawAttrs || '');
      if (!hasSrc) { droppedIframeDepth += 1; return ''; }
      return `<iframe ${attrs.join(' ')}>`;
    }

    if (!ALLOWED_TAGS.has(tag)) return '';
    if (closing) return VOID_TAGS.has(tag) ? '' : `</${tag}>`;
    const { attrs } = cleanAttributes(tag, rawAttrs || '');
    if (tag === 'img' && !attrs.some((a) => a.startsWith('src='))) return '';
    return attrs.length ? `<${tag} ${attrs.join(' ')}>` : `<${tag}>`;
  });

  return out;
};

module.exports = { sanitizeArticleHtml, decodeEntities, VIDEO_SRC };
