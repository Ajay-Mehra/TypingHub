import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { emrsJsaData } from '../../data/examData/emrsJsaData';
import { emrsJsaPracticePreset } from '../../data/nextExamPracticePresets';
import { coursePassageTotal } from '../../utils/coursePassages';

const EMRSJSACourse: React.FC = () => {
  return (
    <CoursePageLayout
      {...emrsJsaPracticePreset}
      courseId="emrs-jsa"
      testName="EMRS JSA Mock Test"
      passageCategory="EMRS JSA Course"
      hideDurationSelector={true}
      examData={emrsJsaData}
      seoTitle="EMRS JSA Typing Course 2026 — 35 WPM Hindi & English 300+ Practice Mocks | TypingHub"
      seoDescription={`EMRS (NESTS) Junior Secretariat Assistant typing course with ${coursePassageTotal('emrs-jsa')} premium English and Hindi passages toward 35 WPM English on computer, with timed practice and error reports.`}
      canonicalPath="/courses/emrs-jsa"
    />
  );
};

export default EMRSJSACourse;
