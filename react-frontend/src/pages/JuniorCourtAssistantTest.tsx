import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { juniorCourtAssistantData } from '../data/examData/juniorCourtAssistantData';

const config = {
  testName: 'Jr. Court Assistant',
  timeLimit: 600,
  passageCategory: 'Junior Court Assistant',
  qualificationCriteria: {
    minWpm: 35,
    minAccuracy: 97
  },
  // The page's speed and accuracy are TypingHub practice targets.
  evaluation: { practiceTarget: true },
};

const JuniorCourtAssistantTest: React.FC = () => (
  <div id="junior-court-assistant-test-page">
    <Helmet>
      <title>Junior Court Assistant Typing Test — Free Legal Practice | TypingHub</title>
      <meta name="description" content="Free Junior Court Assistant typing practice for High Court and district court aspirants. Practise English legal text at 35 WPM in 10 minutes; check your notice." />
      <meta name="keywords" content="Junior Court Assistant Typing Test, JCA Typing Practice, Court Assistant typing online free" />
      <link rel="canonical" href="https://typinghub.in/junior-court-assistant-test" />
      <meta property="og:title" content="Junior Court Assistant Typing Test — Free Legal Practice | TypingHub" />
      <meta property="og:description" content="Practice Junior Court Assistant typing test online with legal judgment passages, 10-minute timer, and WPM analytics." />
      <meta property="og:url" content="https://typinghub.in/junior-court-assistant-test" />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-junior-court-assistant.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "Junior Court Assistant Typing Test",
        "description": "Free Junior Court Assistant legal typing test practice online",
        "url": "https://typinghub.in/junior-court-assistant-test"
      })}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={juniorCourtAssistantData} />
  </div>
);

export default JuniorCourtAssistantTest;
