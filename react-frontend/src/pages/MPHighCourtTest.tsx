import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine, { TypingEngineConfig } from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { mpHighCourtData } from '../data/examData/mpHighCourtData';

const config: TypingEngineConfig = {
  testName: 'MP High Court AG-III Hindi',
  timeLimit: 600,
  passageCategory: 'MP High Court',
  hindiMinWpm: 35,
  hindiLayout: 'remington',
  defaultLanguage: 'hindi',
  practiceLanguages: ['hindi'],
  referenceWordLimit: { hindi: 350 },
  qualificationCriteria: { minWpm: 35, minAccuracy: 90 },
  showPassageLibrary: true,
  // The page's speed and accuracy are TypingHub practice targets.
  evaluation: { practiceTarget: true },
};

const MPHighCourtTest: React.FC = () => (
  <div id="mp-high-court-test-page">
    <Helmet>
      <title>MP High Court AG-III Hindi Typing Test 2026 — 350 Words, 10 Minutes | TypingHub</title>
      <meta name="description" content="Free Hindi Remington GAIL practice for MP High Court district courts Assistant Grade-III. Practise 350 words in 10 minutes using Backspace for corrections." />
      <link rel="canonical" href="https://typinghub.in/mp-high-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={mpHighCourtData} />
  </div>
);

export default MPHighCourtTest;
