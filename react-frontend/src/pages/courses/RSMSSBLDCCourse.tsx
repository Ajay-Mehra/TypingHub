import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { rsmssbLdcData } from '../../data/examData/rsmssbLdcData';
import { coursePassageTotal } from '../../utils/coursePassages';

const RSMSSBLDCCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="rsmssb-ldc"
      testName="RSMSSB LDC Mock Test"
      timeLimit={600}
      passageCategory="RSMSSB LDC Course"
      hindiMinWpm={25}
      hindiLayout="krutidev"
      qualificationCriteria={{
        minWpm: 28,
        minAccuracy: 85
      }}
      evaluation={{ practiceTarget: true }}
      examData={rsmssbLdcData}
      seoTitle="RSMSSB LDC Typing Course 2026 — Hindi (DevLys/Kruti) & English 300+ Mocks | TypingHub"
      seoDescription={`RSSB / RSMSSB LDC typing course with ${coursePassageTotal('rsmssb-ldc')} premium English and Hindi passages for the 10-minute English speed paper, with timed practice and speed and error reports.`}
      canonicalPath="/courses/rsmssb-ldc"
    />
  );
};

export default RSMSSBLDCCourse;
