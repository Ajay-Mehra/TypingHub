import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { kvsData } from '../../data/examData/kvsData';
import { coursePassageTotal } from '../../utils/coursePassages';

const KVSNVSCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="kvs-nvs"
      testName="KVS / NVS JSA & LDC Mock Test"
      timeLimit={600}
      passageCategory="KVS / NVS Course"
      hindiMinWpm={30}
      qualificationCriteria={{
        minWpm: 35,
        minAccuracy: 95
      }}
      examData={kvsData}
      seoTitle="KVS & NVS JSA Typing Course 2026 — 35 WPM English & 30 WPM Hindi (300+ Tests) | TypingHub"
      seoDescription={`KVS / NVS JSA typing course with ${coursePassageTotal('kvs-nvs')} premium English and Hindi passages toward 35 WPM English or 30 WPM Hindi (Corrigendum-2, Dec 2025), timed practice and error reports.`}
      canonicalPath="/courses/kvs-nvs"
    />
  );
};

export default KVSNVSCourse;
