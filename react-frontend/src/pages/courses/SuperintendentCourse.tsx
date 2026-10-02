import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { superintendentData } from '../../data/examData/superintendentData';

const SuperintendentCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="superintendent"
      testName="Superintendent Mock Test"
      timeLimit={600}
      passageCategory="Superintendent Course"
      qualificationCriteria={{
        minWpm: 35,
        minAccuracy: 90
      }}
      examData={superintendentData}
      seoTitle="Superintendent Typing Course & Mock Tests — TypingHub"
      seoDescription="Superintendent typing course with 100+ premium administrative passages, 10-minute timed practice and accuracy reports. Requirements depend on the department."
      canonicalPath="/courses/superintendent"
    />
  );
};

export default SuperintendentCourse;
