import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { mpHighCourtData } from '../data/examData/mpHighCourtData';

const config = {
  testName: 'MP High Court',
  timeLimit: 600,
  passageCategory: 'MP High Court',
  qualificationCriteria: { minWpm: 30, minAccuracy: 90 }
};

const MPHighCourtTest: React.FC = () => (
  <div id="mp-high-court-test-page">
    <Helmet>
      <title>MP High Court AG3 Typing Test — Free Practice | TypingHub</title>
      <meta name="description" content="Practice MP High Court Assistant Grade-3 / Steno typing test online for free." />
      <link rel="canonical" href="https://typinghub.in/mp-high-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={mpHighCourtData} />
  </div>
);

export default MPHighCourtTest;
