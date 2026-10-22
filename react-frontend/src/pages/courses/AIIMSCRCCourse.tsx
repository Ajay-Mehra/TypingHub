import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { aiimsCrcData } from '../../data/examData/aiimsCrcData';
import { coursePassageTotal } from '../../utils/coursePassages';

const AIIMSCRCCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="aiims-crc"
      testName="AIIMS CRE Mock Test"
      timeLimit={600}
      passageCategory="AIIMS CRC Course"
      hindiMinWpm={30}
      qualificationCriteria={{
        minWpm: 35,
        minAccuracy: 90
      }}
      examData={aiimsCrcData}
      seoTitle="AIIMS CRE Typing Course 2026 — Hindi & English 300+ Medical Passages | TypingHub"
      seoDescription={`AIIMS typing course with ${coursePassageTotal('aiims-crc')} premium English and Hindi medical and office passages, timed English and Hindi sessions and error reports. Check your AIIMS notice for the rules.`}
      canonicalPath="/courses/aiims-crc"
    />
  );
};

export default AIIMSCRCCourse;
