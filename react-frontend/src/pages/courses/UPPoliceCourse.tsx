import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { upPoliceData } from '../../data/examData/upPoliceData';

const UPPoliceCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="up-police"
      testName="UP Police ASI / Clerk Mock Test"
      timeLimit={900}
      passageCategory="UP Police Course"
      qualificationCriteria={{
        minWpm: 30,
        minAccuracy: 85
      }}
      examData={upPoliceData}
      seoTitle="UP Police ASI / Clerk Typing Course & Mock Tests — TypingHub"
      seoDescription="Independent UP Police typing preparation with timed passages and error reports. Computer Operator, Clerk and Accounts post requirements can differ."
      canonicalPath="/courses/up-police"
    />
  );
};

export default UPPoliceCourse;
