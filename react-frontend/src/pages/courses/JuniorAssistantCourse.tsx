import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { juniorAssistantData } from '../../data/examData/juniorAssistantData';
import { coursePassageTotal } from '../../utils/coursePassages';
import { juniorAssistantPractice } from '../../data/finalExamPracticePresets';

const JuniorAssistantCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="junior-assistant"
      testName="Junior Assistant Mock Test"
      passageCategory="Junior Assistant Course"
      {...juniorAssistantPractice}
      hideDurationSelector
      examData={juniorAssistantData}
      seoTitle="Junior Assistant Typing Course 2026 — 30 WPM Hindi & English 300+ Mocks | TypingHub"
      seoDescription={`Junior Assistant typing course with ${coursePassageTotal('junior-assistant')} premium English and Hindi office-letter passages, 10-minute timed practice and speed reports. Requirements vary by state and department.`}
      canonicalPath="/courses/junior-assistant"
    />
  );
};

export default JuniorAssistantCourse;
