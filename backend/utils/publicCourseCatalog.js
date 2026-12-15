const Course = require('../models/Course');
const CourseCoupon = require('../models/CourseCoupon');
const cache = require('./cache');
const { presentCourse } = require('./coursePresentation');

// Shared by the public API and the landing-page HTML. These are reads only,
// using the same caches invalidated by the existing administrative operations.
async function publicCourses() {
  const cached = cache.get('courses:active');
  if (cached) return cached;
  const records = await Course.find({ isActive: true }).sort({ featured: -1, title: 1 }).lean();
  const courses = records.map(presentCourse);
  cache.set('courses:active', courses, 1800);
  return courses;
}

async function publicCoupons(rawCourseId = '', now = new Date()) {
  const courseId = /^[a-zA-Z0-9-]{1,64}$/.test(rawCourseId) ? rawCourseId : '';
  const cacheKey = `courses:coupons:active:${courseId || 'all'}`;
  // Use a new cache entry at midnight IST, even when the previous list was
  // empty. Future codes must never be returned to clients ahead of time.
  const day = Math.floor((now.getTime() + 330 * 60_000) / 86400000);
  const key = `${cacheKey}:${day}`;
  const cached = cache.get(key);
  if (cached) return cached.filter(coupon => new Date(coupon.validTo) >= now);
  const query = { isActive: true, validFrom: { $lte: now }, validTo: { $gte: now } };
  if (courseId) query.appliesTo = { $in: ['all', courseId] };
  const coupons = (await CourseCoupon.find(query)
    .select('code title discountType discountValue validFrom validTo appliesTo maxUses usedCount')
    .sort({ createdAt: -1 }).lean())
    .filter(c => !(c.maxUses > 0) || (c.usedCount || 0) < c.maxUses)
    .map(({ maxUses, usedCount, ...visible }) => visible);
  cache.set(key, coupons, 600);
  return coupons;
}

module.exports = { publicCourses, publicCoupons };
