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
      seoDescription="Official Superintendent typing exam course with administrative passages, timing controls, and accuracy evaluation."
      canonicalPath="/courses/superintendent"
    />
  );
};

export default SuperintendentCourse;
