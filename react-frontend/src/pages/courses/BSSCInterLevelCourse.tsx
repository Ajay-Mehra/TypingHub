import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { bsscInterLevelData } from '../../data/examData/bsscInterLevelData';
import { coursePassageTotal } from '../../utils/coursePassages';

const BSSCInterLevelCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="bssc-inter-level"
      testName="BSSC Inter Level Mock Test"
      timeLimit={600}
      passageCategory="BSSC Inter Level Course"
      hindiMinWpm={30}
      qualificationCriteria={{
        minWpm: 40,
        minAccuracy: 90
      }}
      examData={bsscInterLevelData}
      seoTitle="BSSC Inter Level Typing Course 2026 — Hindi & English 300+ Practice Mocks | TypingHub"
      seoDescription={`BSSC 2nd Inter Level typing course for LDC and clerk posts with ${coursePassageTotal('bssc-inter-level')} premium Hindi and English passages in 10-minute sessions, with speed and error reports.`}
      canonicalPath="/courses/bssc-inter-level"
    />
  );
};

export default BSSCInterLevelCourse;
