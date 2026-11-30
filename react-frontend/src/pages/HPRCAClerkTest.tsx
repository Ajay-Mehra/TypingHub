import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { hprcaClerkData } from '../data/examData/hprcaClerkData';
import { hprcaClerkPractice } from '../data/clerkPracticePresets';

const config = {
  ...hprcaClerkPractice,
  testName: 'HPRCA JOA (IT) & Clerk',
  passageCategory: 'HPRCA Clerk',
  showPassageLibrary: true,
};

const PAGE_TITLE = 'HPRCA JOA IT & Clerk Typing Test in Hindi & English — Free Practice | TypingHub';
const PAGE_DESCRIPTION = 'HPRCA Himachal JOA (IT) and Clerk typing practice: 30 WPM English or 25 WPM Hindi on computer, a qualifying skill test. Duration and error rules unstated.';
const PAGE_URL = 'https://typinghub.in/hprca-clerk-test';

const HPRCAClerkTest: React.FC = () => (
  <div id="hprca-clerk-test-page">
    <Helmet>
      <title>HPRCA JOA IT &amp; Clerk Typing Test 2026 — Free 30 WPM Speed Practice | TypingHub</title>
      <meta name="description" content={PAGE_DESCRIPTION} />
      <link rel="canonical" href={PAGE_URL} />
      <meta property="og:title" content={PAGE_TITLE} />
      <meta property="og:description" content={PAGE_DESCRIPTION} />
      <meta property="og:url" content={PAGE_URL} />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-hprca-clerk.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify([
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: PAGE_TITLE,
          description: 'Free HPRCA JOA (IT) and Clerk typing practice',
          url: PAGE_URL
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [...(hprcaClerkData.uniqueFaqs || []), ...(hprcaClerkData.faqs || [])].map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a }
          }))
        }
      ])}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={hprcaClerkData} />
  </div>
);

export default HPRCAClerkTest;
