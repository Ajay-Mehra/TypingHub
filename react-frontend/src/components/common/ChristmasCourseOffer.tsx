import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { courseService } from '../../services/courseService';
import type { Coupon } from '../../services/courseService';
import { formatCourseCouponExpiry } from '../../utils/courseCouponDates';
import './ChristmasCourseOffer.css';

export const CHRISTMAS_COURSE_CODE = 'XMAS15';

type CourseOfferCoupon = Pick<Coupon, 'code' | 'discountType' | 'discountValue' | 'validTo'>;

export const ChristmasCourseArtwork = ({ className = '' }: { className?: string }) => (
  <img
    className={`th-christmas-artwork ${className}`}
    src="/images/offers/christmas-santa-sleigh.webp"
    alt="Santa Claus in a golden sleigh with presents and two reindeer"
    width={800}
    height={341}
    decoding="async"
  />
);

export function ChristmasCourseOffer({ coupon, variant, tabIndex }: {
  coupon: CourseOfferCoupon;
  variant: 'hero' | 'compact';
  tabIndex?: number;
}) {
  const discount = coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`;
  return (
    <Link
      className={`th-christmas-theme th-christmas-offer th-christmas-offer--${variant}`}
      to="/typing-course"
      tabIndex={tabIndex}
    >
      <div className="th-christmas-offer-copy">
        <strong>{discount} OFF</strong>
        <span>on paid typing courses</span>
        <span className="th-christmas-actions">
          <span className="th-christmas-code">{coupon.code}</span>
          <span className="th-christmas-cta">View offer →</span>
        </span>
        <small>{`Ends ${formatCourseCouponExpiry(coupon.validTo)}`}</small>
      </div>
      <ChristmasCourseArtwork />
    </Link>
  );
}

export function CurrentChristmasCourseOffer() {
  const [coupon, setCoupon] = useState<CourseOfferCoupon>();
  useEffect(() => {
    if (navigator.webdriver) return undefined;
    let cancelled = false;
    let expiryTimer: number | undefined;
    courseService.getActiveCoupons().then((coupons) => {
      if (cancelled) return;
      const active = coupons.find((row) => row.code === CHRISTMAS_COURSE_CODE && Date.parse(row.validTo) >= Date.now());
      if (!active) return;
      const expireAt = Date.parse(active.validTo) + 1;
      const scheduleExpiry = () => {
        const remaining = expireAt - Date.now();
        if (remaining <= 0) setCoupon(undefined);
        else expiryTimer = window.setTimeout(scheduleExpiry, Math.min(remaining, 2_147_483_647));
      };
      setCoupon(active);
      scheduleExpiry();
    }).catch(() => { /* Practice stays available without the promotion. */ });
    return () => {
      cancelled = true;
      window.clearTimeout(expiryTimer);
    };
  }, []);

  return coupon ? <ChristmasCourseOffer coupon={coupon} variant="compact" /> : null;
}
