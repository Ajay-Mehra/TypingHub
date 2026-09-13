import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { supremeCourtJcaData } from '../data/examData/supremeCourtJcaData';

const config = {
  testName: 'Supreme Court JCA',
  timeLimit: 600,
  passageCategory: 'supreme-court-jca',
  qualificationCriteria: {
    minWpm: 35,
    minAccuracy: 97
  }
};

const SupremeCourtJCATest: React.FC = () => (
  <div id="supreme-court-jca-test-page">
    <Helmet>
      <title>Supreme Court JCA Typing Test — Free SCI Practice | TypingHub</title>
      <meta name="description" content="Practice Supreme Court JCA (Junior Court Assistant) typing test online for free. Real SCI exam pattern, 35 WPM English criteria with legal judgment passages and speed analytics." />
      <meta name="keywords" content="Supreme Court JCA Typing Test, SCI JCA Typing Practice, Junior Court Assistant SCI typing, Supreme Court legal typing online free" />
      <link rel="canonical" href="https://typinghub.in/supreme-court-jca-test" />
      <meta property="og:title" content="Supreme Court JCA Typing Test — Free SCI Practice | TypingHub" />
      <meta property="og:description" content="Practice Supreme Court JCA typing test online with real SCI judgment passages, 10-minute timed test, and WPM analytics." />
      <meta property="og:url" content="https://typinghub.in/supreme-court-jca-test" />
      <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "Supreme Court JCA Typing Test",
        "description": "Free Supreme Court Junior Court Assistant typing test practice",
        "url": "https://typinghub.in/supreme-court-jca-test"
      })}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={supremeCourtJcaData} />
  </div>
);

export default SupremeCourtJCATest;
