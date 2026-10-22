import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { juniorAssistantData } from '../../data/examData/juniorAssistantData';
import { coursePassageTotal } from '../../utils/coursePassages';

const JuniorAssistantCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="junior-assistant"
      testName="Junior Assistant Mock Test"
      timeLimit={600}
      passageCategory="Junior Assistant Course"
      hindiMinWpm={25}
      qualificationCriteria={{
        minWpm: 30,
        minAccuracy: 90
      }}
      examData={juniorAssistantData}
      seoTitle="Junior Assistant Typing Course 2026 — 30 WPM Hindi & English 300+ Mocks | TypingHub"
      seoDescription={`Junior Assistant typing course with ${coursePassageTotal('junior-assistant')} premium English and Hindi office-letter passages, 10-minute timed practice and speed reports. Requirements vary by state and department.`}
      canonicalPath="/courses/junior-assistant"
    />
  );
};

export default JuniorAssistantCourse;
