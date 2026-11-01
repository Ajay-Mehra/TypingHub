import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { supremeCourtJcaData } from '../../data/examData/supremeCourtJcaData';
import { coursePassageTotal } from '../../utils/coursePassages';
import { SUPREME_COURT_JCA_CRITERIA, SUPREME_COURT_JCA_EVALUATION } from '../../utils/supremeCourtJcaPractice';

const JuniorCourtAssistantCourse: React.FC = () => {
  return (
    <CoursePageLayout
      // Catalogue id of the Supreme Court JCA course (see utils/coursePlans.ts);
      // results keep their old local storage key.
      courseId="supreme-court"
      storageKey="juniorcourtassistantTestResults"
      testName="Supreme Court JCA Mock Test"
      timeLimit={600}
      passageCategory="Junior Court Assistant Course"
      qualificationCriteria={SUPREME_COURT_JCA_CRITERIA}
      evaluation={SUPREME_COURT_JCA_EVALUATION}
      examData={supremeCourtJcaData}
      seoTitle="Supreme Court JCA Typing Course 2026 — 35 WPM Legal Passages (200+ Tests) | TypingHub"
      seoDescription={`Supreme Court JCA typing course: ${coursePassageTotal('supreme-court')} premium English legal passages for the 10-minute, 35 WPM test (mistakes up to 3%, Sep 2026 notice) with error reports.`}
      canonicalPath="/courses/junior-court-assistant"
    />
  );
};

export default JuniorCourtAssistantCourse;
