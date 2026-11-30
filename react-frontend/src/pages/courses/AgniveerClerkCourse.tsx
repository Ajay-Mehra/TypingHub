import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { agniveerClerkData } from '../../data/examData/agniveerClerkData';
import { coursePassageTotal } from '../../utils/coursePassages';
import { agniveerClerkPractice } from '../../data/clerkPracticePresets';

const AgniveerClerkCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="agniveer-clerk"
      testName="Agniveer Clerk Mock Test"
      passageCategory="Agniveer Clerk Course"
      {...agniveerClerkPractice}
      hideDurationSelector
      examData={agniveerClerkData}
      seoTitle="Agniveer Clerk Typing Course 2026 — 200+ Mock Tests & Speed Practice | TypingHub"
      seoDescription={`Indian Army Agniveer Clerk / Store Keeper Technical typing course with ${coursePassageTotal('agniveer-clerk')} premium English passages for 30 WPM practice, with speed and error reports.`}
      canonicalPath="/courses/agniveer-clerk"
    />
  );
};

export default AgniveerClerkCourse;
