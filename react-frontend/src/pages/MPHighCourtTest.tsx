import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { mpHighCourtData } from '../data/examData/mpHighCourtData';

const config = {
  testName: 'MP High Court',
  timeLimit: 600,
  passageCategory: 'MP High Court',
  hindiMinWpm: 35,
  hindiLayout: 'remington' as const,
  defaultLanguage: 'hindi' as const,
  qualificationCriteria: { minWpm: 30, minAccuracy: 90 },
  // The page's speed and accuracy are TypingHub practice targets.
  evaluation: { practiceTarget: true },
};

const MPHighCourtTest: React.FC = () => (
  <div id="mp-high-court-test-page">
    <Helmet>
      <title>MP High Court AG3 Typing Test 2026 — Free 30 WPM Hindi Remington GAIL Mock | TypingHub</title>
      <meta name="description" content="Free MP High Court Assistant Grade-3 and Steno-Typist typing practice: 10-minute legal-text sessions with WPM and accuracy reports. Check your notice." />
      <link rel="canonical" href="https://typinghub.in/mp-high-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={mpHighCourtData} />
  </div>
);

export default MPHighCourtTest;
