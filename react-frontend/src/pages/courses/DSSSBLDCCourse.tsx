import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { dsssbLdcData } from '../../data/examData/dsssbLdcData';
import { coursePassageTotal } from '../../utils/coursePassages';
import { dsssbLdcPracticePreset } from '../../data/dsssbLdcPracticePreset';

const DSSSBLDCCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="dsssb-ldc"
      testName="DSSSB LDC Mock Test"
      {...dsssbLdcPracticePreset}
      passageCategory="DSSSB LDC Course"
      examData={dsssbLdcData}
      seoTitle="DSSSB LDC Typing Course 2026 — 35 WPM Hindi & English 300+ Mocks | TypingHub"
      seoDescription={`DSSSB LDC and Junior Assistant typing course with ${coursePassageTotal('dsssb-ldc')} premium English and Hindi passages toward 35 WPM English in 10 minutes (Advt 05/2023), with speed and error reports.`}
      canonicalPath="/courses/dsssb-ldc"
    />
  );
};

export default DSSSBLDCCourse;
