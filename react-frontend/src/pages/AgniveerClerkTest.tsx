import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { agniveerClerkData } from '../data/examData/agniveerClerkData';

const config = {
  testName: 'Agniveer Clerk',
  timeLimit: 600,
  passageCategory: 'Agniveer Clerk',
  // Army notification (Recruiting Year 2027, para 21.9): 30 WPM in English
  // is desirable. Duration and error rule are not stated.
  qualificationCriteria: {
    minWpm: 30,
    minAccuracy: 90
  },
  // The page's speed and accuracy are TypingHub practice targets.
  evaluation: { practiceTarget: true },
};

const PAGE_TITLE = 'Agniveer Clerk Typing Test — Free 30 WPM English Practice | TypingHub';
const PAGE_DESCRIPTION = 'Free Indian Army Agniveer Clerk / Store Keeper Technical typing practice: 30 WPM English, as the Army notification asks for during the online CEE.';
const PAGE_URL = 'https://typinghub.in/agniveer-clerk-test';

const AgniveerClerkTest: React.FC = () => (
  <div id="agniveer-clerk-test-page">
    <Helmet>
      <title>Agniveer Clerk Typing Test 2026 — Free 30 WPM English Practice | TypingHub</title>
      <meta name="description" content={PAGE_DESCRIPTION} />
      <link rel="canonical" href={PAGE_URL} />
      <meta property="og:title" content={PAGE_TITLE} />
      <meta property="og:description" content={PAGE_DESCRIPTION} />
      <meta property="og:url" content={PAGE_URL} />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-agniveer-clerk.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify([
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: PAGE_TITLE,
          description: 'Free Agniveer Clerk typing practice',
          url: PAGE_URL
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [...(agniveerClerkData.uniqueFaqs || []), ...(agniveerClerkData.faqs || [])].map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a }
          }))
        }
      ])}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={agniveerClerkData} />
  </div>
);

export default AgniveerClerkTest;
