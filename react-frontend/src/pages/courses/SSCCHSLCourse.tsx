import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { sscChslData } from '../../data/examData/sscChslData';
import { coursePassageTotal } from '../../utils/coursePassages';

const SSCCHSLCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="ssc-chsl"
      testName="SSC-CHSL Mock Test"
      timeLimit={600}
      passageCategory="SSC CHSL Course"
      hindiMinWpm={30}
      qualificationCriteria={{
        minWpm: 35,
        minAccuracy: 93
      }}
      examData={sscChslData}
      seoTitle="SSC CHSL Typing Course 2026 — 35 WPM English & 30 WPM Hindi (300+ Tests) | TypingHub"
      seoDescription={`SSC CHSL typing course: ${coursePassageTotal('ssc-chsl')} premium English and Hindi passages for LDC/JSA (35 WPM English / 30 WPM Hindi, 10 min) and DEO practice, with speed and error reports.`}
      canonicalPath="/courses/ssc-chsl"
    />
  );
};

export default SSCCHSLCourse;
