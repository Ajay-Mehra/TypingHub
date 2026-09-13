import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { epfoSsaData } from '../data/examData/epfoSsaData';

const config = {
  testName: 'EPFO SSA',
  timeLimit: 600,
  passageCategory: 'EPFO SSA',
  qualificationCriteria: {
    minWpm: 35,
    minAccuracy: 95
  }
};

const EPFOSSATest: React.FC = () => (
  <div id="epfo-ssa-test-page">
    <Helmet>
      <title>EPFO SSA Typing Test — Free Practice | TypingHub</title>
      <meta name="description" content="Practice EPFO SSA (Social Security Assistant) typing test online for free. Real NTA exam pattern, 10,500 KDPH criteria." />
      <link rel="canonical" href="https://typinghub.in/epfo-ssa-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={epfoSsaData} />
  </div>
);

export default EPFOSSATest;
