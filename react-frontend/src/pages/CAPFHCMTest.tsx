import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { capfHcmData } from '../data/examData/capfHcmData';

const config = {
  testName: 'CAPF HCM',
  timeLimit: 600,
  passageCategory: 'CAPF HCM',
  hindiMinWpm: 30,
  hindiLayout: 'remington' as const,
  qualificationCriteria: {
    minWpm: 35,
    minAccuracy: 95
  },
  // Mistakes up to 5% of words typed are allowed; 10 words off for each one beyond.
  evaluation: { profile: { kind: 'allowance' as const, allowancePct: 5, wordsPerMistake: 10, source: 'CAPF HC (Ministerial) skill test' } },
};

const PAGE_TITLE = 'CAPF HCM Typing Test in Hindi & English — Free 35 WPM Practice | TypingHub';
const PAGE_DESCRIPTION = 'CAPF Head Constable (Ministerial) typing practice: 35 WPM English in 10 minutes, mistakes up to 5% allowed, per the 2024 MHA common recruitment notice.';
const PAGE_URL = 'https://typinghub.in/capf-hcm-test';

const CAPFHCMTest: React.FC = () => (
  <div id="capf-hcm-test-page">
    <Helmet>
      <title>CAPF HCM Typing Test 2026 — Free 35 WPM English &amp; 30 WPM Hindi Mock | TypingHub</title>
      <meta name="description" content={PAGE_DESCRIPTION} />
      <link rel="canonical" href={PAGE_URL} />
      <meta property="og:title" content={PAGE_TITLE} />
      <meta property="og:description" content={PAGE_DESCRIPTION} />
      <meta property="og:url" content={PAGE_URL} />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-capf-hcm.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify([
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: PAGE_TITLE,
          description: 'Free CAPF Head Constable (Ministerial) typing practice',
          url: PAGE_URL
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [...(capfHcmData.uniqueFaqs || []), ...(capfHcmData.faqs || [])].map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a }
          }))
        }
      ])}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={capfHcmData} />
  </div>
);

export default CAPFHCMTest;
