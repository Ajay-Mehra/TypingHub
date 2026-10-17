import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { ukssscJaData } from '../../data/examData/ukssscJaData';

const UKSSSCJACourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="uksssc-ja"
      testName="UKSSSC Junior Assistant Mock Test"
      timeLimit={600}
      passageCategory="UKSSSC JA Course"
      hindiMinWpm={14}
      hindiLayout="krutidev"
      defaultLanguage="hindi"
      qualificationCriteria={{
        minWpm: 14,
        minAccuracy: 95
      }}
      examData={ukssscJaData}
      seoTitle="UKSSSC Junior Assistant Hindi Typing Course — TypingHub"
      seoDescription="UKSSSC Junior Assistant typing course with 250+ premium Hindi and English passages for the 10-minute Kruti Dev 010 Hindi test (4,000 KDPH), with speed and error reports."
      canonicalPath="/courses/uksssc-ja"
    />
  );
};

export default UKSSSCJACourse;
