import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { rajasthanHighCourtData } from '../../data/examData/rajasthanHighCourtData';
import { coursePassageTotal } from '../../utils/coursePassages';
import { rajasthanHighCourtPracticePreset } from '../../data/rajasthanHighCourtPracticePreset';

const RajasthanHighCourtCourse: React.FC = () => {
  return (
    <CoursePageLayout
      {...rajasthanHighCourtPracticePreset}
      courseId="rajasthan-high-court"
      testName="Rajasthan High Court Mock Test"
      passageCategory="Rajasthan High Court Course"
      examData={rajasthanHighCourtData}
      seoTitle="Rajasthan High Court Typing Course 2026 — Hindi (Kruti Dev) & English (300+ Tests) | TypingHub"
      seoDescription={`Rajasthan High Court typing course with ${coursePassageTotal('rajasthan-high-court')} premium English and Hindi passages, 5-minute speed practice and error reports. Check your RHC notice.`}
      canonicalPath="/courses/rajasthan-high-court"
    />
  );
};

export default RajasthanHighCourtCourse;
