import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { kvsData } from '../../data/examData/kvsData';

const KVSNVSCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="kvs-nvs"
      testName="KVS / NVS JSA & LDC Mock Test"
      timeLimit={600}
      passageCategory="KVS / NVS Course"
      qualificationCriteria={{
        minWpm: 35,
        minAccuracy: 95
      }}
      examData={kvsData}
      seoTitle="KVS / NVS Typing Course & JSA Mock Tests — TypingHub"
      seoDescription="Independent KVS and NVS typing preparation with timed passages and practice reports. Check JSA and other post-specific requirements in the notification."
      canonicalPath="/courses/kvs-nvs"
    />
  );
};

export default KVSNVSCourse;
