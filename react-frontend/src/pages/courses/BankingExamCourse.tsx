import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { bankingExamData } from '../../data/examData/bankingExamData';

const BankingExamCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="banking-exam"
      testName="Banking Exams Clerk & Assistant Mock Test"
      timeLimit={600}
      passageCategory="Banking Exams Course"
      qualificationCriteria={{
        minWpm: 30,
        minAccuracy: 90
      }}
      examData={bankingExamData}
      seoTitle="Banking Exams Typing Course & Clerk Mock Tests — TypingHub"
      seoDescription="Prepare for IBPS, SBI, RBI, and State Cooperative Apex Bank clerk and assistant typing tests with authentic financial passages, 30 WPM speed tracker, and real exam pattern."
      canonicalPath="/courses/banking-exam"
    />
  );
};

export default BankingExamCourse;
