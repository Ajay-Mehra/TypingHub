import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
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
  /** expiryDate string, shown only in My Courses view */
  expiryDate?: string;
  /** called when the action button is clicked */
  onAction: (course: Course) => void;
}

const CourseCard: React.FC<CourseCardProps> = ({
  course,
  isPurchased = false,
  progress,
  enrolledDate,
  validityMonths,
  expiryDate,
  onAction,
}) => {
  // Calculate remaining validity text
  const getValidityText = () => {
    if (!expiryDate || !enrolledDate) {
      return validityMonths ? `${validityMonths} months validity` : '';
    }
    
    const startDate = new Date(enrolledDate);
    const endDate = new Date(expiryDate);
    
    // Format: "1 Jul 2025 - 1 Jul 2026"
    const formatDate = (date: Date) => {
      return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    };
    
    return `${formatDate(startDate)} - ${formatDate(endDate)}`;
  };

  // Check if course is expired
  const isExpired = () => {
    if (!expiryDate) return false;
    const expiry = new Date(expiryDate);
    const today = new Date();
    return expiry < today;
  };

  const expired = isExpired();

  return (
    <div
      className={`course-card${expired ? ' course-card--expired' : ''}`}
      style={{ '--card-color': course.color } as React.CSSProperties}
      onClick={() => onAction(course)}
    >
      {/* Icon */}
      <div className="course-card__icon">
        <FontAwesomeIcon icon={course.icon} />
      </div>

      {/* Content */}
      <div className="course-card__content">
        <h5 className="course-card__title">{course.title}</h5>
        <p className="course-card__desc">{course.description}</p>
        <span className="course-card__badge">{course.category}</span>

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
        {isPurchased && (expiryDate || validityMonths) ? (
          <span className={`course-card__validity${expired ? ' course-card__validity--expired' : ''}`}>
            {expired ? 'Expired' : getValidityText()}
          </span>
        ) : (
          <span className="course-card__price">{course.price}</span>
        )}

        {/* Action button */}
        <button
          className={`course-card__btn${isPurchased && !expired ? ' course-card__btn--purchased' : ''}${expired ? ' course-card__btn--renew' : ''}`}
          onClick={e => {
            e.stopPropagation();
            onAction(course);
          }}
        >
          {expired ? '🔄 Renew' : isPurchased ? '▶ Continue' : 'Enroll Now'}
        </button>
      </div>
    </div>
  );
};

export default CourseCard;
