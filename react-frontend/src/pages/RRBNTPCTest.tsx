import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { rrbNtpcData } from '../data/examData/rrbNtpcData';

const config = {
  testName: 'RRB NTPC Typing Test',
  timeLimit: 600,
  passageCategory: 'RRB NTPC',
  qualificationCriteria: {
    minWpm: 30,
    minAccuracy: 95
  }
};

const RRBNTPCTest: React.FC = () => (
  <div id="rrb-ntpc-test-page">
    <Helmet>
      <title>RRB NTPC Typing Test — Free Railway Skill Test Practice | TypingHub</title>
      <meta name="description" content="Practice official RRB NTPC CBTST (Computer Based Typing Skill Test) online for free. Real Railway exam pattern, 30 WPM English / 25 WPM Hindi criteria with no backspace practice mode." />
      <meta name="keywords" content="RRB NTPC Typing Test, Railway Skill Test Practice, RRB NTPC typing online free, Sr Clerk typing test, CBTST practice" />
      <link rel="canonical" href="https://typinghub.in/rrb-ntpc-test" />
      <meta property="og:title" content="RRB NTPC Typing Test — Free Railway Skill Test Practice | TypingHub" />
      <meta property="og:description" content="Practice RRB NTPC typing skill test online with official Railway passages, 10-minute timer, and WPM analytics." />
      <meta property="og:url" content="https://typinghub.in/rrb-ntpc-test" />
      <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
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
