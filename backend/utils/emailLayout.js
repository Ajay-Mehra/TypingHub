/**
 * Shared TypingHub email layout.
 *
 * Every automated email (account, purchase, partner programme, password reset,
 * contact form, admin notices) is rendered here so they all look like the
 * site's trust pages (About / Partners / Terms): light page, white header with
 * the logo and the "TypingHub.in" wordmark, the dark navy strip with an
 * uppercase eyebrow, a white card body, and the dark navy footer.
 *
 * Email-safe by construction: table layout, inline styles, 600px container,
 * bgcolor attributes for clients that drop CSS, a small dark-mode block for
 * Apple Mail / Outlook.com, and a plain-text alternative built from the same
 * content. Pure: no I/O.
 *
 * Content is passed as data, never as HTML. Every string is escaped here, and
 * every link target is limited to http(s) / mailto.
 */

// Montserrat (the site font) is loaded in <head> for clients that allow web
// fonts (Apple Mail, iOS, Samsung, Outlook for Mac). Gmail and Outlook for
// Windows block web fonts and fall back to the closest system sans-serif.
const FONT = "'Montserrat', 'Segoe UI', Roboto, 'Helvetica Neue', Helvetica, Arial, sans-serif";
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap';

// Site tokens (react-frontend/src/pages/Partners.css, AboutUs.css,
// components/Header/Header.css, components/Footer/Footer.css).
const C = {
  pageBg: '#f1f5f9',
  surface: '#ffffff',
  border: '#e3e9f2',
  text: '#0f172a',
  subtext: '#4a5568',
  muted: '#64748b',
  primary: '#1e3a8a',
  link: '#1d4ed8',
  strip: '#0f172a',
  stripEyebrow: '#94a3b8',
  stripAccent: '#60a5fa',
  footerBg: '#0b1329',
  footerRule: '#2563eb',
  footerText: '#cbd5e1',
  footerMuted: '#94a3b8',
  footerAccent: '#f97316',
  // Header wordmark: Typing / Hub / .in
  wmTyping: '#0f172a',
  wmHub: '#2563eb',
  wmIn: '#d97706'
};

