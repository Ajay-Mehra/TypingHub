import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { aiimsCrcData } from '../../data/examData/aiimsCrcData';

const AIIMSCRCCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="aiims-crc"
      testName="AIIMS CRC Mock Test"
      timeLimit={600}
      passageCategory="AIIMS CRC Course"
      qualificationCriteria={{
        minWpm: 35,
        minAccuracy: 90
      }}
      examData={aiimsCrcData}
      seoTitle="AIIMS CRC Typing Course & Medical Terminology Passages — TypingHub"
      seoDescription="Official AIIMS CRC typing course with hospital administration & medical passages, speed tracker, and evaluation rules."
      canonicalPath="/courses/aiims-crc"
    />
  );
};

export default AIIMSCRCCourse;
