import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { upPoliceData } from '../../data/examData/upPoliceData';
import { coursePassageTotal } from '../../utils/coursePassages';

const UPPoliceCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="up-police"
      testName="UP Police ASI / Clerk Mock Test"
      timeLimit={900}
      passageCategory="UP Police Course"
      hindiMinWpm={25}
      hindiLayout="inscript"
      qualificationCriteria={{
        minWpm: 30,
        minAccuracy: 85
      }}
      examData={upPoliceData}
      seoTitle="UP Police ASI / Clerk Typing Course 2026 — 300+ Hindi (Inscript) & English Tests | TypingHub"
      seoDescription={`UP Police typing course with ${coursePassageTotal('up-police')} premium English and Hindi passages, timed sessions and error reports. Computer Operator and Clerk rules differ; check the notice.`}
      canonicalPath="/courses/up-police"
    />
  );
};

export default UPPoliceCourse;
