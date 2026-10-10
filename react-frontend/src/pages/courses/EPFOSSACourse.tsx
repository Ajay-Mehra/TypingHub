import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { epfoSsaData } from '../../data/examData/epfoSsaData';

const EPFOSSACourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="epfo-ssa"
      testName="EPFO SSA Mock Test"
      timeLimit={600}
      passageCategory="EPFO SSA Course"
      hindiMinWpm={30}
      qualificationCriteria={{
        minWpm: 35,
        minAccuracy: 95
      }}
      examData={epfoSsaData}
      seoTitle="EPFO SSA Typing Course & Mock Tests — TypingHub"
      seoDescription="EPFO SSA typing course with 250+ premium English and Hindi passages toward the 2023 standard of 35 WPM English / 30 WPM Hindi, with error reports."
      canonicalPath="/courses/epfo-ssa"
    />
  );
};

export default EPFOSSACourse;
