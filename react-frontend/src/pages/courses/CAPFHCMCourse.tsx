import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { capfHcmData } from '../../data/examData/capfHcmData';
import { coursePassageTotal } from '../../utils/coursePassages';

const CAPFHCMCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="capf-hcm"
      testName="CAPF HCM Mock Test"
      timeLimit={600}
      passageCategory="CAPF HCM Course"
      hindiMinWpm={30}
      hindiLayout="remington"
      qualificationCriteria={{
        minWpm: 35,
        minAccuracy: 95
      }}
      examData={capfHcmData}
      seoTitle="CAPF HCM Typing Course 2026 — 35 WPM English & 30 WPM Hindi (300+ Tests) | TypingHub"
      seoDescription={`CAPF Head Constable (Ministerial) typing course with ${coursePassageTotal('capf-hcm')} premium English and Hindi passages toward 35 WPM English in 10 minutes under the 5% mistake rule, with error reports.`}
      canonicalPath="/courses/capf-hcm"
    />
  );
};

export default CAPFHCMCourse;
