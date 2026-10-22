import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { sscCglData } from '../../data/examData/sscCglData';
import { coursePassageTotal } from '../../utils/coursePassages';

const SSCCGLCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="ssc-cgl"
      testName="SSC-CGL Mock Test"
      timeLimit={900}
      passageCategory="SSC CGL Course"
      qualificationCriteria={{
        minWpm: 27,
        minAccuracy: 85
      }}
      examData={sscCglData}
      seoTitle="SSC CGL DEST Typing Course 2026 — 2000 Keystrokes Mocks (200+ Tests) | TypingHub"
      seoDescription={`SSC CGL DEST typing course: ${coursePassageTotal('ssc-cgl')} premium passages for the 15-minute, ~2,000 key-depression test, with completion, speed and error reports on every attempt.`}
      canonicalPath="/courses/ssc-cgl"
    />
  );
};

export default SSCCGLCourse;
