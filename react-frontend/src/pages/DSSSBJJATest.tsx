import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { dsssbJjaData } from '../data/examData/dsssbJjaData';

const config = {
  testName: 'DSSSB JJA',
  timeLimit: 600,
  passageCategory: 'DSSSB JJA',
  showPassageLibrary: true,
  qualificationCriteria: {
    minWpm: 40,
    minAccuracy: 95
  },
  evaluation: { practiceTarget: true }
};

const PAGE_TITLE = 'DSSSB JJA Typing Test — Free 40 WPM Practice | TypingHub';
const PAGE_DESCRIPTION = 'Delhi District Courts Junior Judicial Assistant typing practice for DSSSB Advt 04/2026: English on computer at 40 WPM, a qualifying test, on legal passages.';
const PAGE_URL = 'https://typinghub.in/dsssb-jja-test';

const DSSSBJJATest: React.FC = () => (
  <div id="dsssb-jja-test-page">
    <Helmet>
      <title>DSSSB JJA Typing Test 2026 — Free 40 WPM Legal Practice Mock | TypingHub</title>
      <meta name="description" content={PAGE_DESCRIPTION} />
      <link rel="canonical" href={PAGE_URL} />
      <meta property="og:title" content={PAGE_TITLE} />
      <meta property="og:description" content={PAGE_DESCRIPTION} />
      <meta property="og:url" content={PAGE_URL} />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-dsssb-jja.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify([
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: PAGE_TITLE,
          description: 'Free DSSSB Junior Judicial Assistant typing practice',
          url: PAGE_URL
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [...(dsssbJjaData.uniqueFaqs || []), ...(dsssbJjaData.faqs || [])].map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a }
          }))
        }
      ])}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={dsssbJjaData} />
  </div>
);

export default DSSSBJJATest;
