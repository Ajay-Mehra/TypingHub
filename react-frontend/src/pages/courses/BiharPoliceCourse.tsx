import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { biharPoliceData } from '../../data/examData/biharPoliceData';

const BiharPoliceCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="bihar-police"
      testName="Bihar Police Steno / Typist Mock Test"
      timeLimit={600}
      passageCategory="Bihar Police Course"
      qualificationCriteria={{
        minWpm: 30,
        minAccuracy: 90
      }}
      examData={biharPoliceData}
      seoTitle="Bihar Police Typing Course & Mock Tests — TypingHub"
      seoDescription="Independent Bihar Police typing preparation with Hindi and English practice passages. Check the font, language and speed rules in your recruitment notice."
      canonicalPath="/courses/bihar-police"
    />
  );
};

export default BiharPoliceCourse;
