import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { districtCourtData } from '../../data/examData/districtCourtData';
import { coursePassageTotal } from '../../utils/coursePassages';

const DistrictCourtCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="district-court"
      testName="District Court Mock Test"
      timeLimit={600}
      passageCategory="District Court Course"
      hindiMinWpm={25}
      qualificationCriteria={{
        minWpm: 30,
        minAccuracy: 90
      }}
      examData={districtCourtData}
      seoTitle="District Court Typing Course 2026 — Legal Passages & Clerk Tests (300+ Mocks) | TypingHub"
      seoDescription={`District and Sessions Court typing course with ${coursePassageTotal('district-court')} premium English and Hindi legal passages for 10-minute timed practice at a 30 WPM target, with error reports.`}
      canonicalPath="/courses/district-court"
    />
  );
};

export default DistrictCourtCourse;
