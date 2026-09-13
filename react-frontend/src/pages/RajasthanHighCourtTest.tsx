import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { rajasthanHighCourtData } from '../data/examData/rajasthanHighCourtData';

const config = {
  testName: 'Rajasthan High Court',
  timeLimit: 300,
  passageCategory: 'Rajasthan High Court',
  qualificationCriteria: { minWpm: 25, minAccuracy: 85 }
};

const RajasthanHighCourtTest: React.FC = () => (
  <div id="rajasthan-high-court-test-page">
    <Helmet>
      <title>Rajasthan High Court LDC Typing Test — Free RHC Practice | TypingHub</title>
      <meta name="description" content="Practice Rajasthan High Court LDC / Clerk Grade II typing test online for free." />
      <link rel="canonical" href="https://typinghub.in/rajasthan-high-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={rajasthanHighCourtData} />
  </div>
);

export default RajasthanHighCourtTest;
