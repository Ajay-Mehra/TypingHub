import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { aiimsCrcData } from '../../data/examData/aiimsCrcData';
import { aiimsCrcPracticePreset } from '../../data/nextExamPracticePresets';
import { coursePassageTotal } from '../../utils/coursePassages';

const AIIMSCRCCourse: React.FC = () => {
  return (
    <CoursePageLayout
      {...aiimsCrcPracticePreset}
      courseId="aiims-crc"
      testName="AIIMS CRE Mock Test"
      passageCategory="AIIMS CRC Course"
      hideDurationSelector={true}
      examData={aiimsCrcData}
      seoTitle="AIIMS CRE-5 Typing Course — English & Hindi Practice | TypingHub"
      seoDescription={`AIIMS CRE-5 typing course with ${coursePassageTotal('aiims-crc')} distinct English and Hindi reading and office-practice passages, 15-minute clerical and DEO targets, and diagnostic reports.`}
      canonicalPath="/courses/aiims-crc"
    />
  );
};

export default AIIMSCRCCourse;
