import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { patnaHighCourtData } from '../data/examData/patnaHighCourtData';

const config = {
  testName: 'Patna High Court',
  timeLimit: 600,
  passageCategory: 'Patna High Court',
  showPassageLibrary: true,
  hindiMinWpm: 30,
  hindiLayout: 'remington' as const,
  qualificationCriteria: { minWpm: 40, minAccuracy: 95 },
  // PHC/02/2026 Annexure I gives 85% as the Hindi minimum.
  hindiMinAccuracy: 85,
  // The page's speed and accuracy are TypingHub practice targets.
  evaluation: { practiceTarget: true },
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
