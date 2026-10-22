import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { punjabHaryanaHighCourtData } from '../../data/examData/punjabHaryanaHighCourtData';
import { coursePassageTotal } from '../../utils/coursePassages';

const PunjabHaryanaHighCourtCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="punjab-haryana-high-court"
      testName="Punjab & Haryana High Court Mock Test"
      timeLimit={600}
      passageCategory="Punjab & Haryana High Court Course"
      qualificationCriteria={{
        minWpm: 30,
        minAccuracy: 92
      }}
      examData={punjabHaryanaHighCourtData}
      seoTitle="Punjab & Haryana High Court Clerk Typing Course 2026 — 200+ Legal Mocks | TypingHub"
      seoDescription={`Punjab & Haryana High Court clerk typing course with ${coursePassageTotal('punjab-haryana-high-court')} premium English legal passages toward 30 WPM net in 10 minutes, with timed error reports.`}
      canonicalPath="/courses/punjab-haryana-high-court"
    />
  );
};

export default PunjabHaryanaHighCourtCourse;
