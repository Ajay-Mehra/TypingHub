import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { allahabadHighCourtData } from '../data/examData/allahabadHighCourtData';

const config = {
  testName: 'Allahabad High Court',
  timeLimit: 1200,
  passageCategory: 'Allahabad High Court',
  hindiMinWpm: 25,
  hindiLayout: 'inscript' as const,
  qualificationCriteria: { minWpm: 25, minAccuracy: 85 },
  // The page's speed and accuracy are TypingHub practice targets.
  evaluation: { practiceTarget: true },
};

const AllahabadHighCourtTest: React.FC = () => (
  <div id="allahabad-high-court-test-page">
    <Helmet>
      <title>Allahabad High Court Typing Test in Hindi & English — Free Civil Court Practice | TypingHub</title>
      <meta name="description" content="Free Allahabad High Court typing practice for RO / ARO and clerical aspirants: 20-minute sessions on English legal text with speed and accuracy reports." />
      <link rel="canonical" href="https://typinghub.in/allahabad-high-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={allahabadHighCourtData} />
  </div>
);

export default AllahabadHighCourtTest;
