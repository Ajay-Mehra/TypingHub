import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { delhiHighCourtData } from '../data/examData/delhiHighCourtData';

const config = {
  testName: 'Delhi High Court',
  timeLimit: 600,
  passageCategory: 'Delhi High Court',
  qualificationCriteria: { minWpm: 35, minAccuracy: 97 }
};

const DelhiHighCourtTest: React.FC = () => (
  <div id="delhi-high-court-test-page">
    <Helmet>
      <title>Delhi High Court Typing Test — Free JJA Practice | TypingHub</title>
      <meta name="description" content="Practice Delhi High Court JJA / SPA typing test online for free. Real DHC court judgment passages." />
      <link rel="canonical" href="https://typinghub.in/delhi-high-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={delhiHighCourtData} />
  </div>
);

export default DelhiHighCourtTest;
