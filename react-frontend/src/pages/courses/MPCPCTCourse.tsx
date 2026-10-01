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
      seoDescription="Independent MP CPCT typing preparation with English and Hindi practice and progress reports. TypingHub does not issue the MAPIT CPCT scorecard."
      canonicalPath="/courses/mp-cpct"
    />
  );
};

export default MPCPCTCourse;
