import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { psssbClerkData } from '../data/examData/psssbClerkData';
import { psssbClerkPractice } from '../data/clerkPracticePresets';

const config = {
  ...psssbClerkPractice,
  testName: 'PSSSB Clerk',
  passageCategory: 'PSSSB Clerk',
  showPassageLibrary: true,
};

const PSSSBClerkTest: React.FC = () => (
  <div id="psssb-clerk-test-page">
    <Helmet>
      <title>PSSSB Clerk Typing Test 2026 — Free 30 WPM Speed Practice | TypingHub</title>
      <meta name="description" content="Free PSSSB Clerk English typing practice with a 10-minute timer and 30 WPM target. Check your recruitment notice for the separate Punjabi test and scoring rules." />
      <link rel="canonical" href="https://typinghub.in/psssb-clerk-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={psssbClerkData} />
  </div>
);

export default PSSSBClerkTest;
