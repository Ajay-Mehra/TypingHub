import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { apCourtTypistData } from '../../data/examData/apCourtTypistData';
import { coursePassageTotal } from '../../utils/coursePassages';
import { apCourtPractice } from '../../data/courtPracticePresets';

const APCourtTypistCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="ap-court-typist"
      testName="AP Court Typist Mock Test"
      passageCategory="AP Court Typist Course"
      {...apCourtPractice}
      hideDurationSelector
      examData={apCourtTypistData}
      seoTitle="AP Court Typist Course 2026 — 200+ No-Backspace Mock Tests | TypingHub"
      seoDescription={`AP district court Typist course with ${coursePassageTotal('ap-court-typist')} premium English legal passages of up to 450 words, typed in 10 minutes with Backspace locked off, as in the AP test.`}
      canonicalPath="/courses/ap-court-typist"
    />
  );
};

export default APCourtTypistCourse;
