import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { patnaHighCourtData } from '../data/examData/patnaHighCourtData';

const config = {
  testName: 'Patna High Court',
  timeLimit: 600,
  passageCategory: 'Patna High Court',
  hindiMinWpm: 30,
  hindiLayout: 'remington' as const,
  qualificationCriteria: { minWpm: 40, minAccuracy: 95 },
  // The court's own FAQ gives 85% accuracy for the Hindi test.
  hindiMinAccuracy: 85,
  // The page's speed and accuracy are TypingHub practice targets.
  evaluation: { practiceTarget: true },
};

const PatnaHighCourtTest: React.FC = () => (
  <div id="patna-high-court-test-page">
    <Helmet>
      <title>Patna High Court Computer Operator Typing in Hindi & English — Free Practice | TypingHub</title>
      <meta name="description" content="Free Patna High Court typing practice for Assistant and Computer Operator aspirants: 10-minute legal-text sessions with WPM and accuracy reports." />
      <link rel="canonical" href="https://typinghub.in/patna-high-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={patnaHighCourtData} />
  </div>
);

export default PatnaHighCourtTest;
