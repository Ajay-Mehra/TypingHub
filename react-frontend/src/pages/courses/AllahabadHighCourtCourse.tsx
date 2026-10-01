import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { allahabadHighCourtData } from '../../data/examData/allahabadHighCourtData';

const AllahabadHighCourtCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="allahabad-high-court"
      testName="Allahabad High Court RO/ARO/Group C Mock Test"
      timeLimit={900}
      passageCategory="Allahabad High Court Course"
      qualificationCriteria={{
        minWpm: 25,
        minAccuracy: 90
      }}
      examData={allahabadHighCourtData}
      seoTitle="Allahabad High Court Typing Course & Legal Passages — TypingHub"
      seoDescription="Independent Allahabad High Court typing preparation with legal passages and timed practice. Check the notification for your post and recruitment year."
      canonicalPath="/courses/allahabad-high-court"
    />
  );
};

export default AllahabadHighCourtCourse;
