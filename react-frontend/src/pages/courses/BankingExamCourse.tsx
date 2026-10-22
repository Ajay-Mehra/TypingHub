import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { bankingExamData } from '../../data/examData/bankingExamData';
import { coursePassageTotal } from '../../utils/coursePassages';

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
      seoTitle="Banking Exams Typing Course 2026 — Clerk & Assistant 200+ Mock Tests | TypingHub"
      seoDescription={`Banking clerk typing course with ${coursePassageTotal('banking-exam')} premium passages on financial vocabulary, timed English practice and accuracy reports. Practice targets, not IBPS/SBI rules.`}
      canonicalPath="/courses/banking-exam"
    />
  );
};

export default BankingExamCourse;
