import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { sscChslData } from '../../data/examData/sscChslData';

const SSCCHSLCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="ssc-chsl"
      testName="SSC-CHSL Mock Test"
      timeLimit={600}
      passageCategory="SSC CHSL Course"
      qualificationCriteria={{
        minWpm: 35,
        minAccuracy: 93
      }}
      examData={sscChslData}
      seoTitle="SSC CHSL LDC/DEO Typing Course & Mock Tests — TypingHub"
      seoDescription="Official SSC CHSL typing course for LDC, JSA and DEO posts with 35 WPM English / 30 WPM Hindi speed criteria and error rules."
      canonicalPath="/courses/ssc-chsl"
    />
  );
};

export default SSCCHSLCourse;
