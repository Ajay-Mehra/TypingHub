import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { supremeCourtJcaData } from '../../data/examData/supremeCourtJcaData';

const JuniorCourtAssistantCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="junior-court-assistant"
      testName="Supreme Court JCA Mock Test"
      timeLimit={600}
      passageCategory="Junior Court Assistant Course"
      qualificationCriteria={{
        minWpm: 35,
        minAccuracy: 97
      }}
      examData={supremeCourtJcaData}
      seoTitle="Supreme Court JCA Typing Course & Legal Passages — TypingHub"
      seoDescription="Supreme Court JCA typing course: 100+ premium English legal passages for the 10-minute, 35 WPM test (mistakes up to 3%, Feb 2025 notice) with error reports."
      canonicalPath="/courses/junior-court-assistant"
    />
  );
};

export default JuniorCourtAssistantCourse;
