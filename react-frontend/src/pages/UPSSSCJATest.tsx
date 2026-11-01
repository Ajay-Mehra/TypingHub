import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { UPSSSC_JA_EVALUATION, UPSSSC_JA_PRACTICE_CRITERIA } from '../utils/upssscJaPractice';
import { upssscJaData } from '../data/examData/upssscJaData';

const config = {
  testName: 'UPSSSC Junior Assistant',
  timeLimit: 300,
  passageCategory: 'UPSSSC Junior Assistant',
  hindiMinWpm: 25,
  qualificationCriteria: UPSSSC_JA_PRACTICE_CRITERIA,
  evaluation: UPSSSC_JA_EVALUATION,
  hindiLayout: 'inscript' as const,
  showPassageLibrary: true,
};

const UPSSSCJATest: React.FC = () => (
  <div id="upsssc-junior-assistant-test-page">
    <Helmet>
      <title>UPSSSC Junior Assistant Typing Test — Hindi &amp; English Practice | TypingHub</title>
      <meta name="description" content="Free UPSSSC Junior Assistant typing practice: separate 5-minute English and Hindi drills, 30/25 WPM targets and historical first-five-mistakes deductions." />
      <link rel="canonical" href="https://typinghub.in/upsssc-junior-assistant-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={upssscJaData} />
  </div>
);

export default UPSSSCJATest;
