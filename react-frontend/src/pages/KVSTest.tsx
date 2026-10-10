import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { kvsData } from '../data/examData/kvsData';

const config = {
  testName: 'KVS / NVS',
  timeLimit: 600,
  passageCategory: 'KVS / NVS',
  hindiMinWpm: 30,
  qualificationCriteria: {
    minWpm: 35,
    minAccuracy: 85
  }
};

const KVSTest: React.FC = () => (
  <div id="kvs-nvs-test-page">
    <Helmet>
      <title>KVS &amp; NVS Typing Test in Hindi &amp; English — Free LDC Practice | TypingHub</title>
      <meta name="description" content="Free KVS JSA typing practice. Per Corrigendum-2 (Dec 2025), KVS JSA needs 35 WPM English or 30 WPM Hindi on computer. NVS candidates: check your own notice." />
      <link rel="canonical" href="https://typinghub.in/kvs-nvs-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={kvsData} />
  </div>
);

export default KVSTest;
