import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { upPoliceData } from '../data/examData/upPoliceData';

const config = {
  testName: 'UP Police Typing Test',
  timeLimit: 900,
  passageCategory: 'UP Police',
  hindiMinWpm: 25,
  hindiLayout: 'inscript' as const,
  qualificationCriteria: {
    minWpm: 30,
    minAccuracy: 85
  },
  // The page's speed and accuracy are TypingHub practice targets.
  evaluation: { practiceTarget: true },
};

const UPPoliceTest: React.FC = () => (
  <div id="up-police-test-page">
    <Helmet>
      <title>UP Police Typing Test 2026 — Free Computer Operator &amp; ASI Mock (Inscript) | TypingHub</title>
      <meta name="description" content="Free UP Police Computer Operator and ASI Clerk typing practice: English and Hindi sessions with speed and accuracy reports. Confirm rules in your UPPRPB notice." />
      <meta name="keywords" content="UP Police Typing Test, UP Police Computer Operator Typing Practice, Mangal Inscript typing online free, UPPRPB typing test" />
      <link rel="canonical" href="https://typinghub.in/up-police-test" />
      <meta property="og:title" content="UP Police Typing Test 2026 — Free Computer Operator &amp; ASI Mock (Inscript) | TypingHub" />
      <meta property="og:description" content="Practise UP Police-style typing online with English and Hindi passages, a 15-minute timer and WPM analytics." />
      <meta property="og:url" content="https://typinghub.in/up-police-test" />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-up-police.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "UP Police Typing Test",
        "description": "Free UP Police Computer Operator typing test practice online",
        "url": "https://typinghub.in/up-police-test"
      })}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={upPoliceData} />
  </div>
);

export default UPPoliceTest;
