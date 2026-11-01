import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { DELHI_POLICE_HCM_PRACTICE_CRITERIA, DELHI_POLICE_HCM_EVALUATION } from '../../utils/delhiPoliceHcmPractice';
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
      qualificationCriteria={DELHI_POLICE_HCM_PRACTICE_CRITERIA}
      evaluation={DELHI_POLICE_HCM_EVALUATION}
      examData={delhiPoliceHcmData}
      seoTitle="Delhi Police HCM Typing Course — English & Hindi Practice | TypingHub"
      seoDescription={`Delhi Police HCM typing course: ${coursePassageTotal('delhi-police-hcm')} premium English and Hindi passages for the 10-minute test (30 WPM English / 25 WPM Hindi, SSC 2025 notice) with speed and error reports.`}
      canonicalPath="/courses/delhi-police-hcm"
    />
  );
};

export default DelhiPoliceHCMCourse;
