import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { rajasthanHighCourtData } from '../data/examData/rajasthanHighCourtData';
import { rajasthanHighCourtPracticePreset } from '../data/rajasthanHighCourtPracticePreset';

const config = {
  ...rajasthanHighCourtPracticePreset,
  testName: 'Rajasthan High Court',
  passageCategory: 'Rajasthan High Court',
  showPassageLibrary: true,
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
