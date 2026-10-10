import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { sscChslData } from '../data/examData/sscChslData';

const config = {
  testName: 'SSC CHSL',
  timeLimit: 600, // 10 minutes (600s) for LDC/JSA
  passageCategory: 'SSC CHSL',
  hindiMinWpm: 30,
  qualificationCriteria: {
    minWpm: 35,
    minAccuracy: 93
  }
};

const SSCCHSLTest: React.FC = () => {
  return (
    <div id="ssc-chsl-test-page">
      <Helmet>
        <title>SSC CHSL Typing Test in Hindi & English — Free Skill Test Practice | TypingHub</title>
        <meta name="description" content="Free SSC CHSL typing practice with a 10-minute LDC/JSA timer, speed and error feedback. Compare LDC/JSA and DEO requirements using official notice references." />
        <meta name="keywords" content="SSC CHSL typing test, SSC CHSL skill test, LDC typing test 35 wpm, JSA typing practice, DEO skill test, SSC CHSL error evaluation rules" />
        <link rel="canonical" href="https://typinghub.in/ssc-chsl-test" />
        <meta property="og:title" content="SSC CHSL Typing Test in Hindi & English — Free Skill Test Practice | TypingHub" />
        <meta property="og:description" content="Independent SSC CHSL typing practice, error analysis and post-specific preparation guidance." />
        <meta property="og:url" content="https://typinghub.in/ssc-chsl-test" />
        <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="TypingHub" />
        <script type="application/ld+json">{JSON.stringify([
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            "name": "SSC CHSL Typing Test in Hindi & English — Free Skill Test Practice | TypingHub",
            "description": "Free SSC CHSL typing practice with timed passages and error feedback",
            "url": "https://typinghub.in/ssc-chsl-test"
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": (sscChslData.faqs || []).map(faq => ({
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

      {/* Typing Engine Component */}
      <TypingEngine config={config} hideDurationSelector={true} />

      {/* Standardized Exam Info Component */}
      <ExamInfoContent data={sscChslData} />
    </div>
  );
};

export default SSCCHSLTest;
