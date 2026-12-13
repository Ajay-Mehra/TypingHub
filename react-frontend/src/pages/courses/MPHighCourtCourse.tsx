import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { mpHighCourtData } from '../../data/examData/mpHighCourtData';
import { mpHighCourtPracticePreset } from '../../data/mpHighCourtPracticePreset';

const MPHighCourtCourse: React.FC = () => (
  <CoursePageLayout
    courseId="mp-high-court"
    testName="MP High Court Assistant Grade-III Hindi Mock Test"
    {...mpHighCourtPracticePreset}
    hideDurationSelector={true}
    passageCategory="MP High Court Course"
    examData={mpHighCourtData}
    seoTitle="MPHC Assistant Grade-III Hindi Typing Course 2026 | TypingHub"
    seoDescription="Practise MP High Court district court Assistant Grade-III typing with 100+ Hindi court passages, 350 words per test, Remington GAIL and a 10-minute timer."
    canonicalPath="/courses/mp-high-court"
  />
);

export default MPHighCourtCourse;
