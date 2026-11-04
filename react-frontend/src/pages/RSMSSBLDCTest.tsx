import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { rsmssbLdcData } from '../data/examData/rsmssbLdcData';

const config = {
  testName: 'RSMSSB LDC',
  timeLimit: 600,
  passageCategory: 'RSMSSB LDC',
  showPassageLibrary: true,
  hindiMinWpm: 25,
  // RSSB tests Hindi in DevLys 010, the Kruti Dev key layout.
  hindiLayout: 'krutidev' as const,
  qualificationCriteria: {
    minWpm: 28,
    minAccuracy: 85
  },
  // The page's speed and accuracy are TypingHub practice targets.
  evaluation: { practiceTarget: true },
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
