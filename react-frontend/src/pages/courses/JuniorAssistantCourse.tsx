import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { juniorAssistantData } from '../../data/examData/juniorAssistantData';

const JuniorAssistantCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="junior-assistant"
      testName="Junior Assistant Mock Test"
      timeLimit={600}
      passageCategory="Junior Assistant Course"
      qualificationCriteria={{
        minWpm: 30,
        minAccuracy: 90
      }}
      examData={juniorAssistantData}
      seoTitle="Junior Assistant Typing Course & Mock Tests — TypingHub"
      seoDescription="Junior Assistant typing practice with office passages, adjustable timing and speed reports. Requirements vary by department and recruitment notice."
      canonicalPath="/courses/junior-assistant"
    />
  );
};

export default JuniorAssistantCourse;
