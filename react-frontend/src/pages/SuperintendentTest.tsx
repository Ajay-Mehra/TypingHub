import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { superintendentData } from '../data/examData/superintendentData';

const config = {
  testName: 'Superintendent Test',
  timeLimit: 600,
  passageCategory: 'Superintendent',
  hindiMinWpm: 30,
  qualificationCriteria: {
    minWpm: 35,
    minAccuracy: 95
  },
  // The page's speed and accuracy are TypingHub practice targets.
  evaluation: { practiceTarget: true },
};

const SuperintendentTest: React.FC = () => (
  <div id="superintendent-test-page">
    <Helmet>
      <title>Superintendent Typing Test 2026 — 35 WPM English &amp; 30 WPM Hindi Practice | TypingHub</title>
      <meta name="description" content="Free Superintendent typing practice for supervisory clerical posts. Practise at 35 WPM English or 30 WPM Hindi in 10 minutes; check your own advertisement." />
      <meta name="keywords" content="Superintendent Typing Test, Office Superintendent Practice, Superintendent typing online free" />
      <link rel="canonical" href="https://typinghub.in/superintendent-test" />
      <meta property="og:title" content="Superintendent Typing Test 2026 — 35 WPM English &amp; 30 WPM Hindi Practice | TypingHub" />
      <meta property="og:description" content="Practice Superintendent typing test online with administrative passages, 10-minute timer, and WPM analytics." />
      <meta property="og:url" content="https://typinghub.in/superintendent-test" />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-superintendent.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "Superintendent Typing Test",
        "description": "Free Superintendent clerical typing test practice online",
        "url": "https://typinghub.in/superintendent-test"
      })}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={superintendentData} />
  </div>
);

export default SuperintendentTest;
