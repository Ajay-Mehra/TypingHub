import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { telanganaCourtTypistData } from '../data/examData/telanganaCourtTypistData';
import { telanganaCourtPractice } from '../data/courtPracticePresets';

const config = {
  ...telanganaCourtPractice,
  testName: 'Telangana Court Typist',
  passageCategory: 'Telangana Court Typist',
  showPassageLibrary: true,
};

const PAGE_TITLE = 'Telangana Court Typist Test — Free Practice | TypingHub';
const PAGE_DESCRIPTION = 'Telangana District Judiciary Typist and Copyist practice: a 10-minute English typing test on computer at 45 WPM for 100 marks, per Notification 3/2026.';
const PAGE_URL = 'https://typinghub.in/telangana-court-typist-test';

const TelanganaCourtTypistTest: React.FC = () => (
  <div id="telangana-court-typist-test-page">
    <Helmet>
      <title>Telangana Court Typist Test 2026 — Free 45 WPM English Practice | TypingHub</title>
      <meta name="description" content={PAGE_DESCRIPTION} />
      <link rel="canonical" href={PAGE_URL} />
      <meta property="og:title" content={PAGE_TITLE} />
      <meta property="og:description" content={PAGE_DESCRIPTION} />
      <meta property="og:url" content={PAGE_URL} />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-telangana-court-typist.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify([
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: PAGE_TITLE,
          description: 'Free Telangana District Court Typist practice',
          url: PAGE_URL
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [...(telanganaCourtTypistData.uniqueFaqs || []), ...(telanganaCourtTypistData.faqs || [])].map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a }
          }))
        }
      ])}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={telanganaCourtTypistData} />
  </div>
);

export default TelanganaCourtTypistTest;
