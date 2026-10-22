import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { wbpscClerkshipData } from '../../data/examData/wbpscClerkshipData';
import { coursePassageTotal } from '../../utils/coursePassages';

const WBPSCClerkshipCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="wbpsc-clerkship"
      testName="WBPSC Clerkship Mock Test"
      timeLimit={600}
      passageCategory="WBPSC Clerkship Course"
      qualificationCriteria={{
        minWpm: 20,
        minAccuracy: 90
      }}
      examData={wbpscClerkshipData}
      seoTitle="WBPSC Clerkship Typing Course 2026 — 200+ Practice Passages & Mock Tests | TypingHub"
      seoDescription={`WBPSC Clerkship typing course with ${coursePassageTotal('wbpsc-clerkship')} premium passages to clear the 20 WPM English computer typing test of Advt 12/2024 accurately, with error reports.`}
      canonicalPath="/courses/wbpsc-clerkship"
    />
  );
};

export default WBPSCClerkshipCourse;
