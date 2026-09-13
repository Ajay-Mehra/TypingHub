import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { aiimsCrcData } from '../data/examData/aiimsCrcData';

const config = {
  testName: 'AIIMS CRC Test',
  timeLimit: 600,
  passageCategory: 'AIIMS CRC',
  qualificationCriteria: {
    minWpm: 35,
    minAccuracy: 95
  }
};

const AIIMSCRCTest: React.FC = () => (
  <div id="aiims-crc-test-page">
    <Helmet>
      <title>AIIMS CRC Typing Test — Free Medical Staff Practice | TypingHub</title>
      <meta name="description" content="Practice AIIMS CRE (Common Recruitment Examination) typing test online for free. Real AIIMS exam pattern, 35 WPM English / 30 WPM Hindi criteria with medical administrative passages and speed analytics." />
      <meta name="keywords" content="AIIMS CRC Typing Test, AIIMS CRE Typing Practice, AIIMS JAA typing online free, AIIMS LDC typing test" />
      <link rel="canonical" href="https://typinghub.in/aiims-crc-test" />
      <meta property="og:title" content="AIIMS CRC Typing Test — Free Medical Staff Practice | TypingHub" />
      <meta property="og:description" content="Practice AIIMS CRE typing test online with medical administrative passages, 10-minute timer, and WPM analytics." />
      <meta property="og:url" content="https://typinghub.in/aiims-crc-test" />
      <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "AIIMS CRC Typing Test",
        "description": "Free AIIMS CRE typing test practice online",
        "url": "https://typinghub.in/aiims-crc-test"
      })}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={aiimsCrcData} />
  </div>
);

export default AIIMSCRCTest;
