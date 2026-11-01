import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { sscChslData } from '../../data/examData/sscChslData';
import { coursePassageTotal } from '../../utils/coursePassages';
import { SSC_CHSL_EVALUATION, SSC_CHSL_PRACTICE_CRITERIA } from '../../utils/sscChslPractice';

const SSCCHSLCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="ssc-chsl"
      testName="SSC-CHSL Mock Test"
      timeLimit={600}
      passageCategory="SSC CHSL Course"
      hindiMinWpm={30}
      qualificationCriteria={SSC_CHSL_PRACTICE_CRITERIA}
      evaluation={SSC_CHSL_EVALUATION}
      examData={sscChslData}
      seoTitle="SSC CHSL Typing Course 2026 — 35 WPM English & 30 WPM Hindi (300+ Passages) | TypingHub"
      seoDescription={`SSC CHSL LDC/JSA typing course: ${coursePassageTotal('ssc-chsl')} premium English and Hindi passages, Easy to Hard practice, 35 WPM English / 30 WPM Hindi targets and a 10-minute timer with practice reports.`}
      canonicalPath="/courses/ssc-chsl"
    />
  );
};

export default SSCCHSLCourse;
