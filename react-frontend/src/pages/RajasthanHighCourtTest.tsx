import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { rajasthanHighCourtData } from '../data/examData/rajasthanHighCourtData';

const config = {
  testName: 'Rajasthan High Court',
  timeLimit: 300,
  passageCategory: 'Rajasthan High Court',
  showPassageLibrary: true,
  hindiMinWpm: 25,
  // The court tests Hindi in Kruti Dev 010.
  hindiLayout: 'krutidev' as const,
  qualificationCriteria: { minWpm: 25, minAccuracy: 85 },
  // The page's speed and accuracy are TypingHub practice targets.
  evaluation: { practiceTarget: true },
};

const RajasthanHighCourtTest: React.FC = () => (
  <div id="rajasthan-high-court-test-page">
    <Helmet>
      <title>Rajasthan High Court LDC Typing Test 2026 — Free Kruti Dev Hindi &amp; English Mock | TypingHub</title>
      <meta name="description" content="Free Rajasthan High Court JJA / Clerk Grade-II typing practice: short 5-minute sessions on legal text with WPM and accuracy reports. Check your notice." />
      <link rel="canonical" href="https://typinghub.in/rajasthan-high-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={rajasthanHighCourtData} />
  </div>
);

export default RajasthanHighCourtTest;
