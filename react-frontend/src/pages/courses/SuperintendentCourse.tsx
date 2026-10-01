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
      seoDescription="Superintendent typing practice with administrative passages, timed sessions and accuracy reports. Requirements depend on the recruiting department."
      canonicalPath="/courses/superintendent"
    />
  );
};

export default SuperintendentCourse;
