import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { bombayHighCourtData } from '../../data/examData/bombayHighCourtData';
import { coursePassageTotal } from '../../utils/coursePassages';
import { bombayClerkPractice } from '../../data/courtPracticePresets';

const BombayHighCourtCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="bombay-high-court"
      testName="Bombay High Court Mock Test"
      passageCategory="Bombay High Court Course"
      {...bombayClerkPractice}
      hideDurationSelector
      examData={bombayHighCourtData}
      seoTitle="Bombay High Court Typing Course 2026 — 200+ Legal Clerk Mock Tests | TypingHub"
      seoDescription={`Bombay High Court clerk typing course with ${coursePassageTotal('bombay-high-court')} premium English legal passages for 10-minute timed practice, with speed and error reports. Check your notice.`}
      canonicalPath="/courses/bombay-high-court"
    />
  );
};

export default BombayHighCourtCourse;
