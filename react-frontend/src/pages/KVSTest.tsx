import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { kvsData } from '../data/examData/kvsData';

const config = {
  testName: 'KVS / NVS',
  timeLimit: 600,
  passageCategory: 'KVS / NVS',
  qualificationCriteria: {
    minWpm: 35,
    minAccuracy: 85
  }
};

const KVSTest: React.FC = () => (
  <div id="kvs-nvs-test-page">
    <Helmet>
      <title>KVS &amp; NVS Typing Test — Free LDC Practice | TypingHub</title>
      <meta name="description" content="Practice KVS / NVS (Kendriya &amp; Navodaya Vidyalaya) LDC / JSA typing test online for free. Real 10-minute exam pattern, 35 WPM English criteria." />
      <link rel="canonical" href="https://typinghub.in/kvs-nvs-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={kvsData} />
  </div>
);

export default KVSTest;
