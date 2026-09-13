import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { upPoliceData } from '../data/examData/upPoliceData';

const config = {
  testName: 'UP Police Typing Test',
  timeLimit: 900,
  passageCategory: 'UP Police',
  qualificationCriteria: {
    minWpm: 30,
    minAccuracy: 85
  }
};

const UPPoliceTest: React.FC = () => (
  <div id="up-police-test-page">
    <Helmet>
      <title>UP Police Typing Test — Free Computer Operator Practice | TypingHub</title>
      <meta name="description" content="Practice UP Police Computer Operator typing test online for free. Official UPPRPB exam pattern, 30 WPM English / 25 WPM Hindi (Mangal Inscript font) criteria with speed analytics." />
      <meta name="keywords" content="UP Police Typing Test, UP Police Computer Operator Typing Practice, Mangal Inscript typing online free, UPPRPB typing test" />
      <link rel="canonical" href="https://typinghub.in/up-police-test" />
      <meta property="og:title" content="UP Police Typing Test — Free Computer Operator Practice | TypingHub" />
      <meta property="og:description" content="Practice UP Police Computer Operator typing test online with Mangal Inscript passages, 15-minute timer, and WPM analytics." />
      <meta property="og:url" content="https://typinghub.in/up-police-test" />
      <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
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
