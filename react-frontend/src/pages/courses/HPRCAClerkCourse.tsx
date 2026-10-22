import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { hprcaClerkData } from '../../data/examData/hprcaClerkData';
import { coursePassageTotal } from '../../utils/coursePassages';

const HPRCAClerkCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="hprca-clerk"
      testName="HPRCA JOA (IT) & Clerk Mock Test"
      timeLimit={600}
      passageCategory="HPRCA Clerk Course"
      hindiMinWpm={25}
      qualificationCriteria={{
        minWpm: 30,
        minAccuracy: 90
      }}
      examData={hprcaClerkData}
      seoTitle="HPRCA JOA (IT) & Clerk Typing Course 2026 — 300+ Practice Passages | TypingHub"
      seoDescription={`HPRCA Himachal JOA (IT) and Clerk typing course with ${coursePassageTotal('hprca-clerk')} premium English and Hindi passages toward 30 WPM English on computer, with timed practice and error reports.`}
      canonicalPath="/courses/hprca-clerk"
    />
  );
};

export default HPRCAClerkCourse;
