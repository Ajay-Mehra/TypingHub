import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Course } from '../../data/coursesData';
import './CourseCard.css';

interface CourseCardProps {
  course: Course;
  /** true = user has already bought this course */
  isPurchased?: boolean;
  /** progress 0–100, shown only in My Courses view */
  progress?: number;
  /** enrolledDate string, shown only in My Courses view */
  enrolledDate?: string;
  /** called when the action button is clicked */
  onAction: (course: Course) => void;
}

const CourseCard: React.FC<CourseCardProps> = ({
  course,
  isPurchased = false,
  progress,
  enrolledDate,
  onAction,
}) => {
  return (
    <div
      className="course-card"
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
        {/* Price OR enrolled date */}
        {enrolledDate ? (
          <span className="course-card__enrolled-date">
            {new Date(enrolledDate).toLocaleDateString('en-IN', {
              month: 'short',
              year: 'numeric',
            })}
          </span>
        ) : (
          <span className="course-card__price">{course.price}</span>
        )}

        {/* Action button */}
        <button
          className={`course-card__btn${isPurchased ? ' course-card__btn--purchased' : ''}`}
          onClick={e => {
            e.stopPropagation();
            onAction(course);
          }}
        >
          {isPurchased ? '▶ Continue' : 'Enroll Now'}
        </button>
      </div>
    </div>
  );
};

export default CourseCard;
