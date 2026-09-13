import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { upssscJaData } from '../data/examData/upssscJaData';

const config = {
  testName: 'UPSSSC Junior Assistant',
  timeLimit: 300,
  passageCategory: 'UPSSSC Junior Assistant',
  qualificationCriteria: {
    minWpm: 30,
    minAccuracy: 85
  }
};

const UPSSSCJATest: React.FC = () => (
  <div id="upsssc-junior-assistant-test-page">
    <Helmet>
      <title>UPSSSC Junior Assistant Typing Test — Free UP Practice | TypingHub</title>
      <meta name="description" content="Practice UPSSSC Junior Assistant (UP) typing test online for free. Real exam pattern, 30 WPM Eng / 25 WPM Hindi." />
      <link rel="canonical" href="https://typinghub.in/upsssc-junior-assistant-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={upssscJaData} />
  </div>
);

export default UPSSSCJATest;
