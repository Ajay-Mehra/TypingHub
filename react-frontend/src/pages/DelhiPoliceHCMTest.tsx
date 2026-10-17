import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { delhiPoliceHcmData } from '../data/examData/delhiPoliceHcmData';

const config = {
  testName: 'Delhi Police HCM',
  timeLimit: 600,
  passageCategory: 'Delhi Police HCM',
  hindiMinWpm: 25,
  qualificationCriteria: {
    minWpm: 30,
    minAccuracy: 90
  }
};

const DelhiPoliceHCMTest: React.FC = () => (
  <div id="delhi-police-hcm-test-page">
    <Helmet>
      <title>Delhi Police Head Constable Typing Test in Hindi & English — Free Practice | TypingHub</title>
      <meta name="description" content="Free Delhi Police HC (Ministerial) typing practice based on the SSC 2025 notice: 10 minutes, 30 WPM English or 25 WPM Hindi, with up to 25 typing marks." />
      <meta name="keywords" content="Delhi Police HCM typing test, Delhi Police Head Constable Ministerial typing test, Delhi Police HCM typing test software online free, Delhi police typing speed" />
      <link rel="canonical" href="https://typinghub.in/delhi-police-hcm-test" />
      <meta property="og:title" content="Delhi Police Head Constable Typing Test in Hindi & English — Free Practice | TypingHub" />
      <meta property="og:description" content="Practise Delhi Police HCM typing online in exam-style 10-minute sessions with English and Hindi passages and WPM analytics." />
      <meta property="og:url" content="https://typinghub.in/delhi-police-hcm-test" />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-delhi-police-hcm.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "Delhi Police Head Constable Typing Test",
        "description": "Free Delhi Police HCM typing practice based on the SSC 2025 notice",
        "url": "https://typinghub.in/delhi-police-hcm-test"
      })}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={delhiPoliceHcmData} />
  </div>
);

export default DelhiPoliceHCMTest;
