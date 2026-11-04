import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { patnaHighCourtData } from '../../data/examData/patnaHighCourtData';
import { coursePassageTotal } from '../../utils/coursePassages';

const PatnaHighCourtCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="patna-high-court"
      testName="Patna High Court Mock Test"
      timeLimit={600}
      passageCategory="Patna High Court Course"
      hindiMinWpm={30}
      hindiMinAccuracy={85}
      hindiLayout="remington"
      qualificationCriteria={{
        minWpm: 40,
        minAccuracy: 95
      }}
      evaluation={{ practiceTarget: true }}
      examData={patnaHighCourtData}
      seoTitle="Patna High Court Typing Course 2026 — Computer Operator 300+ Legal Mocks | TypingHub"
      seoDescription={`Patna High Court typing course with ${coursePassageTotal('patna-high-court')} premium English and Hindi legal passages toward 40 WPM in 10 minutes, the COT 2026 English standard, with error reports.`}
      canonicalPath="/courses/patna-high-court"
    />
  );
};

export default PatnaHighCourtCourse;
