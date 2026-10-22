import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { psssbClerkData } from '../data/examData/psssbClerkData';

const config = {
  testName: 'PSSSB Clerk',
  timeLimit: 600,
  passageCategory: 'PSSSB Clerk',
  qualificationCriteria: {
    minWpm: 30,
    minAccuracy: 92
  }
};

const PSSSBClerkTest: React.FC = () => (
  <div id="psssb-clerk-test-page">
    <Helmet>
      <title>PSSSB Clerk Typing Test 2026 — Free 30 WPM Speed Practice | TypingHub</title>
      <meta name="description" content="Free PSSSB Clerk typing practice for the 30 WPM English and 30 WPM Punjabi (Raavi, Inscript) tests: 10 minutes each, mistakes up to 8%. Check your notice." />
      <link rel="canonical" href="https://typinghub.in/psssb-clerk-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={psssbClerkData} />
  </div>
);

export default PSSSBClerkTest;
