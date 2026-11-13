import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { epfoSsaData } from '../data/examData/epfoSsaData';
import { epfoSsaPracticePreset } from '../data/epfoSsaPracticePreset';

const config = {
  testName: 'EPFO SSA',
  ...epfoSsaPracticePreset,
  passageCategory: 'EPFO SSA',
  showPassageLibrary: true,
};

const EPFOSSATest: React.FC = () => (
  <div id="epfo-ssa-test-page">
    <Helmet>
      <title>EPFO SSA Typing Test 2026 — Free 35 WPM English &amp; 30 WPM Hindi Mock | TypingHub</title>
      <meta name="description" content="Free EPFO SSA skill test practice. The 2023 recruitment required 35 WPM English (10,500 KDPH) or 30 WPM Hindi (9,000 KDPH). Check the next EPFO notice." />
      <link rel="canonical" href="https://typinghub.in/epfo-ssa-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={epfoSsaData} />
  </div>
);

export default EPFOSSATest;
