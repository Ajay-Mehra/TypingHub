import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { rrbNtpcData } from '../../data/examData/rrbNtpcData';
import { coursePassageTotal } from '../../utils/coursePassages';

const RRBNTPCCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="rrb-ntpc"
      testName="RRB-NTPC CBTST Mock Test"
      timeLimit={600}
      passageCategory="RRB NTPC Course"
      hindiMinWpm={25}
      qualificationCriteria={{
        minWpm: 30,
        minAccuracy: 95
      }}
      // The CBTST disables Backspace (CEN 06/2024), as on the free RRB NTPC test.
      disableBackspace
      lockBackspaceSetting
      examData={rrbNtpcData}
      seoTitle="RRB NTPC Typing Course 2026 — CBTST No-Backspace Practice (300+ Tests) | TypingHub"
      seoDescription={`RRB NTPC typing course: ${coursePassageTotal('rrb-ntpc')} premium English and Hindi passages for the 10-minute CBTST (30 WPM English / 25 WPM Hindi, CEN 06/2024) with Backspace-off practice and reports.`}
      canonicalPath="/courses/rrb-ntpc"
    />
  );
};

export default RRBNTPCCourse;
