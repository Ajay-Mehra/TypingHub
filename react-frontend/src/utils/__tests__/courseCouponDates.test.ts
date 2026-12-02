import { courseCouponDateRange, formatCourseCouponExpiry, todayInIndia } from '../courseCouponDates';

test('coupon date controls switch to the next date at midnight in India', () => {
  expect(todayInIndia(Date.parse('2026-12-01T18:29:59.999Z'))).toBe('2026-12-01');
  expect(todayInIndia(Date.parse('2026-12-01T18:30:00.000Z'))).toBe('2026-12-02');
});

test('a coupon includes every millisecond of the selected expiry day in India', () => {
  const { validFrom, validTo } = courseCouponDateRange('2026-12-25', '2026-12-25');
  expect(new Date(validFrom).toISOString()).toBe('2026-12-24T18:30:00.000Z');
  expect(new Date(validTo).toISOString()).toBe('2026-12-25T18:29:59.999Z');
  expect(Date.parse(validTo) + 1 - Date.parse(validFrom)).toBe(24 * 60 * 60 * 1000);
  expect(formatCourseCouponExpiry(validTo)).toMatch(/^25 Dec at 11:59\s*pm IST$/i);
});
