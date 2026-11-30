import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { superintendentData } from '../../data/examData/superintendentData';
import { coursePassageTotal } from '../../utils/coursePassages';
import { superintendentPractice } from '../../data/finalExamPracticePresets';

const SuperintendentCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="superintendent"
      testName="Superintendent Mock Test"
      passageCategory="Superintendent Course"
      {...superintendentPractice}
      hideDurationSelector
      examData={superintendentData}
      seoTitle="Superintendent Typing Course 2026 — 35 WPM Office English & Hindi (300+ Tests) | TypingHub"
      seoDescription={`Superintendent typing course with ${coursePassageTotal('superintendent')} premium English and Hindi administrative passages, 10-minute timed practice and accuracy reports. Requirements depend on the department.`}
      canonicalPath="/courses/superintendent"
    />
  );
};

export default SuperintendentCourse;
