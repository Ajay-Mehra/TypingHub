import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { juniorAssistantData } from '../data/examData/juniorAssistantData';
import { juniorAssistantPractice } from '../data/finalExamPracticePresets';

const config = {
  ...juniorAssistantPractice,
  testName: 'Junior Assistant Test',
  passageCategory: 'Junior Assistant',
  showPassageLibrary: true,
};

const JuniorAssistantTest: React.FC = () => (
  <div id="junior-assistant-test-page">
    <Helmet>
      <title>Junior Assistant Typing Test 2026 — 30 WPM English &amp; 25 WPM Hindi Practice | TypingHub</title>
      <meta name="description" content="Free Junior Assistant typing practice for state and central clerical posts. Practise at 30 WPM English or 25 WPM Hindi in 10 minutes; check your advertisement." />
      <meta name="keywords" content="Junior Assistant Typing Test, Junior Clerk Typing Practice, State Junior Assistant typing online free" />
      <link rel="canonical" href="https://typinghub.in/junior-assistant-test" />
      <meta property="og:title" content="Junior Assistant Typing Test 2026 — 30 WPM English &amp; 25 WPM Hindi Practice | TypingHub" />
      <meta property="og:description" content="Practice Junior Assistant typing test online with administrative passages, 10-minute timer, and WPM analytics." />
      <meta property="og:url" content="https://typinghub.in/junior-assistant-test" />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-junior-assistant.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "Junior Assistant Typing Test",
        "description": "Free Junior Assistant typing skill test practice online",
        "url": "https://typinghub.in/junior-assistant-test"
      })}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector />
    <ExamInfoContent data={juniorAssistantData} />
  </div>
);

export default JuniorAssistantTest;
