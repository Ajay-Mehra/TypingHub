import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { bombayHighCourtData } from '../data/examData/bombayHighCourtData';
import { bombayClerkPractice } from '../data/courtPracticePresets';

const config = {
  ...bombayClerkPractice,
  testName: 'Bombay High Court',
  passageCategory: 'Bombay High Court',
  showPassageLibrary: true,
};

const BombayHighCourtTest: React.FC = () => (
  <div id="bombay-high-court-test-page">
    <Helmet>
      <title>Bombay High Court Clerk Typing Test 2026 — Free 40 WPM Practice | TypingHub</title>
      <meta name="description" content="Free Bombay High Court clerk and typist typing practice: 10-minute sessions on English legal passages with WPM and accuracy reports. Check your notice." />
      <link rel="canonical" href="https://typinghub.in/bombay-high-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={bombayHighCourtData} />
  </div>
);

export default BombayHighCourtTest;
