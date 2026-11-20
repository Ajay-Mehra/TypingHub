import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { punjabHaryanaHighCourtData } from '../data/examData/punjabHaryanaHighCourtData';
import { ssscClerkPractice } from '../data/courtPracticePresets';

const config = {
  ...ssscClerkPractice,
  testName: 'Punjab & Haryana High Court',
  passageCategory: 'Punjab & Haryana High Court',
  showPassageLibrary: true,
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
