import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { rrbNtpcData } from '../../data/examData/rrbNtpcData';

const RRBNTPCCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="rrb-ntpc"
      testName="RRB-NTPC CBTST Mock Test"
      timeLimit={600}
      passageCategory="RRB NTPC Course"
      qualificationCriteria={{
        minWpm: 30,
        minAccuracy: 95
      }}
      examData={rrbNtpcData}
      seoTitle="RRB NTPC Typing Course & CBTST Mock Tests — TypingHub"
      seoDescription="Official Railway RRB NTPC CBTST typing skill course with 30 WPM English / 25 WPM Hindi real exam software simulation."
      canonicalPath="/courses/rrb-ntpc"
    />
  );
};

export default RRBNTPCCourse;
