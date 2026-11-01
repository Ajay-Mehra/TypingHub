import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { mpCpctData } from '../../data/examData/mpCpctData';
import { coursePassageTotal } from '../../utils/coursePassages';
import { MP_CPCT_EVALUATION, MP_CPCT_PRACTICE_CRITERIA } from '../../utils/mpCpctPractice';

const MPCPCTCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="mp-cpct"
      testName="MP CPCT Mock Test"
      timeLimit={900}
      passageCategory="MP CPCT Course"
      hindiMinWpm={20}
      qualificationCriteria={MP_CPCT_PRACTICE_CRITERIA}
      evaluation={MP_CPCT_EVALUATION}
      hindiLayout="remington"
      examData={mpCpctData}
      seoTitle="CPCT Typing Course 2026 (MP) — Remington GAIL & English 300+ Practice Passages | TypingHub"
      seoDescription={`MP CPCT typing course: ${coursePassageTotal('mp-cpct')} premium English and Hindi passages for the 15-minute tests (30/20 net WPM), Hindi on Remington (GAIL) or Inscript.`}
      canonicalPath="/courses/mp-cpct"
    />
  );
};

export default MPCPCTCourse;
