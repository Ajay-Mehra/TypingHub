import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { UPSSSC_JA_EVALUATION, UPSSSC_JA_PRACTICE_CRITERIA } from '../../utils/upssscJaPractice';
import { upssscJaData } from '../../data/examData/upssscJaData';
import { coursePassageTotal } from '../../utils/coursePassages';

const UPSSSCJACourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="upsssc-ja"
      testName="UPSSSC Junior Assistant Mock Test"
      timeLimit={300}
      passageCategory="UPSSSC JA Course"
      hindiMinWpm={25}
      qualificationCriteria={UPSSSC_JA_PRACTICE_CRITERIA}
      evaluation={UPSSSC_JA_EVALUATION}
      hindiLayout="inscript"
      examData={upssscJaData}
      seoTitle="UPSSSC Junior Assistant Typing Course — English & Hindi Practice | TypingHub"
      seoDescription={`UPSSSC Junior Assistant typing course with ${coursePassageTotal('upsssc-ja')} premium English and Hindi passages for timed practice, with speed and error reports. Check your advert for the speed.`}
      canonicalPath="/courses/upsssc-ja"
    />
  );
};

export default UPSSSCJACourse;
