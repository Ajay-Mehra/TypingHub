import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { rrbNtpcData } from '../data/examData/rrbNtpcData';
import { RRB_NTPC_EVALUATION, RRB_NTPC_PRACTICE_CRITERIA } from '../utils/rrbNtpcPractice';
import RRBCycleNotice from '../components/common/RRBCycleNotice';

const config = {
  testName: 'RRB NTPC Typing Test',
  timeLimit: 600,
  passageCategory: 'RRB NTPC',
  hindiMinWpm: 25,
  qualificationCriteria: RRB_NTPC_PRACTICE_CRITERIA,
  evaluation: RRB_NTPC_EVALUATION,
  showPassageLibrary: true,
  disableBackspace: true,
  lockBackspaceSetting: true,
};

const RRBNTPCTest: React.FC = () => (
  <div id="rrb-ntpc-test-page">
    <Helmet>
      <title>RRB NTPC Typing Test — Free 10-Min CBTST Practice (30/25 WPM) | TypingHub</title>
      <meta name="description" content="Free RRB NTPC CBTST-style practice for applicable CENs: 10 minutes, 30 WPM English / 25 WPM Hindi, no-Backspace practice and Easy-to-Hard passages. Read the 2026 notification update." />
      <meta name="keywords" content="RRB NTPC Typing Test, Railway Skill Test Practice, RRB NTPC typing online free, Sr Clerk typing test, CBTST practice" />
      <link rel="canonical" href="https://typinghub.in/rrb-ntpc-test" />
      <meta property="og:title" content="RRB NTPC Typing Test — Free 10-Min CBTST Practice (30/25 WPM) | TypingHub" />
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
    <RRBCycleNotice />
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={rrbNtpcData} />
  </div>
);

export default RRBNTPCTest;
