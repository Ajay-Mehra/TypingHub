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
      seoTitle="UKSSSC Junior Assistant Hindi Typing Course 2026 — 100+ Kruti Dev Tests | TypingHub"
      seoDescription="UKSSSC Junior Assistant typing course with 100+ premium Hindi passages for the 10-minute Kruti Dev 010 Hindi test (4,000 KDPH), with speed and error reports."
      canonicalPath="/courses/uksssc-ja"
    />
  );
};

export default UKSSSCJACourse;
