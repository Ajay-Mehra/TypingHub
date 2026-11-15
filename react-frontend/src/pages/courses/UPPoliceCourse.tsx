import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { upPoliceData } from '../../data/examData/upPoliceData';
import { upPolicePracticePreset } from '../../data/nextExamPracticePresets';
import { coursePassageTotal } from '../../utils/coursePassages';

const UPPoliceCourse: React.FC = () => {
  return (
    <CoursePageLayout
      {...upPolicePracticePreset}
      courseId="up-police"
      testName="UP Police ASI / Clerk Mock Test"
      passageCategory="UP Police Course"
      hideDurationSelector={true}
      examData={upPoliceData}
      seoTitle="UP Police ASI / Clerk Typing Course 2026 — 300+ Hindi (Inscript) & English Tests | TypingHub"
      seoDescription={`UP Police ASI Clerk/SI Confidential and Accounts typing course with ${coursePassageTotal('up-police')} premium English and Hindi passages, separate 15-minute targets and given-word accuracy. Based on the January 2026 procedure for recruitment 2023.`}
      canonicalPath="/courses/up-police"
    />
  );
};

export default UPPoliceCourse;
