import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { rajasthanHighCourtData } from '../../data/examData/rajasthanHighCourtData';
import { coursePassageTotal } from '../../utils/coursePassages';

const RajasthanHighCourtCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="rajasthan-high-court"
      testName="Rajasthan High Court Mock Test"
      timeLimit={300}
      passageCategory="Rajasthan High Court Course"
      hindiMinWpm={25}
      hindiLayout="krutidev"
      qualificationCriteria={{
        minWpm: 25,
        minAccuracy: 85
      }}
      evaluation={{ practiceTarget: true }}
      examData={rajasthanHighCourtData}
      seoTitle="Rajasthan High Court Typing Course 2026 — Hindi (Kruti Dev) & English (300+ Tests) | TypingHub"
      seoDescription={`Rajasthan High Court typing course with ${coursePassageTotal('rajasthan-high-court')} premium English and Hindi passages, 5-minute speed practice and error reports. Check your RHC notice.`}
      canonicalPath="/courses/rajasthan-high-court"
    />
  );
};

export default RajasthanHighCourtCourse;
