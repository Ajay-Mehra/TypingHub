import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { rsmssbLdcData } from '../data/examData/rsmssbLdcData';
import { rssbPracticePreset } from '../data/rssbPracticePreset';

const config = {
  ...rssbPracticePreset,
  testName: 'RSMSSB LDC',
  passageCategory: 'RSMSSB LDC',
  showPassageLibrary: true,
};

const RSMSSBLDCTest: React.FC = () => (
  <div id="rsmssb-ldc-test-page">
    <Helmet>
      <title>RSMSSB LDC Typing Test 2026 — Free Hindi (Kruti Dev) &amp; English Speed Mock | TypingHub</title>
      <meta name="description" content="Free RSMSSB LDC typing practice for Rajasthan clerical aspirants: exam-style Hindi and English speed sessions with reports. Check your RSSB notice." />
      <link rel="canonical" href="https://typinghub.in/rsmssb-ldc-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={rsmssbLdcData} />
  </div>
);

export default RSMSSBLDCTest;
