import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { superintendentData } from '../data/examData/superintendentData';

const config = {
  testName: 'Superintendent Test',
  timeLimit: 600,
  passageCategory: 'Superintendent',
  qualificationCriteria: {
    minWpm: 35,
    minAccuracy: 95
  }
};

const SuperintendentTest: React.FC = () => (
  <div id="superintendent-test-page">
    <Helmet>
      <title>Superintendent Typing Test — Free Clerical Practice | TypingHub</title>
      <meta name="description" content="Practice Superintendent typing test online for free. Real exam pattern, 35 WPM English / 30 WPM Hindi criteria with administrative passages and speed analytics." />
      <meta name="keywords" content="Superintendent Typing Test, Office Superintendent Practice, Superintendent typing online free" />
      <link rel="canonical" href="https://typinghub.in/superintendent-test" />
      <meta property="og:title" content="Superintendent Typing Test — Free Clerical Practice | TypingHub" />
      <meta property="og:description" content="Practice Superintendent typing test online with administrative passages, 10-minute timer, and WPM analytics." />
      <meta property="og:url" content="https://typinghub.in/superintendent-test" />
      <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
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
