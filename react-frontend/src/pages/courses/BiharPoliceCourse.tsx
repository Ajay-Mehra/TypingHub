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
      seoDescription="Official Bihar Police CSBC / BPSSC typing test preparation with Remington GAIL / InScript Hindi & English passages."
      canonicalPath="/courses/bihar-police"
    />
  );
};

export default BiharPoliceCourse;
