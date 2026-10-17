import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { aiimsCrcData } from '../data/examData/aiimsCrcData';

const config = {
  testName: 'AIIMS CRE Test',
  timeLimit: 600,
  passageCategory: 'AIIMS CRC',
  hindiMinWpm: 30,
  qualificationCriteria: {
    minWpm: 35,
    minAccuracy: 95
  },
  // The page's speed and accuracy are TypingHub practice targets.
  evaluation: { practiceTarget: true },
};

const AIIMSCRCTest: React.FC = () => (
  <div id="aiims-crc-test-page">
    <Helmet>
      <title>AIIMS CRE Typing Test in Hindi & English — Free Medical Staff Practice | TypingHub</title>
      <meta name="description" content="Free AIIMS CRE typing practice for JAA / LDC aspirants: 10-minute sessions on medical-office passages with speed and accuracy reports. Check your AIIMS notice." />
      <meta name="keywords" content="AIIMS CRE Typing Test, AIIMS CRE Typing Practice, AIIMS JAA typing online free, AIIMS LDC typing test" />
      <link rel="canonical" href="https://typinghub.in/aiims-crc-test" />
      <meta property="og:title" content="AIIMS CRE Typing Test in Hindi & English — Free Medical Staff Practice | TypingHub" />
      <meta property="og:description" content="Practice AIIMS CRE typing test online with medical administrative passages, 10-minute timer, and WPM analytics." />
      <meta property="og:url" content="https://typinghub.in/aiims-crc-test" />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-aiims-cre.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "AIIMS CRE Typing Test",
        "description": "Free AIIMS CRE typing test practice online",
        "url": "https://typinghub.in/aiims-crc-test"
      })}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={aiimsCrcData} />
  </div>
);

export default AIIMSCRCTest;
