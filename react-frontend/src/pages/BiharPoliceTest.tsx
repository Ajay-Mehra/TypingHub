import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { biharPoliceData } from '../data/examData/biharPoliceData';

const config = {
  testName: 'Bihar Police Typing Test',
  timeLimit: 600,
  passageCategory: 'Bihar Police',
  qualificationCriteria: {
    minWpm: 30,
    minAccuracy: 90
  }
};

const BiharPoliceTest: React.FC = () => (
  <div id="bihar-police-test-page">
    <Helmet>
      <title>Bihar Police Typing Test — Free Steno & DEO Practice | TypingHub</title>
      <meta name="description" content="Practice Bihar Police ASI Steno & DEO typing test online for free. Official BPSSC exam pattern, 30 WPM English / 30 WPM Hindi (Mangal/Kruti Dev) criteria with speed analytics." />
      <meta name="keywords" content="Bihar Police Typing Test, Bihar Police Steno Typing Practice, BPSSC typing online free, Bihar Police DEO test" />
      <link rel="canonical" href="https://typinghub.in/bihar-police-test" />
      <meta property="og:title" content="Bihar Police Typing Test — Free Steno & DEO Practice | TypingHub" />
      <meta property="og:description" content="Practice Bihar Police typing test online with official passages, 10-minute timer, and WPM analytics." />
      <meta property="og:url" content="https://typinghub.in/bihar-police-test" />
      <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "Bihar Police Typing Test",
        "description": "Free Bihar Police Steno & DEO typing test practice online",
        "url": "https://typinghub.in/bihar-police-test"
      })}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={biharPoliceData} />
  </div>
);

export default BiharPoliceTest;
