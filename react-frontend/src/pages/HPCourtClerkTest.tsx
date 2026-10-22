import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { hpCourtClerkData } from '../data/examData/hpCourtClerkData';

const config = {
  testName: 'HP Court Clerk',
  timeLimit: 600,
  passageCategory: 'HP Court Clerk',
  hindiMinWpm: 25,
  // The court tests Hindi in Kruti Dev 10.
  hindiLayout: 'krutidev' as const,
  qualificationCriteria: {
    minWpm: 30,
    minAccuracy: 90
  },
  // The instructions permit only 10% mistakes.
  evaluation: { profile: { kind: 'mistakePct' as const, maxPct: 10, source: 'HP High Court typing instructions (practice estimate)' } },
};

const PAGE_TITLE = 'HP Court Clerk Typing Test in Hindi & English — Free Practice | TypingHub';
const PAGE_DESCRIPTION = 'HP District Judiciary Clerk typing practice: 30 WPM English and 25 WPM Hindi (Kruti Dev 10) are both required, 10 minutes each, only 10% mistakes allowed.';
const PAGE_URL = 'https://typinghub.in/hp-court-clerk-test';

const HPCourtClerkTest: React.FC = () => (
  <div id="hp-court-clerk-test-page">
    <Helmet>
      <title>HP Court Clerk Typing Test 2026 — Free 30 WPM Hindi &amp; English Practice | TypingHub</title>
      <meta name="description" content={PAGE_DESCRIPTION} />
      <link rel="canonical" href={PAGE_URL} />
      <meta property="og:title" content={PAGE_TITLE} />
      <meta property="og:description" content={PAGE_DESCRIPTION} />
      <meta property="og:url" content={PAGE_URL} />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-hp-court-clerk.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify([
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: PAGE_TITLE,
          description: 'Free HP District Court Clerk typing practice',
          url: PAGE_URL
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [...(hpCourtClerkData.uniqueFaqs || []), ...(hpCourtClerkData.faqs || [])].map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a }
          }))
        }
      ])}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={hpCourtClerkData} />
  </div>
);

export default HPCourtClerkTest;
