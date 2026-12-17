import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { sscChslData } from '../data/examData/sscChslData';
import { SSC_CHSL_EVALUATION, SSC_CHSL_PRACTICE_CRITERIA } from '../utils/sscChslPractice';
import { examUniqueCopy } from '../data/examUniqueCopy';

const { pageTitle, description } = examUniqueCopy['ssc-chsl-test'];
const config = {
  testName: 'SSC CHSL',
  timeLimit: 600, // 10 minutes (600s) for LDC/JSA
  passageCategory: 'SSC CHSL',
  hindiMinWpm: 30,
  qualificationCriteria: SSC_CHSL_PRACTICE_CRITERIA,
  evaluation: SSC_CHSL_EVALUATION,
  showPassageLibrary: true,
};

const SSCCHSLTest: React.FC = () => {
  return (
    <div id="ssc-chsl-test-page">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={description} />
        <meta name="keywords" content="SSC CHSL typing test, SSC CHSL skill test, LDC typing test 35 wpm, JSA typing practice, DEO skill test, SSC CHSL error evaluation rules" />
        <link rel="canonical" href="https://typinghub.in/ssc-chsl-test" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content="https://typinghub.in/ssc-chsl-test" />
        <meta property="og:image" content="https://typinghub.in/images/og/exam-ssc-chsl.jpg" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="TypingHub" />
        <script type="application/ld+json">{JSON.stringify([
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            "name": "SSC CHSL Typing Test 2026 – Free LDC/JSA Mock, 10 Min",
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
