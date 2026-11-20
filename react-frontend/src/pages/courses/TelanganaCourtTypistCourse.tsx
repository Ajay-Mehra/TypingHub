import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { telanganaCourtTypistData } from '../../data/examData/telanganaCourtTypistData';
import { coursePassageTotal } from '../../utils/coursePassages';
import { telanganaCourtPractice } from '../../data/courtPracticePresets';

const TelanganaCourtTypistCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="telangana-court-typist"
      testName="Telangana Court Typist Mock Test"
      passageCategory="Telangana Court Typist Course"
      {...telanganaCourtPractice}
      hideDurationSelector
      examData={telanganaCourtTypistData}
      seoTitle="Telangana Court Typist Course 2026 — 200+ English Mocks | TypingHub"
      seoDescription={`Telangana district court Typist course with ${coursePassageTotal('telangana-court-typist')} premium English legal passages toward 45 WPM in the 10-minute, 100-mark test of Notification 3/2026.`}
      canonicalPath="/courses/telangana-court-typist"
    />
  );
};

export default TelanganaCourtTypistCourse;
