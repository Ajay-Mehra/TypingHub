import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { discountPercent, formatAccessPeriod, getCatalogPrice, getCourseRoute } from '../../utils/coursePlans';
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
}

const CourseCard: React.FC<CourseCardProps> = ({
  course,
  isPurchased = false,
  progress,
  enrolledDate,
  expiryDate,
  onAction,
}) => {
  const navigate = useNavigate();

  const getCoursePath = (courseId: string) => getCourseRoute(courseId);

  const handleCardClick = () => {
    const path = getCoursePath(course.id);
    navigate(path);
  };
  // Calculate remaining validity text
  const getValidityText = () => {
    if (!expiryDate) {
      return 'Unlocked';
    }

    const endDate = new Date(expiryDate);
    const startDate = enrolledDate ? new Date(enrolledDate) : null;

    if (startDate && !Number.isNaN(startDate.getTime())) {
      const diffYears = endDate.getFullYear() - startDate.getFullYear();
      if (diffYears >= 5) {
        return 'Lifetime Access';
      }
    }

    const formatDate = (date: Date) => {
      return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: '2-digit'
      });
    };

    if (startDate && !Number.isNaN(startDate.getTime())) {
      return `${formatDate(startDate)} - ${formatDate(endDate)}`;
    }

    return `Expires ${formatDate(endDate)}`;
  };

  // Check if course is expired
  const isExpired = () => {
    if (!expiryDate) return false;
    const expiry = new Date(expiryDate);
    const today = new Date();
    return expiry < today;
  };

  const expired = isExpired();
  const catalogSell = getCatalogPrice(course);
  const parsedSell = Number(String(course.price || '').replace(/[^\d.]/g, ''));
  const sellPrice = catalogSell > 0 ? catalogSell : parsedSell;
  const mrp = Number(course.originalPrice ?? sellPrice);
  const off = discountPercent(mrp, sellPrice);
  const saved = mrp > sellPrice ? mrp - sellPrice : 0;
  const showPrice = !isPurchased || expired;
  const accessMonths = Number(course.validityMonths) || 0;
  const showRibbon = Boolean(course.featured) && !isPurchased;

  return (
    <div
      className={`course-card${expired ? ' course-card--expired' : ''}${showRibbon ? ' course-card--featured' : ''}`}
      style={{ '--card-color': course.color } as React.CSSProperties}
      onClick={handleCardClick}
    >
      {showRibbon && <span className="course-card__ribbon">⭐ Best Value</span>}
      {showPrice && !expired && accessMonths > 0 && (
        <span className="course-card__access">{formatAccessPeriod(accessMonths)} access</span>
      )}

      {/* Icon */}
      <div className="course-card__icon">
        <FontAwesomeIcon icon={course.icon} />
      </div>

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
        {showPrice ? (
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
          <span className="course-card__validity" style={{ color: '#16a34a', fontWeight: 700 }}>
            {getValidityText()}
          </span>
        )}

        {/* Action button */}
        <button
          className={`course-card__btn${isPurchased && !expired ? ' course-card__btn--purchased' : ''}${expired ? ' course-card__btn--renew' : ''}`}
          onClick={e => {
            e.stopPropagation();
            onAction(course);
          }}
        >
          {expired ? '🔄 Renew' : isPurchased ? '▶ Go to Course' : 'Enroll Now'}
        </button>
      </div>
    </div>
  );
};

export default CourseCard;
