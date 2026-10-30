import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { delhiHighCourtData } from '../data/examData/delhiHighCourtData';
import { DELHI_HIGH_COURT_TARGETS, DELHI_HIGH_COURT_EVALUATION } from '../utils/delhiHighCourtPractice';

const config = {
  testName: 'Delhi High Court',
  timeLimit: 600,
  passageCategory: 'Delhi High Court',
  qualificationCriteria: { minWpm: 40, minAccuracy: 97 },
  // The 2026 notices allow mistakes up to 3%.
  evaluation: DELHI_HIGH_COURT_EVALUATION,
  practiceTargets: DELHI_HIGH_COURT_TARGETS,
};

const DelhiHighCourtTest: React.FC = () => (
  <div id="delhi-high-court-test-page">
    <Helmet>
      <title>Delhi High Court Typing Test 2026 — 35 / 40 WPM JJA, SPA &amp; PA Practice | TypingHub</title>
      <meta name="description" content="Free Delhi High Court typing practice based on the 2026 notices: JJA 35 WPM and SPA / PA 40 WPM English in 10 minutes, with mistakes allowed up to 3%." />
      <link rel="canonical" href="https://typinghub.in/delhi-high-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={delhiHighCourtData} />
  </div>
);

export default DelhiHighCourtTest;
