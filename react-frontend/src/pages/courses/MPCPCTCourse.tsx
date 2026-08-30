import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { mpCpctData } from '../../data/examData/mpCpctData';

const MPCPCTCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="mp-cpct"
      testName="MP CPCT Mock Test"
      timeLimit={900}
      passageCategory="MP CPCT Course"
      qualificationCriteria={{
        minWpm: 30,
        minAccuracy: 85
      }}
      examData={mpCpctData}
      seoTitle="MP CPCT Typing Course & Score Card Practice — TypingHub"
      seoDescription="Official MP CPCT Computer Proficiency Certification Test practice course with English & Remington GAIL Hindi typing tests."
      canonicalPath="/courses/mp-cpct"
    />
  );
};

export default MPCPCTCourse;
