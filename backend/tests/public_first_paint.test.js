const assert = require('node:assert/strict');
const { applyCourseLandingSnapshot } = require('../utils/courseLandingHtml');
const { applyBlogArticleSnapshot } = require('../utils/blogCrawlerHtml');
const { withPublicBootstrap } = require('../../react-frontend/src/utils/publicPageBootstrap');
const { courseOffer, offerPrice } = require('../../react-frontend/src/utils/courseOffer');
const { publicCourses, publicCoupons } = require('../utils/publicCourseCatalog');
const Course = require('../models/Course');
const Coupon = require('../models/CourseCoupon');
const cache = require('../utils/cache');

const read = (html, id) => JSON.parse(html.match(new RegExp(`<script id="${id}" type="application/json">([\\s\\S]*?)<\\/script>`))[1]);
async function runPublicFirstPaintTests() {
  const now = Date.parse('2026-12-03T12:00:00Z');
  const coupon = { _id: 'public-coupon', code: 'XMAS15', title: 'Christmas', discountType: 'percentage', discountValue: 15, validTo: '2026-12-25T18:29:59.999Z', appliesTo: ['all'], usedCount: 7, maxUses: 100, internalNote: 'PRIVATE' };
  const course = { _id: 'public-course', courseId: 'all-courses-access', title: 'All Courses Access', discountedPrice: 349, isActive: true, internalNote: 'PRIVATE' };
  const shell = '<html><head></head><body><div class="tcl-offer-slot" data-course-offer-slot=""></div><template data-course-offer-end=""></template><div id="tcl-course-cards">Existing course cards</div></body></html>';
  const html = applyCourseLandingSnapshot(shell, [course], [coupon], now);
  assert.match(html, /class="tcl-festive is-christmas"/);
  assert.match(html, /<b>₹297<\/b>/);
  assert.match(html, /data-course-offer-image/);
  assert.match(html, /fetchpriority="high"/);
  assert.match(html, /Existing course cards/);
  assert.equal(offerPrice(coupon, 349), 297);
  assert.equal(offerPrice({ discountType: 'flat', discountValue: 1000 }, 349), 0);
  assert.equal(read(html, 'th-course-bootstrap').coupons[0].usedCount, undefined);
  assert.equal(read(html, 'th-course-bootstrap').coupons[0]._id, coupon._id, 'Keep the existing public checkout list key');
  assert.ok(!html.includes('PRIVATE'));
  const expired = applyCourseLandingSnapshot(html, [course], [], now + 1);
  assert.ok(!expired.includes('class="tcl-festive'));
  assert.ok(!expired.includes('data-course-offer-image'));
  assert.equal((expired.match(/id="th-course-bootstrap"/g) || []).length, 1);
  assert.equal(applyCourseLandingSnapshot('<html>Another page</html>', [course], [coupon], now), '<html>Another page</html>');
  assert.equal(courseOffer([{ ...coupon, validTo: '2026-01-01' }], [], now), null);
  const scoped = courseOffer([{ ...coupon, appliesTo: ['ssc-cgl'] }], [{ id: 'all-courses-access', title: 'All courses', priceNumeric: 349 }], now);
  assert.deepEqual(scoped.examples, []);

  // Values from editable public copy cannot break out of attributes or JSON.
  const injected = applyCourseLandingSnapshot(shell, [course], [{ ...coupon, code: '</script><script>alert(1)</script>', title: '"><img onerror=alert(1)>' }], now);
  assert.ok(!injected.includes('<script>alert(1)'));
  assert.ok(!injected.includes('<img onerror='));
  assert.equal(read(injected, 'th-course-bootstrap').coupons[0].code, '</script><script>alert(1)</script>');
  const json = withPublicBootstrap('<head></head><body></body>', 'th-test-bootstrap', { value: '</script>\u2028\u2029' });
  assert.equal(read(json, 'th-test-bootstrap').value, '</script>\u2028\u2029');
  const streamed = withPublicBootstrap('<head></head><body><script data-snapshot-runtime>start()</script></body>', 'th-test-bootstrap', { value: 1 });
  assert.ok(streamed.indexOf('id="th-test-bootstrap"') < streamed.indexOf('data-snapshot-runtime'), 'Data must precede the executable snapshot loader');
  const refreshed = withPublicBootstrap(streamed, 'th-test-bootstrap', { value: 2 });
  assert.equal(read(refreshed, 'th-test-bootstrap').value, 2);
  assert.ok(refreshed.indexOf('id="th-test-bootstrap"') < refreshed.indexOf('data-snapshot-runtime'));

  const blog = { _id: 'public-post', slug: 'public-first-paint', title: 'Public article', content: '<p>Useful public article text.</p>', image: '/uploads/blog-images/cover.jpg', createdAt: '2026-12-01', updatedAt: '2026-12-02', editorEmail: 'PRIVATE', scheduledNotes: 'PRIVATE' };
  const blogShell = '<html><head><title>Blog</title></head><body><div id="root"></div></body></html>';
  const article = applyBlogArticleSnapshot(blogShell, blog, { catalog: [{ ...blog, content: 'PRIVATE' }] });
  const data = read(article, 'th-blog-bootstrap');
  assert.equal(data.blog.slug, blog.slug);
  assert.equal(data.blog.content, blog.content);
  assert.ok(!article.includes('PRIVATE'));
  assert.equal(data.catalog[0].content, undefined);
  assert.match(article, /rel="preload" as="image" href="https:\/\/typinghub.in\/uploads\/blog-images\/cover.jpg"/);
  assert.match(article, /<img class="blog-cover-img"[^>]+alt="Public article"/);
  const updated = applyBlogArticleSnapshot(article, { ...blog, title: 'Updated public title', imageAlt: 'Chart of "gross" & net WPM' });
  assert.match(updated, /<img class="blog-cover-img"[^>]+alt="Chart of &quot;gross&quot; &amp; net WPM"/);
  const branded = applyBlogArticleSnapshot(blogShell, { ...blog, slug: 'ssc-chsl-typing-test-prep-ldc-jsa-deo', imageAlt: 'Previous upload' });
  assert.match(branded, /src="\/images\/blog-covers\/ssc-chsl-typing-test-prep-ldc-jsa-deo\.webp"/);
  assert.match(branded, /<img class="blog-cover-img"[^>]+alt="Public article"/);
  assert.equal((updated.match(/id="th-blog-bootstrap"/g) || []).length, 1);
  assert.equal((updated.match(/data-blog-cover-preload/g) || []).length, 1);

  // A request-time bank refresh must also leave data before a cached app
  // loader, not move the replacement behind it in a streamed response.
  const reference = { title: '1. Public reference', content: 'A public starting reference.', contentHash: 'reference', language: 'english', difficulty: 'easy', practiceSource: 'original-practice', internalNote: 'PRIVATE' };
  const bankShell = '<head></head><body><p class="sample-text">Old reference</p><script id="th-initial-passages" type="application/json">{}</script><script data-snapshot-runtime>start()</script></body>';
  const { withGeneralPracticeHtml } = require('../utils/generalPractice');
  const { withNormalPracticeHtml } = require('../utils/normalPractice');
  cache.set('passages:general-practice:bank', { published: false, passages: [reference] }, 60);
  cache.set('passages:normal-practice:english-typing-test', { published: false, passages: [reference] }, 60);
  try {
    for (const rendered of [await withGeneralPracticeHtml(bankShell, '/typing-test'), await withNormalPracticeHtml(bankShell, '/english-typing-test')]) {
      assert.ok(rendered.indexOf('id="th-initial-passages"') < rendered.indexOf('data-snapshot-runtime'));
      assert.equal((rendered.match(/id="th-initial-passages"/g) || []).length, 1);
      assert.equal(read(rendered, 'th-initial-passages').categories[0].passages[0].content, reference.content);
      assert.ok(!rendered.includes('PRIVATE'));
    }
  } finally { cache.invalidatePattern(/^passages:(general-practice:bank|normal-practice:english-typing-test)$/); }

  // Exercise the actual shared public query path with writes forbidden.
  const restore = [];
  const replace = (object, name, fn) => { const previous = object[name]; object[name] = fn; restore.push(() => { object[name] = previous; }); };
  let courseReads = 0, couponReads = 0, writes = 0;
  try {
    cache.invalidatePattern(/^courses:/);
    for (const model of [Course, Coupon]) {
      for (const name of ['create', 'insertMany', 'updateOne', 'updateMany', 'findOneAndUpdate', 'deleteOne', 'bulkWrite']) {
        replace(model, name, () => { writes++; throw new Error('A public read attempted a database write'); });
      }
      replace(model.prototype, 'save', () => { writes++; throw new Error('A public read attempted save'); });
    }
    replace(Course, 'find', query => {
      courseReads++;
      assert.deepEqual(query, { isActive: true });
      return { sort() { return this; }, lean: async () => [course] };
    });
    replace(Coupon, 'find', query => {
      couponReads++;
      assert.equal(query.isActive, true);
      assert.ok(query.validFrom.$lte instanceof Date);
      assert.deepEqual(query.appliesTo, { $in: ['all', 'ssc-cgl'] });
      return { select(fields) { assert.ok(!fields.includes('internalNote')); return this; }, sort() { return this; }, lean: async () => [{ ...coupon, internalNote: undefined }, { ...coupon, usedCount: 100 }] };
    });
    assert.equal((await publicCourses()).length, 1);
    await publicCourses();
    const coupons = await publicCoupons('ssc-cgl', new Date(now));
    assert.equal(coupons.length, 1);
    assert.equal(coupons[0].usedCount, undefined);
    assert.equal(coupons[0].maxUses, undefined);
    assert.equal((await publicCoupons('ssc-cgl', new Date(now + 1))).length, 1);
    assert.deepEqual({ courseReads, couponReads, writes }, { courseReads: 1, couponReads: 1, writes: 0 });

    const yearEnd = { ...coupon, title: '2026 Year-End Sale', code: 'LAST', discountValue: 50,
      validFrom: '2026-12-25T18:30:00.000Z', validTo: '2026-12-31T18:29:59.999Z' };
    const newYear = { ...coupon, title: 'New Year 2027 Flash Sale', code: 'FIRST', discountValue: 90,
      validFrom: '2026-12-31T18:30:00.000Z', validTo: '2027-01-01T18:29:59.999Z' };
    const scheduled = [coupon, yearEnd, newYear];
    replace(Coupon, 'find', query => {
      const rows = scheduled.filter(c => (!c.validFrom || Date.parse(c.validFrom) <= +query.validFrom.$lte)
        && Date.parse(c.validTo) >= +query.validTo.$gte);
      return { select() { return this; }, sort() { return this; }, lean: async () => rows };
    });
    // No cache flush or simulated waiting between these calls.
    for (const [stamp, expected] of [
      [Date.parse(coupon.validTo), coupon], [Date.parse(yearEnd.validFrom), yearEnd],
      [Date.parse(yearEnd.validTo), yearEnd], [Date.parse(newYear.validFrom), newYear],
      [Date.parse(newYear.validTo), newYear], [Date.parse(newYear.validTo) + 1, null]
    ]) {
      const active = await publicCoupons('ssc-cgl', new Date(stamp));
      assert.deepEqual(active.map(c => c.code), expected ? [expected.code] : []);
      const snapshot = applyCourseLandingSnapshot(shell, [course], scheduled, stamp);
      assert.deepEqual(read(snapshot, 'th-course-bootstrap').coupons.map(c => c.code), active.map(c => c.code));
      assert.equal(snapshot.includes('class="sale-ticket'), expected === yearEnd || expected === newYear);
      assert.equal(snapshot.includes('sale-night'), expected === newYear);
      if (expected === yearEnd || expected === newYear) {
        assert.ok(!snapshot.includes('Choose your course'));
        assert.ok(snapshot.includes(expected === yearEnd ? '26 – 31 Dec 2026 · Ends 11:59 PM' : '1 Jan 2027 only · 24 hours · Ends 11:59 PM'));
      }
      assert.equal(snapshot.includes('24 hours'), expected === newYear);
      assert.equal(snapshot.includes('christmas-santa-sleigh'), expected === coupon);
      assert(!snapshot.includes('PRIVATE'));
    }
    // One continuous offer must change artwork without rotating the code.
    const combined = Object.freeze({ ...yearEnd, validFrom: '2026-12-30T18:30:00.000Z', validTo: newYear.validTo });
    const first = Date.parse(combined.validFrom);
    const second = Date.parse(newYear.validFrom);
    const last = Date.parse(combined.validTo);
    assert.equal(last + 1 - first, 48 * 3600000);
    for (const stamp of [first - 1, first, second - 1, second, last, last + 1]) {
      const html = applyCourseLandingSnapshot(shell, [course], [combined], stamp);
      const offer = courseOffer([combined], [{ id: course.courseId, title: course.title, priceNumeric: 349 }], stamp);
      if (stamp < first || stamp > last) {
        assert.equal(offer, null);
        assert.deepEqual(read(html, 'th-course-bootstrap').coupons, []);
        assert(!html.includes('sale-ticket'));
        continue;
      }
      assert.equal(offer.coupon.code, combined.code);
      assert.equal(offer.examples[0].offerPrice, 174);
      assert.equal(offer.celebration.night, stamp >= second);
      assert.equal(html.includes('sale-night'), stamp >= second);
      assert.ok(html.includes(stamp >= second ? '<strong>New Year 2027 Sale</strong>' : '<strong>2026 Year-End Sale</strong>'));
      assert.ok(html.includes('Copy coupon code LAST') && html.includes('50%'));
      assert.ok(!html.includes('24 hours') && !html.includes('90%'));
    }
    assert.equal(writes, 0);
  } finally {
    restore.reverse().forEach(fn => fn());
    cache.invalidatePattern(/^courses:/);
  }
  console.log('PASS public first-paint data, coupon pricing/expiry/scope, safe HTML/JSON, cover preload and read-only catalogue queries');
}

if (require.main === module) runPublicFirstPaintTests().then(() => process.exit(0), error => { console.error(error); process.exit(1); });
module.exports = { runPublicFirstPaintTests };
