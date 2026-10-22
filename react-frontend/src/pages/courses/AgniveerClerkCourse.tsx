import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { agniveerClerkData } from '../../data/examData/agniveerClerkData';
import { coursePassageTotal } from '../../utils/coursePassages';

const AgniveerClerkCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="agniveer-clerk"
      testName="Agniveer Clerk Mock Test"
      timeLimit={600}
      passageCategory="Agniveer Clerk Course"
      qualificationCriteria={{
        minWpm: 30,
        minAccuracy: 90
      }}
      examData={agniveerClerkData}
      seoTitle="Agniveer Clerk Typing Course 2026 — 200+ Mock Tests & Speed Practice | TypingHub"
      seoDescription={`Indian Army Agniveer Clerk / Store Keeper Technical typing course with ${coursePassageTotal('agniveer-clerk')} premium English passages for 30 WPM practice, with speed and error reports.`}
      canonicalPath="/courses/agniveer-clerk"
    />
  );
};

export default AgniveerClerkCourse;
