import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { sscCglData } from '../../data/examData/sscCglData';

const SSCCGLCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="ssc-cgl"
      testName="SSC-CGL Mock Test"
      timeLimit={900}
      passageCategory="SSC CGL Course"
      qualificationCriteria={{
        minWpm: 27,
        minAccuracy: 85
      }}
      examData={sscCglData}
      seoTitle="SSC-CGL Typing Course & DEST Mock Tests — TypingHub"
      seoDescription="Independent SSC CGL DEST preparation with 15-minute practice sessions, passage comparison and speed reports. Results are TypingHub practice scores."
      canonicalPath="/courses/ssc-cgl"
    />
  );
};

export default SSCCGLCourse;
