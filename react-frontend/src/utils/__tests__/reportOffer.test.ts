/// <reference types="jest" />
import { couponDiscount, isCoursePath, loadReportOffer, offerCourseFor, reportRecommendation, resetReportOfferCache, shortDate } from '../reportOffer';
import { freeTestForCourse } from '../examCourseMap';
import { courseService } from '../../services/courseService';

jest.mock('../../services/courseService', () => ({
  __esModule: true,
  courseService: { getAllCourses: jest.fn(), getActiveCoupons: jest.fn() },
}));

const svc = courseService as unknown as { getAllCourses: jest.Mock; getActiveCoupons: jest.Mock };
const NOW = new Date('2026-10-13T10:00:00Z').getTime();

beforeEach(() => {
  resetReportOfferCache();
  svc.getAllCourses.mockResolvedValue([
    { courseId: 'ssc-chsl', title: 'SSC CHSL Typing Course', discountedPrice: 149, isActive: true },
    { courseId: 'complete-typing-course', title: 'Complete Typing Course', discountedPrice: 199, isActive: true },
  ]);
  svc.getActiveCoupons.mockResolvedValue([]);
});

test('rounds a percentage coupon like the server order', () => {
  expect(couponDiscount(149, { discountType: 'percentage', discountValue: 50 })).toBe(75);
  expect(couponDiscount(199, { discountType: 'percentage', discountValue: 50 })).toBe(100);
  expect(couponDiscount(99, { discountType: 'flat', discountValue: 500 })).toBe(99);
});

test('the report respects the inclusive IST end of Christmas and ignores malformed dates', async () => {
  const validTo = '2026-12-25T18:29:59.999Z';
  svc.getActiveCoupons.mockResolvedValue([
    { code: 'BAD', discountType: 'percentage', discountValue: 90, validTo: 'invalid' },
    { code: 'XMAS15', discountType: 'percentage', discountValue: 15, validTo },
  ]);
  expect(shortDate('2026-12-24T18:30:00Z')).toBe('25 Dec');
  expect(await loadReportOffer('ssc-chsl', Date.parse(validTo))).toMatchObject({ finalPrice: 127, coupon: { code: 'XMAS15' } });
  expect(await loadReportOffer('ssc-chsl', Date.parse(validTo) + 1)).toMatchObject({ finalPrice: 149, coupon: null });
});

test('free exam tests suggest their course; other pages the Complete Typing Course; course pages none', () => {
  expect(offerCourseFor('/cpct-hindi-typing-test')).toBe('mp-cpct');
  expect(offerCourseFor('/mp-cpct-test')).toBe('mp-cpct');
  expect(freeTestForCourse('mp-cpct')).toBe('/mp-cpct-test');
  expect(offerCourseFor('/ssc-chsl-test')).toBe('ssc-chsl');
  expect(offerCourseFor('/kruti-dev-typing-test')).toBe('complete-typing-course');
  expect(isCoursePath('/courses/ssc-chsl')).toBe(true);
  expect(isCoursePath('/typing-course')).toBe(true);
  expect(isCoursePath('/ssc-chsl-test')).toBe(false);
});

test.each([
  ['/cpct-hindi-typing-test', 'MP CPCT', '15-minute'],
  ['/district-court-test', 'District Court', 'legal passages'],
  ['/wbpsc-clerkship-test', 'WBPSC Clerkship', '20 WPM'],
])('keeps the report offer specific to %s', (route, course, detail) => {
  const result = reportRecommendation({
    courseId: offerCourseFor(route), testName: course, unmetCriteria: ['Speed'],
    summary: { isQualified: false, netWpm: 15, characterAccuracy: 98 } as Parameters<typeof reportRecommendation>[0]['summary'],
  });
  expect(result.text).toContain(detail);
  expect(result.text).toContain('Speed');
  expect(result.ctaLabel).toContain(course);
});

test('applies the best live coupon and ignores expired ones', async () => {
  svc.getActiveCoupons.mockResolvedValue([
    { code: 'OLD90', title: 'Old', discountType: 'percentage', discountValue: 90, validTo: '2026-10-01T00:00:00Z' },
    { code: 'DIWALI50', title: 'Diwali Offer', discountType: 'percentage', discountValue: 50, validTo: '2026-11-15T18:29:59Z' },
    { code: 'FLAT10', title: 'Flat', discountType: 'flat', discountValue: 10, validTo: '2026-12-01T00:00:00Z' },
  ]);
  const offer = await loadReportOffer('ssc-chsl', NOW);
  expect(offer).toMatchObject({ price: 149, finalPrice: 74, coupon: { code: 'DIWALI50', label: '50% off' } });
});

test('no coupon: plain price; unknown course: no card', async () => {
  expect(await loadReportOffer('complete-typing-course', NOW)).toMatchObject({ price: 199, finalPrice: 199, coupon: null });
  expect(await loadReportOffer('nope', NOW)).toBeNull();
});
