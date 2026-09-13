import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { mpCpctData } from '../data/examData/mpCpctData';

const config = {
  testName: 'MP CPCT',
  timeLimit: 900,
  passageCategory: 'MP CPCT',
  qualificationCriteria: {
    minWpm: 30,
    minAccuracy: 85
  }
};

const MPCPCTTest: React.FC = () => (
  <div id="mp-cpct-test-page">
    <Helmet>
      <title>MP CPCT Typing Test — Free MP PEB Practice | TypingHub</title>
      <meta name="description" content="Practice MP CPCT (Computer Proficiency Certification Test) online for free. Real Madhya Pradesh exam pattern, 30 WPM English / 20 WPM Hindi speed criteria with score card rules." />
      <meta name="keywords" content="MP CPCT typing test, MP PEB CPCT practice online free, Madhya Pradesh CPCT typing test software, MP CPCT Hindi English speed test" />
      <link rel="canonical" href="https://typinghub.in/mp-cpct-test" />
      <meta property="og:title" content="MP CPCT Typing Test — Free MP PEB Practice | TypingHub" />
      <meta property="og:description" content="Practice MP CPCT typing test online with real exam pattern, 15-minute timed test, and WPM analytics." />
      <meta property="og:url" content="https://typinghub.in/mp-cpct-test" />
      <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "MP CPCT Typing Test",
        "description": "Free Madhya Pradesh CPCT typing test practice with official exam pattern",
        "url": "https://typinghub.in/mp-cpct-test"
      })}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={mpCpctData} />
  </div>
);

export default MPCPCTTest;
