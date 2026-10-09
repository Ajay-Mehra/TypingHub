import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { bombayHighCourtData } from '../../data/examData/bombayHighCourtData';

const BombayHighCourtCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="bombay-high-court"
      testName="Bombay High Court Mock Test"
      timeLimit={600}
      passageCategory="Bombay High Court Course"
      qualificationCriteria={{
        minWpm: 30,
        minAccuracy: 90
      }}
      examData={bombayHighCourtData}
      seoTitle="Bombay High Court Typing Course & Mock Tests — TypingHub"
      seoDescription="Bombay High Court clerk typing course with 100+ premium English legal passages for 10-minute timed practice, with speed and error reports. Check your notice."
      canonicalPath="/courses/bombay-high-court"
    />
  );
};

export default BombayHighCourtCourse;
