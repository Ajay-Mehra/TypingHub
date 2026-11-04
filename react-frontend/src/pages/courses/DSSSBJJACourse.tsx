import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { dsssbJjaData } from '../../data/examData/dsssbJjaData';
import { coursePassageTotal } from '../../utils/coursePassages';

const DSSSBJJACourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="dsssb-jja"
      testName="DSSSB JJA Mock Test"
      timeLimit={600}
      passageCategory="DSSSB JJA Course"
      qualificationCriteria={{
        minWpm: 40,
        minAccuracy: 95
      }}
      evaluation={{ practiceTarget: true }}
      examData={dsssbJjaData}
      seoTitle="DSSSB JJA Typing Course 2026 — 40 WPM Legal Passages & 200+ Mocks | TypingHub"
      seoDescription={`DSSSB JJA typing course for Delhi District Courts: ${coursePassageTotal('dsssb-jja')} premium English legal passages toward the 40 WPM standard of Advt 04/2026, with timed error reports.`}
      canonicalPath="/courses/dsssb-jja"
    />
  );
};

export default DSSSBJJACourse;
