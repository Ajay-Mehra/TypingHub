import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine, { TypingEngineConfig } from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { mpHighCourtData } from '../data/examData/mpHighCourtData';
import { mpHighCourtPracticePreset } from '../data/mpHighCourtPracticePreset';

const config: TypingEngineConfig = {
  ...mpHighCourtPracticePreset,
  testName: 'MP High Court Assistant Grade-III Hindi',
  passageCategory: 'MP High Court',
  showPassageLibrary: true,
};

const MPHighCourtTest: React.FC = () => (
  <div id="mp-high-court-test-page">
    <Helmet>
      <title>MP High Court (MPHC) Assistant Grade-III Hindi Typing Test 2026 | TypingHub</title>
      <meta name="description" content="Free Hindi Remington GAIL practice for MP High Court district courts Assistant Grade-III. Practise 350 words in 10 minutes using Backspace for corrections." />
      <link rel="canonical" href="https://typinghub.in/mp-high-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={mpHighCourtData} />
  </div>
);

export default MPHighCourtTest;
