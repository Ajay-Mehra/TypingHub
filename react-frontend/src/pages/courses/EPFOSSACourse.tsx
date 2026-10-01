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
      qualificationCriteria={{
        minWpm: 35,
        minAccuracy: 95
      }}
      examData={epfoSsaData}
      seoTitle="EPFO SSA Typing Course & Mock Tests — TypingHub"
      seoDescription="Independent EPFO SSA typing preparation with timed English and Hindi practice and error analysis. Confirm current skill-test rules in the recruitment notice."
      canonicalPath="/courses/epfo-ssa"
    />
  );
};

export default EPFOSSACourse;
