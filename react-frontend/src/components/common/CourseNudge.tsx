import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCourse } from '../../contexts/CourseContext';
import { courseForTestPath } from '../../utils/examCourseMap';
import { getCourseRoute } from '../../utils/coursePlans';
import { coursePassageSummary } from '../../utils/coursePassages';
import './CourseNudge.css';

interface CourseNudgeProps {
  netSpeed: number;
  targetWpm: number;
}

/**
 * Shown under a finished free exam test: compares the result with the page's
 * practice target and points to the matching course. Hidden on course pages,
 * on exams without a course, and for candidates who already own the course.
 */
const CourseNudge: React.FC<CourseNudgeProps> = ({ netSpeed, targetWpm }) => {
  const { pathname } = useLocation();
  const { isCoursePurchased, purchasesLoaded } = useCourse();
  const courseId = courseForTestPath(pathname);
  // Until purchases load, an owner would be shown the price of their own course.
  if (!courseId || !purchasesLoaded || isCoursePurchased(courseId)) return null;

  const net = Math.round(Number(netSpeed) || 0);
  const gap = Math.max(0, Math.round(targetWpm - net));
  const reached = gap === 0;

  return (
    <div className={`course-nudge${reached ? ' is-reached' : ''}`} role="note">
      <p className="course-nudge-title">
        {reached
          ? `You reached the ${targetWpm} WPM practice target`
          : `${gap} WPM short of the ${targetWpm} WPM practice target`}
      </p>
      <p className="course-nudge-text">
        {reached
          ? `Now hold it on passages you have not seen before. The course for this exam adds ${coursePassageSummary(courseId)}, so every attempt is fresh text.`
          : `Speed comes from typing new text every day. The course for this exam adds ${coursePassageSummary(courseId)}, so you never repeat the same paragraph.`}
      </p>
      <Link to={getCourseRoute(courseId)} className="course-nudge-link">
        See the course and price
      </Link>
    </div>
  );
};

export default CourseNudge;
