import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { sscCglData } from '../data/examData/sscCglData';

const config = {
  testName: 'SSC CGL',
  timeLimit: 900,
  passageCategory: 'SSC CGL',
  qualificationCriteria: {
    minWpm: 27,
    minAccuracy: 85
  }
};

const SSCCGLTest: React.FC = () => {
  return (
    <div id="ssc-cgl-test-page">
      <Helmet>
        <title>SSC CGL Typing Test — Free DEST Practice | TypingHub</title>
        <meta name="description" content="Practice SSC CGL DEST typing test online for free. Real exam pattern, 15-minute timed test, English typing with speed and accuracy tracking. Prepare for Tax Assistant and other SSC CGL posts." />
        <meta name="keywords" content="SSC CGL typing test, DEST practice, SSC CGL DEST online, free typing test SSC, Tax Assistant typing, SSC CGL typing speed" />
        <link rel="canonical" href="https://typinghub.in/ssc-cgl-test" />
        <meta property="og:title" content="SSC CGL Typing Test — Free DEST Practice | TypingHub" />
        <meta property="og:description" content="Practice SSC CGL DEST typing test online for free. Real exam pattern with 15-minute timed sessions." />
        <meta property="og:url" content="https://typinghub.in/ssc-cgl-test" />
        <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="TypingHub" />
        <script type="application/ld+json">{JSON.stringify([
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            "name": "SSC CGL Typing Test — Free DEST Practice | TypingHub",
            "description": "Free SSC CGL DEST typing practice with real exam pattern",
            "url": "https://typinghub.in/ssc-cgl-test"
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": (sscCglData.faqs || []).map(faq => ({
              "@type": "Question",
              "name": faq.q,
              "acceptedAnswer": {
                "@type": "Answer",
                "text": faq.a
              }
            }))
          }
        ])}</script>
      </Helmet>
      <TypingEngine config={config} hideDurationSelector={true} />
      <ExamInfoContent data={sscCglData} />
    </div>
  );
};

export default SSCCGLTest;
