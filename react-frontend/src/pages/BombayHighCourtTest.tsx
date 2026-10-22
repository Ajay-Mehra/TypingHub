import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { bombayHighCourtData } from '../data/examData/bombayHighCourtData';

const config = {
  testName: 'Bombay High Court',
  timeLimit: 600,
  passageCategory: 'Bombay High Court',
  // Clerk applicants must already hold a 40 w.p.m. English certificate
  // (advertisement dated 8 Dec 2025: 400 words in 10 minutes).
  qualificationCriteria: { minWpm: 40, minAccuracy: 90 },
  // The page's speed and accuracy are TypingHub practice targets.
  evaluation: { practiceTarget: true },
};

const BombayHighCourtTest: React.FC = () => (
  <div id="bombay-high-court-test-page">
    <Helmet>
      <title>Bombay High Court Clerk Typing Test 2026 — Free 30 WPM Legal Practice | TypingHub</title>
      <meta name="description" content="Free Bombay High Court clerk and typist typing practice: 10-minute sessions on English legal passages with WPM and accuracy reports. Check your notice." />
      <link rel="canonical" href="https://typinghub.in/bombay-high-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={bombayHighCourtData} />
  </div>
);

export default BombayHighCourtTest;
