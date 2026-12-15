// The banner and the initial public HTML use one pricing/expiry decision.
const EXAMPLES = ['complete-typing-course', 'all-courses-access', 'ssc-cgl', 'ssc-chsl', 'rrb-ntpc'];
const offerPrice = (coupon, price) => {
  const off = coupon.discountType === 'percentage' ? Math.round(price * coupon.discountValue / 100) : coupon.discountValue;
  return Math.max(0, price - Math.min(off, price));
};
const formatExpiry = validTo => {
  const date = new Date(validTo);
  const timeZone = 'Asia/Kolkata';
  const day = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone });
  const time = date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', timeZone });
  return `${day} at ${time} IST`;
};

// Both templates are driven by the public, in-date coupon. No private or
// upcoming code is bundled with the landing page.
function celebrationFor(coupon, now) {
  const match = /^(?:(\d{4}) Year-End Sale|New Year (\d{4}) Flash Sale)$/i.exec(coupon.title || '');
  if (!match || coupon.discountType !== 'percentage') return null;
  const start = Date.parse(coupon.validFrom);
  const end = Date.parse(coupon.validTo);
  // A single year-end coupon may span midnight in India. Switch the
  // presentation only, keeping the original price, code and validity window.
  const nextYear = Number(match[1]) + 1;
  const midnight = match[1] ? Date.parse(`${nextYear}-01-01T00:00:00+05:30`) : NaN;
  const rolledOver = start < midnight && midnight <= now;
  const night = Boolean(match[2]) || rolledOver;
  const year = rolledOver ? String(nextYear) : match[1] || match[2];
  const title = rolledOver ? `New Year ${year} Sale` : coupon.title;
  const options = { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' };
  const formatter = new Intl.DateTimeFormat('en-IN', options);
  const range = Number.isFinite(start) && start <= end && formatter.formatRange
    ? formatter.formatRange(start, end).replace(/\s*–\s*/g, ' – ') : '';
  const hours = end + 1 - start === 86400000 ? ' only · 24 hours' : '';
  const time = new Date(end).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true });
  return { night, year, title, greeting: night ? 'Happy New Year' : 'Year-end special',
    dates: range ? `${range}${hours} · Ends ${time.toUpperCase()}` : `Ends ${formatExpiry(coupon.validTo)}` };
}

function courseOffer(coupons, courses, now = Date.now()) {
  const coupon = coupons.filter(c => (!c.validFrom || Date.parse(c.validFrom) <= now) && Date.parse(c.validTo) >= now)
    .sort((a, b) => (b.discountType === 'percentage' ? b.discountValue : 0) - (a.discountType === 'percentage' ? a.discountValue : 0))[0];
  if (!coupon) return null;
  const name = `${coupon.title || ''} ${coupon.code}`;
  const christmas = /christmas|xmas/i.test(name);
  const festive = !christmas && /diwali|deepawali|dussehra|dussera|festive|navratri|holi/i.test(name);
  const off = coupon.discountType === 'percentage' ? `${coupon.discountValue}% OFF` : `₹${coupon.discountValue} OFF`;
  const allCourses = (coupon.appliesTo || ['all']).includes('all');
  const left = Date.parse(coupon.validTo) - now;
  const endingSoon = left < 48 * 60 * 60 * 1000;
  const hoursLeft = Math.max(1, Math.ceil(left / 3600000));
  const endDate = new Date(coupon.validTo).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
  const endLine = christmas ? `Offer ends ${formatExpiry(coupon.validTo)}`
    : endingSoon ? `Ends in ${hoursLeft >= 24 ? `${Math.floor(hoursLeft / 24)} day ${hoursLeft % 24} hrs` : `${hoursLeft} hrs`}`
    : `Offer ends ${endDate}`;
  const byId = new Map(courses.map(c => [c.id, c]));
  const examples = [...EXAMPLES.map(id => byId.get(id)), ...courses]
    .filter(c => c && c.priceNumeric > 0 && (allCourses || (coupon.appliesTo || []).includes(c.id)))
    .filter((c, i, list) => list.findIndex(x => x.id === c.id) === i).slice(0, 3)
    .map(c => ({ ...c, offerPrice: offerPrice(coupon, c.priceNumeric), shortName: c.id === 'complete-typing-course'
      ? 'Complete Typing Course' : c.id === 'all-courses-access' ? 'All Courses Access' : c.title.replace(/\s*Typing Course$/i, ' Course') }));
  return { coupon, christmas, festive, celebration: celebrationFor(coupon, now), off, allCourses, endingSoon, endLine, examples };
}

module.exports = { courseOffer, offerPrice };
