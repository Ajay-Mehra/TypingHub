import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { hpCourtClerkData } from '../../data/examData/hpCourtClerkData';
import { coursePassageTotal } from '../../utils/coursePassages';

const HPCourtClerkCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="hp-court-clerk"
      testName="HP Court Clerk Mock Test"
      timeLimit={600}
      passageCategory="HP Court Clerk Course"
      hindiMinWpm={25}
      hindiLayout="krutidev"
      qualificationCriteria={{
        minWpm: 30,
        minAccuracy: 90
      }}
      examData={hpCourtClerkData}
      seoTitle="HP Court Clerk Typing Course 2026 — Hindi & English 300+ Speed Mocks | TypingHub"
      seoDescription={`HP District Court Clerk typing course with ${coursePassageTotal('hp-court-clerk')} premium English and Hindi legal passages toward 30 WPM in 10 minutes within the 10% mistake limit, with error reports.`}
      canonicalPath="/courses/hp-court-clerk"
    />
  );
};

export default HPCourtClerkCourse;
