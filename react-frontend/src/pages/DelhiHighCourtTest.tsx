import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { delhiHighCourtData } from '../data/examData/delhiHighCourtData';

const config = {
  testName: 'Delhi High Court',
  timeLimit: 600,
  passageCategory: 'Delhi High Court',
  qualificationCriteria: { minWpm: 35, minAccuracy: 97 },
  // The 2026 notices allow mistakes up to 3%.
  evaluation: { profile: { kind: 'mistakePct' as const, maxPct: 3, source: 'Delhi High Court notice (practice estimate)' } },
};

const DelhiHighCourtTest: React.FC = () => (
  <div id="delhi-high-court-test-page">
    <Helmet>
      <title>Delhi High Court Typing Test 2026 — Free 40 WPM JJA &amp; SPA Practice | TypingHub</title>
      <meta name="description" content="Free Delhi High Court typing practice based on the 2026 notices: JJA 35 WPM and SPA / PA 40 WPM English in 10 minutes, with mistakes allowed up to 3%." />
      <link rel="canonical" href="https://typinghub.in/delhi-high-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={delhiHighCourtData} />
  </div>
);

export default DelhiHighCourtTest;
