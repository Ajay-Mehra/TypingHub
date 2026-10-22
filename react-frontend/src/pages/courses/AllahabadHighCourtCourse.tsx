import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { allahabadHighCourtData } from '../../data/examData/allahabadHighCourtData';
import { coursePassageTotal } from '../../utils/coursePassages';

const AllahabadHighCourtCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="allahabad-high-court"
      testName="Allahabad High Court RO/ARO/Group C Mock Test"
      timeLimit={900}
      passageCategory="Allahabad High Court Course"
      hindiMinWpm={25}
      hindiLayout="inscript"
      qualificationCriteria={{
        minWpm: 25,
        minAccuracy: 90
      }}
      examData={allahabadHighCourtData}
      seoTitle="Allahabad High Court Typing Course 2026 — RO/ARO Legal Passages (300+ Tests) | TypingHub"
      seoDescription={`Allahabad High Court typing course: ${coursePassageTotal('allahabad-high-court')} premium English and Hindi legal passages, 20-minute timed practice and speed reports. Confirm the pattern for your post in the notice.`}
      canonicalPath="/courses/allahabad-high-court"
    />
  );
};

export default AllahabadHighCourtCourse;
