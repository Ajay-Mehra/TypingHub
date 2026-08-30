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
      seoDescription="Official Junior Assistant typing course with government exam interface, timing standards, and speed diagnostic tests."
      canonicalPath="/courses/junior-assistant"
    />
  );
};

export default JuniorAssistantCourse;
