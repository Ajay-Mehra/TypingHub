import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { mpPoliceAsiData } from '../../data/examData/mpPoliceAsiData';
import { mpPoliceAsiPracticePreset } from '../../data/mpPoliceAsiPracticePreset';

const MPPoliceASICourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="mp-police-asi"
      testName="MP Police ASI Mock Test"
      {...mpPoliceAsiPracticePreset}
      passageCategory="MP Police ASI Course"
      examData={mpPoliceAsiData}
      seoTitle="MP Police ASI Hindi Typing Course 2026 — 100+ MPESB Practice Passages | TypingHub"
      seoDescription="MP Police ASI (Ministerial) course with 100+ distinct Hindi references, a 30-minute default and practice reports. Prepare for individual paragraphs in MPESB Schedule Two; official practical marks are not reproduced."
      canonicalPath="/courses/mp-police-asi"
    />
  );
};

export default MPPoliceASICourse;
