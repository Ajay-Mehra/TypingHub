import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { delhiPoliceHcmData } from '../../data/examData/delhiPoliceHcmData';
import { coursePassageTotal } from '../../utils/coursePassages';

const DelhiPoliceHCMCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="delhi-police-hcm"
      testName="Delhi Police Head Constable Ministerial Mock Test"
      timeLimit={600}
      passageCategory="Delhi Police HCM Course"
      hindiMinWpm={25}
      qualificationCriteria={{
        minWpm: 30,
        minAccuracy: 90
      }}
      examData={delhiPoliceHcmData}
      seoTitle="Delhi Police HCM Typing Course 2026 — 300+ Passages & 2000 Keystrokes Mocks | TypingHub"
      seoDescription={`Delhi Police HCM typing course: ${coursePassageTotal('delhi-police-hcm')} premium English and Hindi passages for the 10-minute test (30 WPM English / 25 WPM Hindi, SSC 2025 notice) with speed and error reports.`}
      canonicalPath="/courses/delhi-police-hcm"
    />
  );
};

export default DelhiPoliceHCMCourse;
