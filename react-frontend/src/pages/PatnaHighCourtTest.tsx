import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { patnaHighCourtData } from '../data/examData/patnaHighCourtData';
import { patnaHighCourtPracticePreset } from '../data/patnaHighCourtPracticePreset';

const config = {
  ...patnaHighCourtPracticePreset,
  testName: 'Patna High Court',
  passageCategory: 'Patna High Court',
  showPassageLibrary: true,
};

const PatnaHighCourtTest: React.FC = () => (
  <div id="patna-high-court-test-page">
    <Helmet>
      <title>Patna High Court Typing Test 2026 — Free Computer Operator &amp; Typist Mock | TypingHub</title>
      <meta name="description" content="Free 10-minute English and Hindi typing practice for the Patna High Court Computer Operator-cum-Typist post, with WPM and accuracy reports." />
      <link rel="canonical" href="https://typinghub.in/patna-high-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={patnaHighCourtData} />
  </div>
);

export default PatnaHighCourtTest;
