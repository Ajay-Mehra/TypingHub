import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { upssscJaData } from '../data/examData/upssscJaData';

const config = {
  testName: 'UPSSSC Junior Assistant',
  timeLimit: 300,
  passageCategory: 'UPSSSC Junior Assistant',
  hindiMinWpm: 25,
  qualificationCriteria: {
    minWpm: 30,
    minAccuracy: 85
  },
  // The page's speed and accuracy are TypingHub practice targets.
  evaluation: { practiceTarget: true },
};

const UPSSSCJATest: React.FC = () => (
  <div id="upsssc-junior-assistant-test-page">
    <Helmet>
      <title>UPSSSC Junior Assistant Typing Test 2026 — 25 WPM Hindi &amp; 30 WPM English Mock | TypingHub</title>
      <meta name="description" content="Free UPSSSC Junior Assistant typing practice. Per coverage of Advt 12-Exam/2024: 30 WPM English and 25 WPM Hindi, 5 minutes each. Confirm in your notice." />
      <link rel="canonical" href="https://typinghub.in/upsssc-junior-assistant-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={upssscJaData} />
  </div>
);

export default UPSSSCJATest;
