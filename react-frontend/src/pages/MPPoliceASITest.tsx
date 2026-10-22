import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { mpPoliceAsiData } from '../data/examData/mpPoliceAsiData';

const config = {
  testName: 'MP Police ASI',
  timeLimit: 1800,
  passageCategory: 'MP Police ASI',
  // Reported practical: two Hindi paragraphs of about 600 words, 30 minutes
  // each, so 20 WPM; CPCT's Hindi bar is also 20 WPM.
  hindiMinWpm: 20,
  hindiLayout: 'remington' as const,
  defaultLanguage: 'hindi' as const,
  qualificationCriteria: {
    minWpm: 20,
    minAccuracy: 90
  },
  // The page's speed and accuracy are TypingHub practice targets.
  evaluation: { practiceTarget: true },
};

const PAGE_TITLE = 'MP Police ASI Typing Test — Free Hindi Practice (MPESB 2026) | TypingHub';
const PAGE_DESCRIPTION = 'Free MP Police ASI (Ministerial) Hindi typing practice for MPESB 2026: a 30-minute Hindi session at 20 WPM. The practical-test rules are reported; check the notice.';
const PAGE_URL = 'https://typinghub.in/mp-police-asi-test';

const MPPoliceASITest: React.FC = () => (
  <div id="mp-police-asi-test-page">
    <Helmet>
      <title>MP Police ASI Typing Test 2026 — Free Hindi Practice (MPESB) | TypingHub</title>
      <meta name="description" content={PAGE_DESCRIPTION} />
      <link rel="canonical" href={PAGE_URL} />
      <meta property="og:title" content={PAGE_TITLE} />
      <meta property="og:description" content={PAGE_DESCRIPTION} />
      <meta property="og:url" content={PAGE_URL} />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-mp-police-asi.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify([
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: PAGE_TITLE,
          description: 'Free MP Police ASI Hindi typing practice',
          url: PAGE_URL
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [...(mpPoliceAsiData.uniqueFaqs || []), ...(mpPoliceAsiData.faqs || [])].map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a }
          }))
        }
      ])}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={mpPoliceAsiData} />
  </div>
);

export default MPPoliceASITest;
