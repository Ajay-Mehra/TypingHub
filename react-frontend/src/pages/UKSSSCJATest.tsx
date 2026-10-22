import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { ukssscJaData } from '../data/examData/ukssscJaData';

const config = {
  testName: 'UKSSSC Junior Assistant',
  timeLimit: 600,
  passageCategory: 'UKSSSC Junior Assistant',
  // UKSSSC types Hindi in Kruti Dev 010 and needs 4,000 KDPH (about 13 WPM);
  // 14 WPM is about 4,200 KDPH, so meeting the target clears the bar.
  hindiMinWpm: 14,
  hindiLayout: 'krutidev' as const,
  defaultLanguage: 'hindi' as const,
  qualificationCriteria: {
    minWpm: 14,
    minAccuracy: 95
  },
  // The page's speed and accuracy are TypingHub practice targets.
  evaluation: { practiceTarget: true },
};

const PAGE_TITLE = 'UKSSSC Junior Assistant Typing Test — Free Hindi Kruti Dev Practice | TypingHub';
const PAGE_DESCRIPTION = 'Free UKSSSC Junior Assistant Hindi typing practice: 10 minutes on the Kruti Dev 010 keys, 4,000 KDPH (about 13 WPM) minimum, with speed and error reports.';
const PAGE_URL = 'https://typinghub.in/uksssc-junior-assistant-test';

const UKSSSCJATest: React.FC = () => (
  <div id="uksssc-junior-assistant-test-page">
    <Helmet>
      <title>UKSSSC Junior Assistant Typing Test 2026 — Free Hindi Kruti Dev Practice | TypingHub</title>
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
