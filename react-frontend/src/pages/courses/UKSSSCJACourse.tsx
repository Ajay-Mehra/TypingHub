import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { ukssscJaData } from '../../data/examData/ukssscJaData';
import { ukssscJaPracticePreset } from '../../data/ukssscJaPracticePreset';

const UKSSSCJACourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="uksssc-ja"
      testName="UKSSSC Junior Assistant Mock Test"
      {...ukssscJaPracticePreset}
      passageCategory="UKSSSC JA Course"
      examData={ukssscJaData}
      seoTitle="UKSSSC Junior Assistant Hindi Typing Course 2026 — 100+ Kruti Dev Tests | TypingHub"
      seoDescription="UKSSSC Junior Assistant Hindi-focused course with 100+ distinct practice passages, Kruti Dev 010 keys and a 10-minute default. Includes practice speed and accuracy reports; check your post-specific skill instructions."
      canonicalPath="/courses/uksssc-ja"
    />
  );
};

export default UKSSSCJACourse;
