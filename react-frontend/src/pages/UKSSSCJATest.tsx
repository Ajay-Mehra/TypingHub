import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { ukssscJaData } from '../data/examData/ukssscJaData';
import { ukssscJaPracticePreset } from '../data/ukssscJaPracticePreset';

const config = {
  testName: 'UKSSSC Junior Assistant',
  ...ukssscJaPracticePreset,
  passageCategory: 'UKSSSC Junior Assistant',
  showPassageLibrary: true,
};

const PAGE_TITLE = 'UKSSSC Junior Assistant Typing Test — Free Hindi Kruti Dev Practice | TypingHub';
const PAGE_DESCRIPTION = 'UKSSSC Junior Assistant Hindi-focused practice with Kruti Dev 010 keys, a 10-minute default and Easy-to-Hard passages. Practice reports do not reproduce the official physical-key-depression score.';
const PAGE_URL = 'https://typinghub.in/uksssc-junior-assistant-test';

const UKSSSCJATest: React.FC = () => (
  <div id="uksssc-junior-assistant-test-page">
    <Helmet>
      <title>{PAGE_TITLE}</title>
      <meta name="description" content={PAGE_DESCRIPTION} />
      <link rel="canonical" href={PAGE_URL} />
      <meta property="og:title" content={PAGE_TITLE} />
      <meta property="og:description" content={PAGE_DESCRIPTION} />
      <meta property="og:url" content={PAGE_URL} />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-uksssc-ja.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify([
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: PAGE_TITLE,
          description: 'Free UKSSSC Junior Assistant Hindi typing practice',
          url: PAGE_URL
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [...(ukssscJaData.uniqueFaqs || []), ...(ukssscJaData.faqs || [])].map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a }
          }))
        }
      ])}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={ukssscJaData} />
  </div>
);

export default UKSSSCJATest;
