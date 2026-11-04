import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { biharPoliceData } from '../data/examData/biharPoliceData';

const config = {
  testName: 'Bihar Police Typing Test',
  timeLimit: 600,
  passageCategory: 'Bihar Police',
  showPassageLibrary: true,
  hindiMinWpm: 30,
  qualificationCriteria: {
    minWpm: 30,
    minAccuracy: 90
  },
  // The page's speed and accuracy are TypingHub practice targets.
  evaluation: { practiceTarget: true },
};

const BiharPoliceTest: React.FC = () => (
  <div id="bihar-police-test-page">
    <Helmet>
      <title>Bihar Police Typing Test 2026 — Free Steno &amp; DEO Mock (30 WPM) | TypingHub</title>
      <meta name="description" content="Free Bihar Police typing practice for Steno ASI, DEO and clerical aspirants: 10-minute English or Hindi sessions with speed reports. Check your BPSSC/CSBC notice." />
      <meta name="keywords" content="Bihar Police Typing Test, Bihar Police Steno Typing Practice, BPSSC typing online free, Bihar Police DEO test" />
      <link rel="canonical" href="https://typinghub.in/bihar-police-test" />
      <meta property="og:title" content="Bihar Police Typing Test 2026 — Free Steno &amp; DEO Mock (30 WPM) | TypingHub" />
      <meta property="og:description" content="Practise Bihar Police-style typing online with English and Hindi passages, a 10-minute timer and WPM analytics." />
      <meta property="og:url" content="https://typinghub.in/bihar-police-test" />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-bihar-police.jpg" />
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
