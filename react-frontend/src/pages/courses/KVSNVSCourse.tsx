import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { kvsData } from '../../data/examData/kvsData';
import { kvsNvsPracticePreset } from '../../data/nextExamPracticePresets';
import { coursePassageTotal } from '../../utils/coursePassages';

const KVSNVSCourse: React.FC = () => {
  return (
    <CoursePageLayout
      {...kvsNvsPracticePreset}
      courseId="kvs-nvs"
      testName="KVS / NVS JSA & LDC Mock Test"
      passageCategory="KVS / NVS Course"
      hideDurationSelector={true}
      examData={kvsData}
      seoTitle="KVS & NVS JSA Typing Course 2026 — 35 WPM English & 30 WPM Hindi (300+ Tests) | TypingHub"
      seoDescription={`KVS / NVS JSA typing course with ${coursePassageTotal('kvs-nvs')} premium English and Hindi passages toward 35 WPM English or 30 WPM Hindi (Corrigendum-2, Dec 2025), timed practice and error reports.`}
      canonicalPath="/courses/kvs-nvs"
    />
  );
};

export default KVSNVSCourse;
