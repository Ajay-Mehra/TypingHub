import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { wbpscClerkshipData } from '../../data/examData/wbpscClerkshipData';
import { coursePassageTotal } from '../../utils/coursePassages';
import { wbpscClerkshipPractice } from '../../data/clerkPracticePresets';

const WBPSCClerkshipCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="wbpsc-clerkship"
      testName="WBPSC Clerkship Mock Test"
      passageCategory="WBPSC Clerkship Course"
      {...wbpscClerkshipPractice}
      hideDurationSelector
      examData={wbpscClerkshipData}
      seoTitle="WBPSC Clerkship Typing Course 2026 — 200+ Practice Passages & Mock Tests | TypingHub"
      seoDescription={`WBPSC Clerkship typing course with ${coursePassageTotal('wbpsc-clerkship')} premium passages to clear the 20 WPM English computer typing test of Advt 12/2024 accurately, with error reports.`}
      canonicalPath="/courses/wbpsc-clerkship"
    />
  );
};

export default WBPSCClerkshipCourse;
