import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { CAPF_HCM_PRACTICE_CRITERIA, CAPF_HCM_EVALUATION } from '../../utils/capfHcmPractice';
import { capfHcmData } from '../../data/examData/capfHcmData';
import { coursePassageTotal } from '../../utils/coursePassages';

const CAPFHCMCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="capf-hcm"
      testName="CAPF HCM Mock Test"
      timeLimit={600}
      passageCategory="CAPF HCM Course"
      hindiMinWpm={30}
      hindiLayout="remington"
      qualificationCriteria={CAPF_HCM_PRACTICE_CRITERIA}
      evaluation={CAPF_HCM_EVALUATION}
      examData={capfHcmData}
      seoTitle="CAPF HCM Typing Course — English & Hindi Practice Passages | TypingHub"
      seoDescription={`CAPF Head Constable (Ministerial) typing course with ${coursePassageTotal('capf-hcm')} English and Hindi practice passages for the 10-minute 35/30 WPM target, with 5% allowance training reports. Check your force and recruitment-cycle instructions.`}
      canonicalPath="/courses/capf-hcm"
    />
  );
};

export default CAPFHCMCourse;
