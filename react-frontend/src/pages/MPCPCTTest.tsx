import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { mpCpctData } from '../data/examData/mpCpctData';
import { MP_CPCT_EVALUATION, MP_CPCT_PRACTICE_CRITERIA } from '../utils/mpCpctPractice';

const config = {
  testName: 'MP CPCT',
  timeLimit: 900,
  passageCategory: 'MP CPCT',
  hindiMinWpm: 20,
  qualificationCriteria: MP_CPCT_PRACTICE_CRITERIA,
  evaluation: MP_CPCT_EVALUATION,
  hindiLayout: 'remington' as const,
  showPassageLibrary: true,
};

const MPCPCTTest: React.FC = () => (
  <div id="mp-cpct-test-page">
    <Helmet>
      <title>MP CPCT Typing Test 2026 [TCS Pattern] — Free 15-Min Hindi &amp; English Mock (30 WPM) | TypingHub</title>
      <meta name="description" content="Free MP CPCT typing test practice 2026: 15-minute English (30 WPM) and Hindi (20 WPM in Remington GAIL & Inscript). Instant NWPM score, net speed & error report." />
      <meta name="keywords" content="MP CPCT typing test, CPCT practice online free, Madhya Pradesh CPCT typing test software, MP CPCT Hindi English speed test" />
      <link rel="canonical" href="https://typinghub.in/mp-cpct-test" />
      <meta property="og:title" content="MP CPCT Typing Test 2026 [TCS Pattern] — Free 15-Min Hindi &amp; English Mock (30 WPM) | TypingHub" />
      <meta property="og:description" content="Practise MP CPCT-style English and Hindi typing online with a 15-minute timer and WPM analytics." />
      <meta property="og:url" content="https://typinghub.in/mp-cpct-test" />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-mp-cpct.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "MP CPCT Typing Test",
        "description": "Free Madhya Pradesh CPCT typing test practice",
        "url": "https://typinghub.in/mp-cpct-test"
      })}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={mpCpctData} />
  </div>
);

export default MPCPCTTest;
