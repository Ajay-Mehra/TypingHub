import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { bankingExamData } from '../../data/examData/bankingExamData';
import { coursePassageTotal } from '../../utils/coursePassages';

const BankingExamCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="banking-exam"
      testName="Banking English Typing Practice"
      timeLimit={600}
      passageCategory="Banking Exams Course"
      qualificationCriteria={{
        minWpm: 30,
        minAccuracy: 90
      }}
      evaluation={{ practiceTarget: true }}
      examData={bankingExamData}
      seoTitle="Banking English Typing Course — 200+ Financial Practice Passages | TypingHub"
      seoDescription={`Banking-themed English typing course with ${coursePassageTotal('banking-exam')} premium financial-vocabulary passages, timed practice and accuracy reports.`}
      canonicalPath="/courses/banking-exam"
    />
  );
};

export default BankingExamCourse;
