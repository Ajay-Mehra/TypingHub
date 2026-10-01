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
      seoDescription="Independent Junior Court Assistant typing preparation with legal vocabulary, timed practice and error reports. Check the notice for your court and post."
      canonicalPath="/courses/junior-court-assistant"
    />
  );
};

export default JuniorCourtAssistantCourse;
