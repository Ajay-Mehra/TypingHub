import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { biharPoliceData } from '../../data/examData/biharPoliceData';
import { coursePassageTotal } from '../../utils/coursePassages';

const BiharPoliceCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="bihar-police"
      testName="Bihar Police Steno / Typist Mock Test"
      timeLimit={600}
      passageCategory="Bihar Police Course"
      hindiMinWpm={30}
      qualificationCriteria={{
        minWpm: 30,
        minAccuracy: 90
      }}
      evaluation={{ practiceTarget: true }}
      examData={biharPoliceData}
      seoTitle="Bihar Police Typing Course 2026 — Hindi & English 300+ Steno/DEO Tests | TypingHub"
      seoDescription={`Bihar Police typing course with ${coursePassageTotal('bihar-police')} premium English and Hindi passages, timed sessions and error reports. Check font, language and speed in your notice.`}
      canonicalPath="/courses/bihar-police"
    />
  );
};

export default BiharPoliceCourse;
