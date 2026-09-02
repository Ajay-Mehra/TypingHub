import React from 'react';
import { useNavigate } from 'react-router-dom';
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
  const navigate = useNavigate();

  const getCoursePath = (courseId: string) => {
    const routeMap: Record<string, string> = {
      'complete-typing-course': '/courses/complete-typing-course',
      'ssc-cgl': '/courses/ssc-cgl',
      'ssc-chsl': '/courses/ssc-chsl',
      'rrb-ntpc': '/courses/rrb-ntpc',
      'supreme-court': '/courses/junior-court-assistant',
      'junior-court-assistant': '/courses/junior-court-assistant',
      'junior-assistant': '/courses/junior-assistant',
      'superintendent': '/courses/superintendent',
      'up-police': '/courses/up-police',
      'bihar-police': '/courses/bihar-police',
      'aiims-crc': '/courses/aiims-crc',
      'allahabad-high-court': '/courses/allahabad-high-court',
      'delhi-police-hcm': '/courses/delhi-police-hcm',
      'epfo-ssa': '/courses/epfo-ssa',
      'kvs-nvs': '/courses/kvs-nvs',
      'mp-cpct': '/courses/mp-cpct',
      'banking-exam': '/courses/banking-exam',
      'banking-exams': '/courses/banking-exam'
    };
    return routeMap[courseId] || `/courses/${courseId}`;
  };

  const handleCardClick = () => {
    const path = getCoursePath(course.id);
    navigate(path);
  };
  // Calculate remaining validity text
  const getValidityText = () => {
    if (!expiryDate || !enrolledDate) {
      return validityMonths ? `${validityMonths}m validity` : 'Unlocked';
    }
    
    const startDate = new Date(enrolledDate);
    const endDate = new Date(expiryDate);
    
    // If validity is more than 5 years (like Super Admin 100 years), show "Lifetime Access"
    const diffYears = endDate.getFullYear() - startDate.getFullYear();
    if (diffYears >= 5) {
      return 'Lifetime Access';
    }

    // Format: "1 Jul 25 - 1 Jul 26"
    const formatDate = (date: Date) => {
      return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: '2-digit'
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
      onClick={handleCardClick}
    >
      {/* Icon */}
      <div className="course-card__icon">
        <FontAwesomeIcon icon={course.icon} />
      </div>

      {/* Content */}
      <div className="course-card__content">
        <h5 className="course-card__title">{course.title}</h5>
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
        {isPurchased ? (
          <span className={`course-card__validity${expired ? ' course-card__validity--expired' : ''}`} style={!expired ? { color: '#16a34a', fontWeight: 700 } : undefined}>
            {expired ? 'Expired' : (expiryDate || validityMonths ? getValidityText() : '✓ Unlocked')}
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
          {expired ? '🔄 Renew' : isPurchased ? '▶ Go to Course' : 'Enroll Now'}
        </button>
      </div>
    </div>
  );
};

export default CourseCard;
