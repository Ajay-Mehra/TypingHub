import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { hpCourtClerkData } from '../../data/examData/hpCourtClerkData';
import { coursePassageTotal } from '../../utils/coursePassages';
import { hpClerkPractice } from '../../data/courtPracticePresets';

const HPCourtClerkCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="hp-court-clerk"
      testName="HP Court Clerk Mock Test"
      passageCategory="HP Court Clerk Course"
      {...hpClerkPractice}
      hideDurationSelector
      examData={hpCourtClerkData}
      seoTitle="HP Court Clerk Typing Course 2026 — Hindi & English 300+ Speed Mocks | TypingHub"
      seoDescription={`HP District Court Clerk typing course with ${coursePassageTotal('hp-court-clerk')} premium English and Hindi passages. Practise 30 WPM English and 25 WPM Hindi (Kruti Dev 10) in 10 minutes per language.`}
      canonicalPath="/courses/hp-court-clerk"
    />
  );
};

export default HPCourtClerkCourse;
