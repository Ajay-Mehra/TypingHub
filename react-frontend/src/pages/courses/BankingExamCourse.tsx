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
      seoDescription="Build typing accuracy with financial vocabulary and timed English passages. TypingHub practice targets are not universal IBPS, SBI or RBI recruitment rules."
      canonicalPath="/courses/banking-exam"
    />
  );
};

export default BankingExamCourse;
