import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { allahabadHighCourtData } from '../../data/examData/allahabadHighCourtData';
import { allahabadHighCourtPracticePreset } from '../../data/nextExamPracticePresets';
import { coursePassageTotal } from '../../utils/coursePassages';

const AllahabadHighCourtCourse: React.FC = () => {
  return (
    <CoursePageLayout
      {...allahabadHighCourtPracticePreset}
      courseId="allahabad-high-court"
      testName="Allahabad High Court RO/ARO/Group C Mock Test"
      passageCategory="Allahabad High Court Course"
      hideDurationSelector={true}
      examData={allahabadHighCourtData}
      seoTitle="Allahabad High Court Typing Course — RO/ARO & Clerk (300+ Passages) | TypingHub"
      seoDescription={`Allahabad High Court course: ${coursePassageTotal('allahabad-high-court')} premium English and Hindi passages, separate RO/ARO 2021 English 20-minute and District Clerk 2024–25 bilingual 10-minute choices, with diagnostic reports.`}
      canonicalPath="/courses/allahabad-high-court"
    />
  );
};

export default AllahabadHighCourtCourse;
