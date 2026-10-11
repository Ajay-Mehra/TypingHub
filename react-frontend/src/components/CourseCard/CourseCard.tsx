import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { discountPercent, formatAccessPeriod, getCatalogPrice, getCourseRoute, getOwnedCourseRoute } from '../../utils/coursePlans';
import ExamCardArt from '../common/ExamCardArt';
import { artForCourse } from '../../data/examCardArt';
import './CourseCard.css';

export interface Course {
  id: string;
  title: string;
  description: string;
  price: string;
  category: string;
  color: string;
  icon?: any;
  validityMonths?: number;
  originalPrice?: number;
  priceNumeric?: number;
  discountedPrice?: number;
  /** Admin "Featured Plan" flag: shows the Best Value ribbon */
  featured?: boolean;
}

interface CourseCardProps {
  course: Course;
  /** true = user has already bought this course */
  isPurchased?: boolean;
  /** progress 0–100, shown only in My Courses view */
  progress?: number;
  /** enrolledDate string, shown only in My Courses view */
  enrolledDate?: string;
  /** validityMonths number, shown only in My Courses view */
  validityMonths?: number;
  /** expiryDate ISO string, shown only in My Courses view */
  expiryDate?: string | null;
  /** called when the action button is clicked */
  onAction: (course: Course) => void;
  /** Purchases are still loading: show neither a price nor "Enroll Now". */
  loading?: boolean;
  /** Access comes from the All Courses Access pass (expiryDate is the pass's). */
  viaPass?: boolean;
}

const CourseCard: React.FC<CourseCardProps> = ({
  course,
  isPurchased = false,
  progress,
  enrolledDate,
  expiryDate,
  onAction,
  loading = false,
  viaPass = false,
}) => {
  const navigate = useNavigate();

  // Owners of the pass go to My Courses (the pass's catalog link is the sales page).
  const getCoursePath = (courseId: string) => (isPurchased && !isExpired() ? getOwnedCourseRoute(courseId) : getCourseRoute(courseId));

  const handleCardClick = () => {
    const path = getCoursePath(course.id);
    navigate(path);
  };
  // Validity of a purchase: a short label plus the full from–to dates. The
  // dates used to share one ellipsised pill, which cut off the end date.
  const getValidity = (): { label: string; from?: string; to?: string } => {
    if (!expiryDate) {
      return { label: 'Unlocked' };
    }

    const endDate = new Date(expiryDate);
    const startDate = enrolledDate ? new Date(enrolledDate) : null;
    const hasStart = Boolean(startDate && !Number.isNaN(startDate.getTime()));

    if (hasStart && endDate.getFullYear() - startDate!.getFullYear() >= 5) {
      return { label: 'Lifetime Access' };
    }

    // "6 Aug 2027". Spelled out so every browser shows "Sep", not "Sept".
    const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formatDate = (date: Date) => `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;

    return hasStart
      ? { label: 'Valid', from: formatDate(startDate!), to: formatDate(endDate) }
      : { label: 'Valid till', to: formatDate(endDate) };
  };
  const validity = getValidity();

  // Check if course is expired
  function isExpired() {
    if (!expiryDate) return false;
    const expiry = new Date(expiryDate);
    const today = new Date();
    return expiry < today;
  }

  const expired = isExpired();
  const catalogSell = getCatalogPrice(course);
  const parsedSell = Number(String(course.price || '').replace(/[^\d.]/g, ''));
  const sellPrice = catalogSell > 0 ? catalogSell : parsedSell;
  const mrp = Number(course.originalPrice ?? sellPrice);
  const off = discountPercent(mrp, sellPrice);
  const saved = mrp > sellPrice ? mrp - sellPrice : 0;
  const showPrice = !loading && (!isPurchased || expired);
  const accessMonths = Number(course.validityMonths) || 0;
  const showRibbon = Boolean(course.featured) && !isPurchased && !loading;

  return (
    <div
      className={`course-card has-exam-art${expired ? ' course-card--expired' : ''}${showRibbon ? ' course-card--featured' : ''}`}
      style={{ '--card-color': course.color } as React.CSSProperties}
      onClick={handleCardClick}
    >
      <ExamCardArt scene={artForCourse(course.id)} />
      {showRibbon && <span className="course-card__ribbon">⭐ Best Value</span>}
      {showPrice && !expired && accessMonths > 0 && (
        <span className="course-card__access">{formatAccessPeriod(accessMonths)} access</span>
      )}

      {/* Content */}
      <div className="course-card__content">
        {/* A real link, so crawlers reach every course page; the card click
            and the buy button keep working as before. */}
        <h5 className="course-card__title">
          <Link to={getCoursePath(course.id)} className="course-card__title-link" onClick={e => e.stopPropagation()}>
            {course.title}
          </Link>
        </h5>
        <p className="course-card__desc">{course.description}</p>

        {/* Progress — shown in My Courses view */}
        {progress !== undefined && (
          <div className="course-card__progress-wrap">
            <div className="course-card__progress-track">
              <div
                className="course-card__progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="course-card__progress-label">{progress}%</span>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="course-card__footer">
        {/* Validity OR price */}
        {loading ? (
          <div className="course-card__price-block course-card__validity-block" aria-hidden="true" />
        ) : showPrice ? (
          <div className="course-card__price-block">
            <div className="course-card__price-row">
              <span className="course-card__price">₹{sellPrice.toLocaleString('en-IN')}</span>
              {off > 0 && <span className="course-card__mrp">₹{mrp.toLocaleString('en-IN')}</span>}
              {saved > 0 && (
                <span className="course-card__save">Save ₹{saved.toLocaleString('en-IN')}</span>
              )}
            </div>
            {expired && (
              <span className="course-card__validity course-card__validity--expired">Expired</span>
            )}
          </div>
        ) : (
          <div className="course-card__price-block course-card__validity-block">
            <span className="course-card__validity">{viaPass ? 'Included in All Access' : validity.label}</span>
            {viaPass && validity.to ? (
              <span className="course-card__validity-dates"><span>{`until ${validity.to}`}</span></span>
            ) : validity.to && (
              <span className="course-card__validity-dates">
                {validity.from && <span>{`${validity.from} –`}</span>}
                {' '}
                <span>{validity.to}</span>
              </span>
            )}
          </div>
        )}

        {/* Action button */}
        <button
          className={`course-card__btn${isPurchased && !expired ? ' course-card__btn--purchased' : ''}${expired ? ' course-card__btn--renew' : ''}`}
          disabled={loading}
          onClick={e => {
            e.stopPropagation();
            if (loading) return;
            onAction(course);
          }}
        >
          {loading ? 'Loading…' : expired ? '🔄 Renew' : isPurchased ? '▶ Go to Course' : 'Enroll Now'}
        </button>
      </div>
    </div>
  );
};

export default CourseCard;
