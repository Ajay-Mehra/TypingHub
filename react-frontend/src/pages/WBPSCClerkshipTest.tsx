import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { wbpscClerkshipData } from '../data/examData/wbpscClerkshipData';
import { wbpscClerkshipPractice } from '../data/clerkPracticePresets';

const config = {
  ...wbpscClerkshipPractice,
  testName: 'WBPSC Clerkship',
  passageCategory: 'WBPSC Clerkship',
  showPassageLibrary: true,
};

const PAGE_TITLE = 'WBPSC Clerkship Typing Test — Free Practice | TypingHub';
const PAGE_DESCRIPTION = 'WBPSC Clerkship typing practice: the computer typing test needs 20 WPM in English or 10 WPM in Bengali (Advt 12/2024) and must be qualified before merit.';
const PAGE_URL = 'https://typinghub.in/wbpsc-clerkship-test';

const WBPSCClerkshipTest: React.FC = () => (
  <div id="wbpsc-clerkship-test-page">
    <Helmet>
      <title>WBPSC Clerkship Typing Test 2026 — Free 20 WPM Practice Mock | TypingHub</title>
      <meta name="description" content={PAGE_DESCRIPTION} />
      <link rel="canonical" href={PAGE_URL} />
      <meta property="og:title" content={PAGE_TITLE} />
      <meta property="og:description" content={PAGE_DESCRIPTION} />
      <meta property="og:url" content={PAGE_URL} />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-wbpsc-clerkship.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify([
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: PAGE_TITLE,
          description: 'Free WBPSC Clerkship typing practice',
          url: PAGE_URL
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [...(wbpscClerkshipData.uniqueFaqs || []), ...(wbpscClerkshipData.faqs || [])].map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a }
          }))
        }
      ])}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={wbpscClerkshipData} />
  </div>
);

export default WBPSCClerkshipTest;
