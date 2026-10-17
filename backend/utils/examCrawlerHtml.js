const { examUniqueCopy } = require('../../react-frontend/src/data/examUniqueCopy');
const { ogImageFor } = require('../../react-frontend/src/data/ogImages');

const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const replaceMeta = (html, attribute, name, value) => {
  const tag = `<meta data-rh="true" ${attribute}="${name}" content="${escapeHtml(value)}">`;
  const pattern = new RegExp(`<meta\\b(?=[^>]*\\b${attribute}="${name}")[^>]*>`, 'i');
  return pattern.test(html) ? html.replace(pattern, tag) : html;
};

const examPageKey = (pathname) => {
  const cleanPath = String(pathname || '').replace(/\/+$/, '') || '/';
  const key = cleanPath.replace(/^\//, '');
  return examUniqueCopy[key] ? key : '';
};

const buildExamPageMarkup = (route, copy) => {
  const heading = escapeHtml(copy.heading);
  const differs = (copy.whatDiffers || [])
    .map((para) => `<p class="intro-text">${escapeHtml(para)}</p>`)
    .join('');
  const faqs = (copy.uniqueFaqs || [])
    .map((faq) => (
      `<article class="faq-card-clean">`
      + `<h3>${escapeHtml(faq.q)}</h3>`
      + `<p>${escapeHtml(faq.a)}</p>`
      + `</article>`
    ))
    .join('');
  const { relatedGuidesForRoute } = require('../../react-frontend/src/data/examRelatedGuides');
  const guides = (relatedGuidesForRoute(route) || [])
    .map((guide) => (
      `<li><a href="${escapeHtml(guide.path)}">${escapeHtml(guide.title)}</a> — ${escapeHtml(guide.sub)}</li>`
    ))
    .join('');
  return (
    `<main class="main-content exam-crawler-page">`
    + `<div id="${escapeHtml(route)}-page" data-exam-route="${escapeHtml(route)}">`
    + `<article class="exam-info-container">`
    + `<h1 class="exam-info-page-title">${heading}</h1>`
    + `<section><h2>How this exam differs</h2>${differs}</section>`
    + (faqs ? `<section><h2>Frequently asked questions</h2>${faqs}</section>` : '')
    + (guides ? `<section><h2>Exam guides</h2><ul>${guides}</ul></section>` : '')
    + `</article></div></main>`
  );
};

// The same <title> the React page sets, so crawlers and users see one title.
const examPageTitle = (copy) => copy.pageTitle || `${copy.heading} — Free Practice | TypingHub`;

const applyExamPageSnapshot = (html, pathname) => {
  const route = examPageKey(pathname);
  const copy = examUniqueCopy[route];
  if (!html || !copy) return html;
  if (!/<div id="root"><\/div>/.test(html)) return html;

  const title = examPageTitle(copy);
  let next = html.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  next = replaceMeta(next, 'name', 'description', copy.description);
  next = replaceMeta(next, 'property', 'og:title', copy.heading);
  next = replaceMeta(next, 'property', 'og:description', copy.description);
  next = replaceMeta(next, 'property', 'og:url', `https://typinghub.in/${route}`);
  next = replaceMeta(next, 'name', 'twitter:title', copy.heading);
  next = replaceMeta(next, 'name', 'twitter:description', copy.description);
  // The page's own link-preview image (WhatsApp and Telegram read only this HTML).
  next = replaceMeta(next, 'property', 'og:image', ogImageFor(route));
  next = replaceMeta(next, 'name', 'twitter:image', ogImageFor(route));
  return next.replace(
    /<div id="root"><\/div>/,
    `<div id="root" data-prerendered="${escapeHtml(route)}">${buildExamPageMarkup(route, copy)}</div>`
  );
};

module.exports = {
  applyExamPageSnapshot,
  examPageKey,
  examUniqueCopy,
  examPageTitle
};
