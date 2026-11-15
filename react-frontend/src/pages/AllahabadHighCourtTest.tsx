import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { allahabadHighCourtData } from '../data/examData/allahabadHighCourtData';
import { allahabadHighCourtPracticePreset } from '../data/nextExamPracticePresets';

const config = {
  ...allahabadHighCourtPracticePreset,
  testName: 'Allahabad High Court',
  passageCategory: 'Allahabad High Court',
};

const AllahabadHighCourtTest: React.FC = () => (
  <div id="allahabad-high-court-test-page">
    <Helmet>
      <title>Allahabad High Court Typing Test 2026 — Free 25 WPM RO/ARO &amp; Clerk Mock | TypingHub</title>
      <meta name="description" content="Allahabad High Court typing practice with separate RO/ARO 2021 English 20-minute and District Clerk 2024–25 English/Hindi 10-minute choices, distinct passages and diagnostic reports." />
      <link rel="canonical" href="https://typinghub.in/allahabad-high-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={allahabadHighCourtData} />
  </div>
);

export default AllahabadHighCourtTest;