// Light chip / callout tones (trust chips and info boxes on the site).
const TONES = {
  blue: { bg: '#eff6ff', border: '#bfdbfe', text: '#1e3a8a' },
  green: { bg: '#f0fdf4', border: '#bbf7d0', text: '#166534' },
  amber: { bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  red: { bg: '#fef2f2', border: '#fecaca', text: '#991b1b' },
  neutral: { bg: '#f8fafc', border: '#e2e8f0', text: '#334155' }
};

function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Link targets: only absolute http(s) and mailto survive. */
function safeHref(url) {
  const value = String(url == null ? '' : url).trim();
  if (/^https?:\/\/[^\s<>"']+$/i.test(value)) return value;
  if (/^mailto:[^\s<>"']+$/i.test(value)) return value;
  return '';
}

/**
 * A greeting name that cannot carry a link or markup. Used wherever the name
 * was typed by an unauthenticated caller (sign-up, contact form): only
 * letters, marks, spaces, apostrophes, hyphens and initials' dots survive; a
 * dot between two letters becomes a space so "evil.example" cannot read as a
 * web address. Capped at 40 characters.
 */
function safeName(raw) {
  return String(raw || '')
    .normalize('NFKC')
    .replace(/[^\p{L}\p{M} .'-]/gu, ' ')
    .replace(/(\p{L})\.(\p{L})/gu, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40)
    .trim();
}

/** Plain text for the text/plain part: no CR, trimmed. */
function plain(value) {
  return String(value == null ? '' : value).replace(/\r/g, '');
}

function siteOrigin(env = process.env) {
  const raw = String(env.FRONTEND_URL || 'https://typinghub.in').trim().replace(/\/+$/, '');
  return /^https?:\/\//i.test(raw) ? raw : 'https://typinghub.in';
}

function supportEmail(env = process.env) {
  return String(env.CONTACT_INBOX || 'support@typinghub.in').replace(/[\r\n]+/g, ' ').trim() || 'support@typinghub.in';
}

const LOGO_PATH = '/images/email/typinghub-logo-112.png';

function logoUrl(origin = siteOrigin()) {
  return `${origin}${LOGO_PATH}`;
}

function footerLinks(origin) {
  return [
    ['About', `${origin}/about-us`],
    ['Terms', `${origin}/terms-of-service`],
    ['Privacy', `${origin}/privacy-policy`],
    ['Refund', `${origin}/refund-policy`],
    ['Contact', `${origin}/contact-us`],
    ['Telegram', 'https://t.me/TypingHubOfficial']
  ];
}

// ---------------------------------------------------------------------------
// Inline content: a string, or an array of parts
//   'text' | { b: 'bold' } | { a: 'label', href } | { code: 'ABC10' }

function inlineHtml(content, boldColor = C.text) {
  const parts = Array.isArray(content) ? content : [content];
  return parts.map((part) => {
    if (part == null) return '';
    if (typeof part !== 'object') return esc(part);
    if (part.b != null) return `<strong${boldColor === C.text ? ' class="em-text"' : ''} style="color:${boldColor};font-weight:700;">${esc(part.b)}</strong>`;
    if (part.code != null) {
      return `<span style="font-family:Consolas,'Courier New',monospace;font-weight:700;color:${C.primary};background:${TONES.blue.bg};border:1px solid ${TONES.blue.border};border-radius:6px;padding:1px 6px;">${esc(part.code)}</span>`;
    }
    if (part.a != null) {
      const href = safeHref(part.href);
      return href
        ? `<a href="${esc(href)}" style="color:${C.link};text-decoration:underline;word-break:break-word;">${esc(part.a)}</a>`
        : esc(part.a);
    }
    return '';
  }).join('').replace(/\n/g, '<br>');
}

function inlineText(content) {
  const parts = Array.isArray(content) ? content : [content];
  return parts.map((part) => {
    if (part == null) return '';
    if (typeof part !== 'object') return plain(part);
    if (part.b != null) return plain(part.b);
    if (part.code != null) return plain(part.code);
    if (part.a != null) {
      const href = safeHref(part.href);
      return href && href !== part.a ? `${plain(part.a)} (${href.replace(/^mailto:/i, '')})` : plain(part.a);
    }
    return '';
  }).join('');
}

function hasValue(value) {
  return value !== undefined && value !== null && value !== '';
}

// ---------------------------------------------------------------------------
// Blocks

function buttonHtml(button, align = 'left') {
  const href = safeHref(button && button.url);
  if (!href) return '';
  return `
<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="${align}" style="margin:18px 0 6px;">
  <tr><td bgcolor="${C.primary}" style="background:${C.primary};border-radius:8px;mso-padding-alt:12px 22px;">
    <a href="${esc(href)}" class="em-btn" style="display:inline-block;padding:12px 22px;font-family:${FONT};font-size:14px;font-weight:700;line-height:1.2;color:#ffffff;text-decoration:none;border-radius:8px;">${esc(button.label)}</a>
  </td></tr>
</table>
<div style="clear:both;line-height:0;font-size:0;">&nbsp;</div>`;
}

function rowsHtml(rows) {
  const visible = rows.filter(([, value]) => hasValue(value));
  if (!visible.length) return '';
  const cells = visible.map(([label, value], i) => {
    const rule = i < visible.length - 1 ? `border-bottom:1px solid ${C.border};` : '';
    return `
    <tr>
      <td class="em-muted" style="padding:10px 14px;${rule}font-family:${FONT};font-size:13px;color:${C.muted};width:42%;vertical-align:top;">${esc(label)}</td>
      <td class="em-text" style="padding:10px 14px;${rule}font-family:${FONT};font-size:13px;color:${C.text};font-weight:600;vertical-align:top;word-break:break-word;">${esc(value)}</td>
    </tr>`;
  }).join('');
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="em-box" style="border:1px solid ${C.border};border-radius:12px;border-collapse:separate;margin:8px 0 16px;background:#fbfcfe;" bgcolor="#fbfcfe">${cells}
</table>`;
}

function highlightHtml(tiles) {
  const list = tiles.filter((tile) => tile && hasValue(tile.value));
  if (!list.length) return '';
  const width = Math.floor(100 / list.length);
  const cells = list.map((tile) => {
    const tone = TONES[tile.tone] || TONES.blue;
    return `
      <td width="${width}%" valign="top" style="padding:14px 16px;">
        <div style="font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:${tone.text};">${esc(tile.label)}</div>
        <div style="font-family:${FONT};font-size:24px;font-weight:800;letter-spacing:.5px;color:${tone.text};margin-top:4px;word-break:break-all;">${esc(tile.value)}</div>
        ${hasValue(tile.sub) ? `<div style="font-family:${FONT};font-size:11px;color:${C.subtext};margin-top:2px;">${esc(tile.sub)}</div>` : ''}
      </td>`;
  }).join('');
  const tone = TONES[list[0].tone] || TONES.blue;
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${tone.bg};border:1px solid ${tone.border};border-radius:12px;border-collapse:separate;margin:6px 0 16px;" bgcolor="${tone.bg}">
  <tr>${cells}
  </tr>
</table>`;
}

function chipsHtml(chips) {
  const list = chips.filter((chip) => chip && hasValue(chip.text));
  if (!list.length) return '';
  return `<p style="margin:0 0 14px;line-height:2.1;">${list.map((chip) => {
    const tone = TONES[chip.tone] || TONES.neutral;
    return `<span style="display:inline-block;margin:0 6px 0 0;padding:3px 11px;font-family:${FONT};font-size:12px;font-weight:600;line-height:1.5;color:${tone.text};background:${tone.bg};border:1px solid ${tone.border};border-radius:999px;white-space:nowrap;">${esc(chip.text)}</span>`;
  }).join('')}</p>`;
}

function noteHtml(note) {
  const tone = TONES[note.tone] || TONES.amber;
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 16px;">
  <tr><td style="background:${tone.bg};border:1px solid ${tone.border};border-radius:8px;padding:10px 12px;font-family:${FONT};font-size:13px;line-height:1.55;color:${tone.text};" bgcolor="${tone.bg}">${inlineHtml(note.content, tone.text)}</td></tr>
</table>`;
}

function codeHtml(block) {
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 16px;">
  <tr><td align="center" style="background:${TONES.blue.bg};border:1px solid ${TONES.blue.border};border-radius:12px;padding:16px;" bgcolor="${TONES.blue.bg}">
    ${hasValue(block.label) ? `<div style="font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:${C.primary};">${esc(block.label)}</div>` : ''}
    <div style="font-family:${FONT};font-size:30px;font-weight:800;letter-spacing:6px;color:${C.primary};margin-top:4px;">${esc(block.code)}</div>
    ${hasValue(block.sub) ? `<div style="font-family:${FONT};font-size:12px;color:${C.subtext};margin-top:4px;">${esc(block.sub)}</div>` : ''}
  </td></tr>
</table>`;
}

function linksHtml(links) {
  const rows = links.filter((link) => safeHref(link.url)).map((link, i, all) => `
    <tr><td style="padding:9px 0;${i < all.length - 1 ? `border-bottom:1px solid ${C.border};` : ''}">
      <div class="em-muted" style="font-family:${FONT};font-size:12px;font-weight:600;color:${C.muted};">${esc(link.label)}</div>
      <a href="${esc(safeHref(link.url))}" style="font-family:${FONT};font-size:13px;color:${C.link};word-break:break-all;">${esc(link.url)}</a>
    </td></tr>`).join('');
  return rows ? `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 14px;">${rows}
</table>` : '';
}

function listHtml(block) {
  const tag = block.ordered ? 'ol' : 'ul';
  return `<${tag} class="em-body" style="margin:0 0 14px;padding-left:20px;font-family:${FONT};font-size:14px;line-height:1.7;color:${C.subtext};">${block.items.map((item) => `<li style="margin:0 0 4px;">${inlineHtml(item)}</li>`).join('')}</${tag}>`;
}

function messageHtml(block) {
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="em-box" style="margin:6px 0 16px;border:1px solid ${C.border};border-radius:12px;border-collapse:separate;background:#fbfcfe;" bgcolor="#fbfcfe">
  <tr><td style="padding:14px 16px;">
    ${hasValue(block.label) ? `<div class="em-muted" style="font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:${C.muted};margin-bottom:6px;">${esc(block.label)}</div>` : ''}
    <div class="em-text" style="font-family:${FONT};font-size:14px;line-height:1.6;color:${C.text};white-space:pre-wrap;word-break:break-word;">${esc(block.message).replace(/\r?\n/g, '<br>')}</div>
  </td></tr>
</table>`;
}

function blockHtml(block) {
  if (block == null || block === false) return '';
  if (typeof block === 'string' || Array.isArray(block)) block = { p: block };
  if (block.p != null) return `<p class="em-body" style="margin:0 0 14px;font-family:${FONT};font-size:14px;line-height:1.65;color:${C.subtext};">${inlineHtml(block.p)}</p>`;
  if (block.small != null) return `<p class="em-muted" style="margin:0 0 12px;font-family:${FONT};font-size:12px;line-height:1.6;color:${C.muted};">${inlineHtml(block.small, C.muted)}</p>`;
  if (block.heading != null) return `<h2 class="em-text" style="margin:22px 0 8px;font-family:${FONT};font-size:16px;font-weight:700;line-height:1.35;color:${C.text};">${esc(block.heading)}</h2>`;
  if (block.rows) return rowsHtml(block.rows);
  if (block.highlight) return highlightHtml(block.highlight);
  if (block.chips) return chipsHtml(block.chips);
  if (block.note != null) return noteHtml({ content: block.note, tone: block.tone });
  if (block.code != null) return codeHtml(block);
  if (block.links) return linksHtml(block.links);
  if (block.list) return listHtml({ items: block.list, ordered: block.ordered });
  if (block.message != null) return messageHtml(block);
  if (block.button) return buttonHtml(block.button);
  return '';
}

function blockText(block) {
  if (block == null || block === false) return [];
  if (typeof block === 'string' || Array.isArray(block)) block = { p: block };
  if (block.p != null) return [inlineText(block.p), ''];
  if (block.small != null) return [inlineText(block.small), ''];
  if (block.heading != null) return [plain(block.heading).toUpperCase(), ''];
  if (block.rows) {
    const rows = block.rows.filter(([, value]) => hasValue(value)).map(([label, value]) => `${plain(label)}: ${plain(value)}`);
    return rows.length ? [...rows, ''] : [];
  }
  if (block.highlight) {
    const tiles = block.highlight.filter((tile) => tile && hasValue(tile.value))
      .map((tile) => `${plain(tile.label)}: ${plain(tile.value)}${hasValue(tile.sub) ? ` (${plain(tile.sub)})` : ''}`);
    return tiles.length ? [...tiles, ''] : [];
  }
  if (block.chips) {
    const chips = block.chips.filter((chip) => chip && hasValue(chip.text)).map((chip) => plain(chip.text));
    return chips.length ? [chips.join(' · '), ''] : [];
  }
  if (block.note != null) return [inlineText(block.note), ''];
  if (block.code != null) return [`${hasValue(block.label) ? `${plain(block.label)}: ` : ''}${plain(block.code)}`, ...(hasValue(block.sub) ? [plain(block.sub)] : []), ''];
  if (block.links) {
    const rows = block.links.filter((link) => safeHref(link.url)).map((link) => `${plain(link.label)}: ${safeHref(link.url)}`);
    return rows.length ? [...rows, ''] : [];
  }
  if (block.list) return [...block.list.map((item, i) => `${block.ordered ? `${i + 1}.` : '-'} ${inlineText(item)}`), ''];
  if (block.message != null) return [...(hasValue(block.label) ? [`${plain(block.label)}:`] : []), plain(block.message), ''];
  if (block.button) {
    const href = safeHref(block.button.url);
    return href ? [`${plain(block.button.label)}: ${href}`, ''] : [];
  }
  return [];
}

// ---------------------------------------------------------------------------
// Page

/**
 * Render a full email.
 *
 * @param {object} opts
 * @param {string} opts.eyebrow   Uppercase strip label, e.g. "Partner Program".
 * @param {string} opts.context   One line in the strip, e.g. "Your partner profile is approved".
 * @param {string} opts.title     Card heading.
 * @param {Array}  opts.blocks    Content blocks (see blockHtml).
 * @param {object} [opts.button]  { label, url } primary button after the blocks.
 * @param {Array}  [opts.after]   Blocks after the button.
 * @param {string|Array|false} [opts.help]  Help line; false hides it.
 * @param {string|false} [opts.signoff]     Default "Team TypingHub".
 * @param {string} [opts.reason]  Why the reader got this email (footer).
 * @param {string} [opts.preheader] Inbox preview text; defaults to context.
 * @param {string} [opts.origin]  Site base URL; defaults to FRONTEND_URL.
 * @param {string} [opts.logoSrc] Override the logo src (previews only).
 * @returns {{ html: string, text: string }}
 */
function renderEmail(opts = {}) {
  const origin = String(opts.origin || siteOrigin()).replace(/\/+$/, '');
  const support = opts.supportEmail || supportEmail();
  const eyebrow = plain(opts.eyebrow || 'TypingHub');
  const context = plain(opts.context || '');
  const title = plain(opts.title || '');
  const blocks = [...(opts.blocks || []), ...(opts.button ? [{ button: opts.button }] : []), ...(opts.after || [])];
  const help = opts.help === false
    ? null
    : (opts.help || ['Questions? Reply to this email or write to ', { a: support, href: `mailto:${support}` }, '.']);
  const signoff = opts.signoff === false ? '' : plain(opts.signoff || 'Team TypingHub');
  const preheader = plain(opts.preheader || context || title);
  const logo = opts.logoSrc || logoUrl(origin);
  const links = footerLinks(origin);
  const year = new Date().getFullYear();
  const domain = origin.replace(/^https?:\/\//i, '');

  const body = blocks.map(blockHtml).join('\n');

  const html = `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no, date=no, address=no, email=no">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${esc(title || eyebrow)}</title>
<!--[if !mso]><!-->
<link href="${FONT_CSS}" rel="stylesheet" type="text/css">
<style type="text/css">@import url('${FONT_CSS}');</style>
<!--<![endif]-->
<!--[if mso]><style type="text/css">body, table, td, p, a, span, div, h1, h2 { font-family: 'Segoe UI', Arial, sans-serif !important; }</style><![endif]-->
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
<style>
  body { margin:0 !important; padding:0 !important; width:100% !important; }
  table, td { mso-table-lspace:0pt; mso-table-rspace:0pt; }
  img { border:0; outline:none; text-decoration:none; -ms-interpolation-mode:bicubic; }
  a[x-apple-data-detectors] { color:inherit !important; text-decoration:none !important; }
  @media only screen and (max-width:620px) {
    .em-pad { padding-left:18px !important; padding-right:18px !important; }
    .em-title { font-size:19px !important; }
  }
  @media (prefers-color-scheme: dark) {
    .em-page { background:#0b1120 !important; }
    .em-card, .em-head { background:#111827 !important; border-color:#1f2937 !important; }
    .em-box { background:#0f172a !important; border-color:#1f2937 !important; }
    .em-box td { border-color:#1f2937 !important; }
    .em-link { color:#93c5fd !important; }
    .em-text, .em-title, .em-wm-typing { color:#f1f5f9 !important; }
    .em-body { color:#cbd5e1 !important; }
    .em-muted { color:#94a3b8 !important; }
  }
  [data-ogsc] .em-text, [data-ogsc] .em-title, [data-ogsc] .em-wm-typing { color:#f1f5f9 !important; }
  [data-ogsc] .em-body { color:#cbd5e1 !important; }
  [data-ogsb] .em-card, [data-ogsb] .em-head { background:#111827 !important; }
</style>
</head>
<body class="em-page" style="margin:0;padding:0;background:${C.pageBg};font-family:${FONT};color:${C.text};-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;" bgcolor="${C.pageBg}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:${C.pageBg};">${esc(preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="em-page" style="background:${C.pageBg};" bgcolor="${C.pageBg}">
  <tr><td align="center" style="padding:24px 12px;">
    <!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td><![endif]-->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;border-collapse:separate;">

      <!-- Header: logo + wordmark -->
      <tr><td class="em-head em-pad" style="background:${C.surface};border:1px solid ${C.border};border-bottom:2px solid #2563eb;border-radius:14px 14px 0 0;padding:14px 24px;" bgcolor="${C.surface}">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
          <td style="vertical-align:middle;padding-right:12px;">
            <a href="${esc(origin)}" style="text-decoration:none;"><img src="${esc(logo)}" width="56" height="56" alt="TypingHub" style="display:block;width:56px;height:56px;border:0;"></a>
          </td>
          <td style="vertical-align:middle;">
            <a href="${esc(origin)}" style="text-decoration:none;font-family:${FONT};font-size:24px;font-weight:800;letter-spacing:-0.5px;line-height:1;"><span class="em-wm-typing" style="color:${C.wmTyping};">Typing</span><span style="color:${C.wmHub};">Hub</span><span style="color:${C.wmIn};">.in</span></a>
          </td>
        </tr></table>
      </td></tr>

      <!-- Navy strip: eyebrow + context -->
      <tr><td class="em-pad" style="background:${C.strip};padding:12px 24px;" bgcolor="${C.strip}">
        <div style="font-family:${FONT};font-size:11px;font-weight:600;letter-spacing:.5px;text-transform:uppercase;color:${C.stripEyebrow};"><span style="color:${C.stripAccent};">&#9679;</span>&nbsp; ${esc(eyebrow)}</div>
        ${context ? `<div style="font-family:${FONT};font-size:14px;font-weight:700;line-height:1.4;color:#ffffff;margin-top:2px;">${esc(context)}</div>` : ''}
      </td></tr>

      <!-- Card -->
      <tr><td class="em-card em-pad" style="background:${C.surface};border-left:1px solid ${C.border};border-right:1px solid ${C.border};padding:26px 24px 22px;" bgcolor="${C.surface}">
        ${title ? `<h1 class="em-title" style="margin:0 0 14px;font-family:${FONT};font-size:21px;font-weight:800;line-height:1.3;color:${C.text};">${esc(title)}</h1>` : ''}
        ${body}
        ${help ? `<p class="em-body" style="margin:18px 0 0;font-family:${FONT};font-size:13px;line-height:1.6;color:${C.subtext};">${inlineHtml(help)}</p>` : ''}
        ${signoff ? `<p class="em-text" style="margin:10px 0 0;font-family:${FONT};font-size:13px;font-weight:700;color:${C.text};">${esc(signoff)}</p>` : ''}
      </td></tr>

      <!-- Footer -->
      <tr><td class="em-pad" style="background:${C.footerBg};border-top:3px solid ${C.footerRule};border-radius:0 0 14px 14px;padding:20px 24px 22px;" bgcolor="${C.footerBg}">
        <div style="font-family:${FONT};font-size:16px;font-weight:800;letter-spacing:-0.3px;color:#ffffff;">TypingHub<span style="color:${C.footerAccent};">.in</span></div>
        <div style="font-family:${FONT};font-size:12px;line-height:1.6;color:${C.footerMuted};margin-top:2px;">Typing practice for government exams</div>
        <div style="font-family:${FONT};font-size:12px;line-height:2;margin-top:10px;">${links.map(([label, url]) => `<a href="${esc(url)}" style="color:${C.footerText};text-decoration:none;font-weight:600;">${esc(label)}</a>`).join(`<span style="color:#334155;">&nbsp;&nbsp;|&nbsp;&nbsp;</span>`)}</div>
        <div style="font-family:${FONT};font-size:12px;line-height:1.6;color:${C.footerText};margin-top:8px;">Support: <a href="mailto:${esc(support)}" style="color:${C.footerAccent};text-decoration:none;font-weight:600;">${esc(support)}</a></div>
        <div style="font-family:${FONT};font-size:11px;line-height:1.6;color:${C.footerMuted};margin-top:10px;">TypingHub is an independent practice platform, not affiliated with any government body.</div>
        ${opts.reason ? `<div style="font-family:${FONT};font-size:11px;line-height:1.6;color:${C.footerMuted};margin-top:4px;">${esc(opts.reason)}</div>` : ''}
        <div style="font-family:${FONT};font-size:11px;line-height:1.6;color:${C.footerMuted};margin-top:4px;">New Delhi, India &middot; &copy; ${year} <a href="${esc(origin)}" style="color:${C.footerMuted};text-decoration:none;">${esc(domain)}</a></div>
      </td></tr>

    </table>
    <!--[if mso]></td></tr></table><![endif]-->
  </td></tr>
</table>
</body>
</html>`;

  const helpText = help ? inlineText(help) : '';
  const text = [
    `TypingHub.in | ${eyebrow.toUpperCase()}`,
    ...(context ? [context] : []),
    '',
    ...(title ? [title, ''] : []),
    ...blocks.flatMap(blockText),
    ...(helpText ? [helpText, ''] : []),
    ...(signoff ? [signoff, ''] : []),
    '--',
    'TypingHub.in',
    ...links.map(([label, url]) => `${label}: ${url}`),
    `Support: ${support}`,
    'TypingHub is an independent practice platform, not affiliated with any government body.',
    ...(opts.reason ? [plain(opts.reason)] : []),
    'New Delhi, India',
    origin
  ].join('\n').replace(/\n{3,}/g, '\n\n');

  return { html, text };
}

module.exports = {
  renderEmail,
  esc,
  safeHref,
  safeName,
  siteOrigin,
  supportEmail,
  logoUrl,
  LOGO_PATH,
  FONT,
  COLORS: C,
  TONES
};
