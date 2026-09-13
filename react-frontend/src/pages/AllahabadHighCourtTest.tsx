import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { allahabadHighCourtData } from '../data/examData/allahabadHighCourtData';

const config = {
  testName: 'Allahabad High Court',
  timeLimit: 1200,
  passageCategory: 'Allahabad High Court',
  qualificationCriteria: { minWpm: 25, minAccuracy: 85 }
};

const AllahabadHighCourtTest: React.FC = () => (
  <div id="allahabad-high-court-test-page">
    <Helmet>
      <title>Allahabad High Court Typing Test — Free RO/ARO Practice | TypingHub</title>
      <meta name="description" content="Practice Allahabad High Court RO / ARO / Junior Assistant typing test online for free." />
      <link rel="canonical" href="https://typinghub.in/allahabad-high-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={allahabadHighCourtData} />
  </div>
);

export default AllahabadHighCourtTest;
