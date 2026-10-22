import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { punjabHaryanaHighCourtData } from '../data/examData/punjabHaryanaHighCourtData';

const config = {
  testName: 'Punjab & Haryana High Court',
  timeLimit: 600,
  passageCategory: 'Punjab & Haryana High Court',
  qualificationCriteria: { minWpm: 30, minAccuracy: 92 },
  // The page's speed and accuracy are TypingHub practice targets.
  evaluation: { practiceTarget: true },
};

const PunjabHaryanaHighCourtTest: React.FC = () => (
  <div id="punjab-haryana-high-court-test-page">
    <Helmet>
      <title>Punjab &amp; Haryana High Court Clerk Typing Test 2026 — Free 30 WPM Practice | TypingHub</title>
      <meta name="description" content="Free Punjab &amp; Haryana High Court clerk typing practice: 10-minute sessions on English legal passages with WPM and accuracy reports. Check your advertisement." />
      <link rel="canonical" href="https://typinghub.in/punjab-haryana-high-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={punjabHaryanaHighCourtData} />
  </div>
);

export default PunjabHaryanaHighCourtTest;
