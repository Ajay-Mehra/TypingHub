import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { districtCourtData } from '../../data/examData/districtCourtData';
import { coursePassageTotal } from '../../utils/coursePassages';
import { districtCourtPractice } from '../../data/clerkPracticePresets';

const DistrictCourtCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="district-court"
      testName="District Court Mock Test"
      passageCategory="District Court Course"
      {...districtCourtPractice}
      hideDurationSelector
      examData={districtCourtData}
      seoTitle="District Court Typing Course 2026 — 360+ Legal and Clerical Passages | TypingHub"
      seoDescription={`District and Sessions Court typing course with ${coursePassageTotal('district-court')} premium English and Hindi legal passages for 10-minute timed practice at a 30 WPM target, with error reports.`}
      canonicalPath="/courses/district-court"
    />
  );
};

export default DistrictCourtCourse;
