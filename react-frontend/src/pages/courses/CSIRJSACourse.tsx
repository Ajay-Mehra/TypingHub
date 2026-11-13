import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { CSIR_JSA_EVALUATION, CSIR_JSA_PRACTICE_CRITERIA, CSIR_JSA_PRACTICE_TARGETS } from '../../utils/csirJsaPractice';
import { csirJsaData } from '../../data/examData/csirJsaData';
import { coursePassageTotal } from '../../utils/coursePassages';

const CSIRJSACourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="csir-jsa"
      testName="CSIR JSA Mock Test"
      timeLimit={600}
      passageCategory="CSIR JSA Course"
      hindiMinWpm={30}
      qualificationCriteria={CSIR_JSA_PRACTICE_CRITERIA}
      evaluation={CSIR_JSA_EVALUATION}
      practiceTargets={CSIR_JSA_PRACTICE_TARGETS}
      practiceTargetLabel="Practice scheme"
      examData={csirJsaData}
      seoTitle="CSIR JSA Typing Course — English & Hindi Practice Passages | TypingHub"
      seoDescription={`CSIR Junior Secretariat Assistant typing course with ${coursePassageTotal('csir-jsa')} English and Hindi practice passages, a 10-minute 35/30 WPM target and 5% allowance training reports. Check your laboratory notice for category allowances, format and editing keys.`}
      canonicalPath="/courses/csir-jsa"
    />
  );
};

export default CSIRJSACourse;
