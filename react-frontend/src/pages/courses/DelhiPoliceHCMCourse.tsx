import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { delhiPoliceHcmData } from '../../data/examData/delhiPoliceHcmData';

const DelhiPoliceHCMCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="delhi-police-hcm"
      testName="Delhi Police Head Constable Ministerial Mock Test"
      timeLimit={600}
      passageCategory="Delhi Police HCM Course"
      qualificationCriteria={{
        minWpm: 30,
        minAccuracy: 90
      }}
      examData={delhiPoliceHcmData}
      seoTitle="Delhi Police HCM Typing Course & Mock Tests — TypingHub"
      seoDescription="Independent Delhi Police Head Constable Ministerial typing preparation with timed passages and speed reports. Consult the current recruitment instructions."
      canonicalPath="/courses/delhi-police-hcm"
    />
  );
};

export default DelhiPoliceHCMCourse;
