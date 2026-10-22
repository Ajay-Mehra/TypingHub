import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { emrsJsaData } from '../data/examData/emrsJsaData';

const config = {
  testName: 'EMRS JSA',
  timeLimit: 600,
  passageCategory: 'EMRS JSA',
  hindiMinWpm: 30,
  qualificationCriteria: {
    minWpm: 35,
    minAccuracy: 95
  }
};

const PAGE_TITLE = 'EMRS JSA Typing Test in Hindi & English — Free 35 WPM Practice | TypingHub';
const PAGE_DESCRIPTION = 'EMRS (NESTS) Junior Secretariat Assistant typing practice: 35 WPM English or 30 WPM Hindi on computer, a qualifying skill test after the Tier-II result.';
const PAGE_URL = 'https://typinghub.in/emrs-jsa-test';

const EMRSJSATest: React.FC = () => (
  <div id="emrs-jsa-test-page">
    <Helmet>
      <title>EMRS JSA Typing Test 2026 — Free 35 WPM English &amp; 30 WPM Hindi Mock | TypingHub</title>
      <meta name="description" content={PAGE_DESCRIPTION} />
      <link rel="canonical" href={PAGE_URL} />
      <meta property="og:title" content={PAGE_TITLE} />
      <meta property="og:description" content={PAGE_DESCRIPTION} />
      <meta property="og:url" content={PAGE_URL} />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-emrs-jsa.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify([
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: PAGE_TITLE,
          description: 'Free EMRS Junior Secretariat Assistant typing practice',
          url: PAGE_URL
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [...(emrsJsaData.uniqueFaqs || []), ...(emrsJsaData.faqs || [])].map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a }
          }))
        }
      ])}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={emrsJsaData} />
  </div>
);

export default EMRSJSATest;
