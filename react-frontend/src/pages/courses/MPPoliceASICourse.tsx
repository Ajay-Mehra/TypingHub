import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { mpPoliceAsiData } from '../../data/examData/mpPoliceAsiData';

const MPPoliceASICourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="mp-police-asi"
      testName="MP Police ASI Mock Test"
      timeLimit={1800}
      passageCategory="MP Police ASI Course"
      hindiMinWpm={20}
      hindiLayout="remington"
      defaultLanguage="hindi"
      qualificationCriteria={{
        minWpm: 20,
        minAccuracy: 90
      }}
      examData={mpPoliceAsiData}
      seoTitle="MP Police ASI Hindi Typing Course 2026 — 100+ MPESB Practice Passages | TypingHub"
      seoDescription="MP Police ASI (Ministerial) typing course with 100+ premium Hindi passages for 30-minute Hindi sessions, with speed and error reports. Check the MPESB notice for the rules."
      canonicalPath="/courses/mp-police-asi"
    />
  );
};

export default MPPoliceASICourse;
