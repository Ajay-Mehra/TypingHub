import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { psssbClerkData } from '../../data/examData/psssbClerkData';
import { coursePassageTotal } from '../../utils/coursePassages';
import { psssbClerkPractice } from '../../data/clerkPracticePresets';

const PSSSBClerkCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="psssb-clerk"
      testName="PSSSB Clerk Mock Test"
      passageCategory="PSSSB Clerk Course"
      {...psssbClerkPractice}
      hideDurationSelector
      examData={psssbClerkData}
      seoTitle="PSSSB Clerk Typing Course 2026 — 200+ Speed Practice Passages | TypingHub"
      seoDescription={`PSSSB Clerk typing course with ${coursePassageTotal('psssb-clerk')} premium English passages for 10-minute timed practice toward 30 WPM, with speed and error reports. Punjabi is separate.`}
      canonicalPath="/courses/psssb-clerk"
    />
  );
};

export default PSSSBClerkCourse;
