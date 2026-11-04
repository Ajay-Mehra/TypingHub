import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { delhiHighCourtData } from '../../data/examData/delhiHighCourtData';
import { coursePassageTotal } from '../../utils/coursePassages';
import { DELHI_HIGH_COURT_TARGETS, DELHI_HIGH_COURT_EVALUATION } from '../../utils/delhiHighCourtPractice';

const DelhiHighCourtCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="delhi-high-court"
      testName="Delhi High Court Mock Test"
      timeLimit={600}
      passageCategory="Delhi High Court Course"
      qualificationCriteria={{
        minWpm: 40,
        minAccuracy: 97
      }}
      practiceTargets={DELHI_HIGH_COURT_TARGETS}
      evaluation={DELHI_HIGH_COURT_EVALUATION}
      hideDurationSelector={true}
      examData={delhiHighCourtData}
      seoTitle="Delhi High Court Typing Course 2026 — JJA & SPA 200+ Practice Passages | TypingHub"
      seoDescription={`Delhi High Court typing course with ${coursePassageTotal('delhi-high-court')} English practice passages for the 10-minute test: 35 WPM for JJA, 40 WPM for SPA/PA, up to 3% mistakes.`}
      canonicalPath="/courses/delhi-high-court"
    />
  );
};

export default DelhiHighCourtCourse;
