import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { rsmssbLdcData } from '../data/examData/rsmssbLdcData';

const config = {
  testName: 'RSMSSB LDC',
  timeLimit: 600,
  passageCategory: 'RSMSSB LDC',
  qualificationCriteria: {
    minWpm: 28,
    minAccuracy: 85
  }
};

const RSMSSBLDCTest: React.FC = () => (
  <div id="rsmssb-ldc-test-page">
    <Helmet>
      <title>RSMSSB LDC Typing Test — Free Rajasthan Practice | TypingHub</title>
      <meta name="description" content="Practice RSMSSB LDC (Rajasthan) typing test online for free. Real exam pattern, 28 WPM criteria." />
      <link rel="canonical" href="https://typinghub.in/rsmssb-ldc-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={rsmssbLdcData} />
  </div>
);

export default RSMSSBLDCTest;
