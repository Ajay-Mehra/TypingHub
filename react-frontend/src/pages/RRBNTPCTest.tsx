import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { rrbNtpcData } from '../data/examData/rrbNtpcData';

const config = {
  testName: 'RRB NTPC Typing Test',
  timeLimit: 600,
  passageCategory: 'RRB NTPC',
  hindiMinWpm: 25,
  qualificationCriteria: {
    minWpm: 30,
    minAccuracy: 95
  },
  // CEN 06/2024 CBTST: 5% of words ignored, then 10 words per mistake;
  // editing tools are not permitted; a candidate who finishes may retype from the top.
  evaluation: { profile: { kind: 'allowance' as const, allowancePct: 5, wordsPerMistake: 10, source: 'RRB CBTST (CEN 06/2024)' }, allowRetype: true },
  disableBackspace: true,
  lockBackspaceSetting: true,
};

const RRBNTPCTest: React.FC = () => (
  <div id="rrb-ntpc-test-page">
    <Helmet>
      <title>RRB NTPC Typing Test 2026 — Free 10-Min CBTST Mock (30 WPM / 5% Mistake Rule) | TypingHub</title>
      <meta name="description" content={"Free RRB NTPC typing test practice 2026 (CBTST): 10-minute 30 WPM English / 25 WPM Hindi in Kruti Dev & Mangal, Backspace disabled, scored strictly by RRB 5% error rule."} />
      <meta name="keywords" content="RRB NTPC Typing Test, Railway Skill Test Practice, RRB NTPC typing online free, Sr Clerk typing test, CBTST practice" />
      <link rel="canonical" href="https://typinghub.in/rrb-ntpc-test" />
      <meta property="og:title" content="RRB NTPC Typing Test 2026 — Free 10-Min CBTST Mock (30 WPM / 5% Mistake Rule) | TypingHub" />
      <meta property="og:description" content="Practise RRB NTPC-style typing online with English and Hindi passages, a 10-minute timer and WPM analytics." />
      <meta property="og:url" content="https://typinghub.in/rrb-ntpc-test" />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-rrb-ntpc.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "RRB NTPC Typing Test",
        "description": "Free RRB NTPC Railway typing skill test practice online",
        "url": "https://typinghub.in/rrb-ntpc-test"
      })}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={rrbNtpcData} />
  </div>
);

export default RRBNTPCTest;
