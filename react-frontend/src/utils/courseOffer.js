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

function courseOffer(coupons, courses, now = Date.now()) {
  const coupon = [...coupons].filter(c => Date.parse(c.validTo) >= now)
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
  return { coupon, christmas, festive, off, allCourses, endingSoon, endLine, examples };
}

module.exports = { courseOffer, offerPrice };
