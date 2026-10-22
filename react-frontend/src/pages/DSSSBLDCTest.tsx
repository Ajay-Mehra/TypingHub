import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { dsssbLdcData } from '../data/examData/dsssbLdcData';

const config = {
  testName: 'DSSSB LDC',
  timeLimit: 600,
  passageCategory: 'DSSSB LDC',
  hindiMinWpm: 30,
  // DSSSB's notice names KrutiDev for Hindi.
  hindiLayout: 'krutidev' as const,
  qualificationCriteria: {
    minWpm: 35,
    minAccuracy: 93
  }
};

const PAGE_TITLE = 'DSSSB LDC Typing Test in Hindi & English — Free 35 WPM Practice | TypingHub';
const PAGE_DESCRIPTION = 'DSSSB LDC, Junior Assistant and Grade-IV typing practice: 35 WPM English or 30 WPM Hindi in 10 minutes, screen-to-screen on computer (Advt 05/2023).';
const PAGE_URL = 'https://typinghub.in/dsssb-ldc-test';

const DSSSBLDCTest: React.FC = () => (
  <div id="dsssb-ldc-test-page">
    <Helmet>
      <title>DSSSB LDC Typing Test 2026 — Free 35 WPM Hindi &amp; English Practice | TypingHub</title>
      <meta name="description" content={PAGE_DESCRIPTION} />
      <link rel="canonical" href={PAGE_URL} />
      <meta property="og:title" content={PAGE_TITLE} />
      <meta property="og:description" content={PAGE_DESCRIPTION} />
      <meta property="og:url" content={PAGE_URL} />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-dsssb-ldc.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify([
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: PAGE_TITLE,
          description: 'Free DSSSB LDC and Junior Assistant typing practice',
          url: PAGE_URL
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [...(dsssbLdcData.uniqueFaqs || []), ...(dsssbLdcData.faqs || [])].map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a }
          }))
        }
      ])}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={dsssbLdcData} />
  </div>
);

export default DSSSBLDCTest;
