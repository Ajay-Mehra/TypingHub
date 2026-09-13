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
      <title>PSSSB Clerk Typing Test — Free Punjab Practice | TypingHub</title>
      <meta name="description" content="Practice PSSSB Clerk (Punjab) typing test online for free. Real exam pattern, 30 WPM Eng / Punjabi Raavi font." />
      <link rel="canonical" href="https://typinghub.in/psssb-clerk-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={psssbClerkData} />
  </div>
);

export default PSSSBClerkTest;
