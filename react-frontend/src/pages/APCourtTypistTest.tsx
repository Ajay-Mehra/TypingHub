import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { apCourtTypistData } from '../data/examData/apCourtTypistData';

const config = {
  testName: 'AP Court Typist',
  timeLimit: 600,
  passageCategory: 'AP Court Typist',
  qualificationCriteria: {
    minWpm: 0,
    minAccuracy: 95
  },
  // The AP High Court instructions disable Backspace, Ctrl and arrow keys.
  disableBackspace: true,
  lockBackspaceSetting: true
};

const PAGE_TITLE = 'AP Court Typist Test — Free No-Backspace Mock | TypingHub';
const PAGE_DESCRIPTION = 'AP District Judiciary Typist and Copyist practice: 10-minute English test on computer with Backspace disabled and a 450-word cap. No WPM figure is published.';
const PAGE_URL = 'https://typinghub.in/ap-court-typist-test';

const APCourtTypistTest: React.FC = () => (
  <div id="ap-court-typist-test-page">
    <Helmet>
      <title>AP Court Typist Test 2026 — Free No-Backspace Legal Mock | TypingHub</title>
      <meta name="description" content={PAGE_DESCRIPTION} />
      <link rel="canonical" href={PAGE_URL} />
      <meta property="og:title" content={PAGE_TITLE} />
      <meta property="og:description" content={PAGE_DESCRIPTION} />
      <meta property="og:url" content={PAGE_URL} />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-ap-court-typist.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify([
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: PAGE_TITLE,
          description: 'Free AP District Court Typist practice with Backspace disabled',
          url: PAGE_URL
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [...(apCourtTypistData.uniqueFaqs || []), ...(apCourtTypistData.faqs || [])].map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a }
          }))
        }
      ])}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={apCourtTypistData} />
  </div>
);

export default APCourtTypistTest;
