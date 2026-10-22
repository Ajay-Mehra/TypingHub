import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { csirJsaData } from '../../data/examData/csirJsaData';
import { coursePassageTotal } from '../../utils/coursePassages';

const CSIRJSACourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="csir-jsa"
      testName="CSIR JSA Mock Test"
      timeLimit={600}
      passageCategory="CSIR JSA Course"
      hindiMinWpm={30}
      qualificationCriteria={{
        minWpm: 35,
        minAccuracy: 95
      }}
      examData={csirJsaData}
      seoTitle="CSIR JSA Typing Course 2026 — 35 WPM Hindi & English 300+ Mocks | TypingHub"
      seoDescription={`CSIR Junior Secretariat Assistant typing course with ${coursePassageTotal('csir-jsa')} premium English and Hindi passages toward 35 WPM English in 10 minutes under CSIR net-speed rules, with error reports.`}
      canonicalPath="/courses/csir-jsa"
    />
  );
};

export default CSIRJSACourse;
