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
      seoDescription="Official UP Police typing test course for ASI Clerk, Accounts & Confidential posts with 30 WPM English / 25 WPM Hindi Unicode InScript."
      canonicalPath="/courses/up-police"
    />
  );
};

export default UPPoliceCourse;
