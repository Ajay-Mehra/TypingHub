import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { apCourtTypistData } from '../../data/examData/apCourtTypistData';
import { coursePassageTotal } from '../../utils/coursePassages';

const APCourtTypistCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="ap-court-typist"
      testName="AP Court Typist Mock Test"
      timeLimit={600}
      passageCategory="AP Court Typist Course"
      qualificationCriteria={{
        minWpm: 0,
        minAccuracy: 95
      }}
      // The AP High Court instructions disable Backspace, Ctrl and arrow keys.
      disableBackspace
      lockBackspaceSetting
      examData={apCourtTypistData}
      seoTitle="AP Court Typist Course 2026 — 200+ No-Backspace Mock Tests | TypingHub"
      seoDescription={`AP district court Typist course with ${coursePassageTotal('ap-court-typist')} premium English legal passages of up to 450 words, typed in 10 minutes with Backspace locked off, as in the AP test.`}
      canonicalPath="/courses/ap-court-typist"
    />
  );
};

export default APCourtTypistCourse;
