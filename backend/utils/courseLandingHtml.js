const { courseOffer } = require('../../react-frontend/src/utils/courseOffer');
const { withPublicBootstrap } = require('../../react-frontend/src/utils/publicPageBootstrap');

const escape = value => String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PUBLIC_COURSE_FIELDS = ['_id', 'courseId', 'title', 'description', 'originalPrice', 'discountedPrice', 'validityMonths', 'category', 'color', 'features', 'featured', 'isActive', 'icon'];
const PUBLIC_COUPON_FIELDS = ['_id', 'code', 'title', 'discountType', 'discountValue', 'validFrom', 'validTo', 'appliesTo'];
const pick = (record, fields) => Object.fromEntries(fields.filter(key => record[key] !== undefined).map(key => [key, record[key]]));
const icon = (name, path, width = 512) => `<svg aria-hidden="true" focusable="false" class="svg-inline--fa fa-${name}" role="img" viewBox="0 0 ${width} 512"><path fill="currentColor" d="${path}"></path></svg>`;
const copyIcon = icon('copy', "M208 0L332.1 0c12.7 0 24.9 5.1 33.9 14.1l67.9 67.9c9 9 14.1 21.2 14.1 33.9L448 336c0 26.5-21.5 48-48 48l-192 0c-26.5 0-48-21.5-48-48l0-288c0-26.5 21.5-48 48-48zM48 128l80 0 0 64-64 0 0 256 192 0 0-32 64 0 0 48c0 26.5-21.5 48-48 48L48 512c-26.5 0-48-21.5-48-48L0 176c0-26.5 21.5-48 48-48z", 448);
const tagIcon = icon('tag', "M0 80L0 229.5c0 17 6.7 33.3 18.7 45.3l176 176c25 25 65.5 25 90.5 0L418.7 317.3c25-25 25-65.5 0-90.5l-176-176c-12-12-28.3-18.7-45.3-18.7L48 32C21.5 32 0 53.5 0 80zm112 32a32 32 0 1 1 0 64 32 32 0 1 1 0-64z", 448);

function offerMarkup(offer) {
  if (!offer) return '';
  const { coupon, christmas, festive, off, allCourses, endingSoon, endLine, examples } = offer;
  if (offer.celebration) {
    const { night, year, greeting, dates } = offer.celebration;
    return `<aside class="sale-ticket${night ? ' sale-night' : ''}" aria-label="${escape(coupon.title)}, times in IST">`
      + `<div class="sale-art" aria-hidden="true"><span data-year="${year}">${year}</span><small>${greeting}</small></div>`
      + `<div class="sale-copy"><strong>${escape(coupon.title)}</strong><div class="sale-big"><span>${escape(coupon.discountValue)}%</span> <b>OFF</b></div>`
      + `<p>${allCourses ? 'On every paid typing course' : 'On selected courses'}</p><p class="sale-dates">${escape(dates)}</p></div>`
      + `<div class="sale-claim"><button type="button" class="sale-code" aria-label="Copy coupon code ${escape(coupon.code)}"><small>Use code</small><strong>${escape(coupon.code)}</strong>`
      + '<span><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="5" y="5" width="9" height="9" rx="2"/><path d="M10 4V2H2V10H4"/></svg>Copy code</span></button></div></aside>';
  }
  return `<aside class="tcl-festive${festive ? ' is-festive' : ''}${christmas ? ' is-christmas' : ''}${endingSoon ? ' is-ending' : ''}" aria-label="${escape(`${(!christmas && coupon.title) || 'Course offer'}: ${off} ${allCourses ? 'on all courses' : 'on selected courses'}, ${endLine}`)}">`
    + (festive ? '<span class="tcl-festive-lights" aria-hidden="true"></span>' : '')
    + (christmas ? '<span class="tcl-christmas-lights" aria-hidden="true"></span>' : '')
    + `<div class="tcl-festive-copy">${!christmas ? `<span class="tcl-festive-eyebrow">${festive ? '<span aria-hidden="true">🪔</span> Dussehra to Diwali · Festive Offer' : escape(coupon.title || 'Special Offer')}</span>` : ''}`
    + `<p class="tcl-festive-headline"><strong>${escape(off)}</strong> ${allCourses ? 'on every typing course' : 'on selected courses'}</p>`
    + `<p class="tcl-festive-sub">${!christmas ? 'Exam courses with 200+ English and 100+ Hindi passages, timed like the real test. ' : ''}<b>${escape(endLine)}.</b></p></div>`
    + (christmas ? '<img class="tcl-christmas-sleigh" src="/images/offers/christmas-santa-sleigh.webp" alt="Santa Claus in a golden sleigh with presents and two reindeer" width="800" height="341" decoding="async" fetchpriority="high">' : '')
    + (examples.length ? `<ul class="tcl-festive-prices" aria-label="Offer prices">${examples.map(c => `<li><span class="tcl-festive-course">${escape(c.shortName)}</span><span class="tcl-festive-price"><s>₹${escape(c.priceNumeric)}</s> <b>₹${escape(c.offerPrice)}</b></span></li>`).join('')}</ul>` : '')
    + `<div class="tcl-festive-claim"><button type="button" class="tcl-festive-code" aria-label="Copy coupon code ${escape(coupon.code)}"><span class="tcl-festive-code-label">Code</span><span class="tcl-festive-code-value">${escape(coupon.code)}</span>${copyIcon}</button>`
    + `<span class="tcl-festive-note">Apply the code at checkout</span><button type="button" class="tcl-festive-cta">${tagIcon} Choose your course</button></div></aside>`;
}

// Coupons are deliberately absent from build-time HTML. At request time the
// active public catalogue fills the same slot React will render immediately.
function applyCourseLandingSnapshot(html, courses, coupons = [], now = Date.now()) {
  if (!html.includes('data-course-offer-slot')) return html;
  const data = { generatedAt: now, courses: courses.map(c => pick(c, PUBLIC_COURSE_FIELDS)), coupons: coupons
    .filter(c => (!c.validFrom || Date.parse(c.validFrom) <= now) && Date.parse(c.validTo) >= now)
    .map(c => pick(c, PUBLIC_COUPON_FIELDS)) };
  const offer = courseOffer(data.coupons, data.courses.map(c => ({ id: c.courseId, title: c.title, priceNumeric: c.discountedPrice })), now);
  let next = html.replace(/(<div class="tcl-offer-slot" data-course-offer-slot="">)[\s\S]*?(<\/div><template data-course-offer-end=""><\/template>)/,
    (_, start, end) => `${start}${offerMarkup(offer)}${end}`);
  next = next.replace(/<link\b[^>]*data-course-offer-image[^>]*>/g, '');
  if (offer?.christmas) next = next.replace('</head>', '<link rel="preload" as="image" href="/images/offers/christmas-santa-sleigh.webp" fetchpriority="high" data-course-offer-image></head>');
  return withPublicBootstrap(next, 'th-course-bootstrap', data);
}

module.exports = { applyCourseLandingSnapshot, offerMarkup };
