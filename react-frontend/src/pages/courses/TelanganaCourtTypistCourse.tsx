import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { telanganaCourtTypistData } from '../../data/examData/telanganaCourtTypistData';
import { coursePassageTotal } from '../../utils/coursePassages';

const TelanganaCourtTypistCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="telangana-court-typist"
      testName="Telangana Court Typist Mock Test"
      timeLimit={600}
      passageCategory="Telangana Court Typist Course"
      qualificationCriteria={{
        minWpm: 45,
        minAccuracy: 95
      }}
      examData={telanganaCourtTypistData}
      seoTitle="Telangana Court Typist Course 2026 — 200+ No-Backspace Legal Mocks | TypingHub"
      seoDescription={`Telangana district court Typist course with ${coursePassageTotal('telangana-court-typist')} premium English legal passages toward 45 WPM in the 10-minute, 100-mark test of Notification 3/2026.`}
      canonicalPath="/courses/telangana-court-typist"
    />
  );
};

export default TelanganaCourtTypistCourse;
