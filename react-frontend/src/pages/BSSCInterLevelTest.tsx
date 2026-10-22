import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { bsscInterLevelData } from '../data/examData/bsscInterLevelData';

const config = {
  testName: 'BSSC Inter Level',
  timeLimit: 600,
  passageCategory: 'BSSC Inter Level',
  // Reported (one source): Hindi 30 WPM, English 40 WPM, Unicode (Mangal).
  hindiMinWpm: 30,
  qualificationCriteria: {
    minWpm: 40,
    minAccuracy: 90
  },
  // The page's speed and accuracy are TypingHub practice targets.
  evaluation: { practiceTarget: true },
};

const PAGE_TITLE = 'BSSC Inter Level Typing Test — Free Hindi & English Practice | TypingHub';
const PAGE_DESCRIPTION = 'Free BSSC 2nd Inter Level typing practice for LDC and clerk posts: reported Hindi 30 WPM and English 40 WPM targets in 10-minute sessions, with full reports.';
const PAGE_URL = 'https://typinghub.in/bssc-inter-level-test';

const BSSCInterLevelTest: React.FC = () => (
  <div id="bssc-inter-level-test-page">
    <Helmet>
      <title>BSSC Inter Level Typing Test 2026 — Free Hindi &amp; English 30 WPM Practice | TypingHub</title>
      <meta name="description" content={PAGE_DESCRIPTION} />
      <link rel="canonical" href={PAGE_URL} />
      <meta property="og:title" content={PAGE_TITLE} />
      <meta property="og:description" content={PAGE_DESCRIPTION} />
      <meta property="og:url" content={PAGE_URL} />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-bssc-inter.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify([
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: PAGE_TITLE,
          description: 'Free BSSC Inter Level typing practice',
          url: PAGE_URL
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [...(bsscInterLevelData.uniqueFaqs || []), ...(bsscInterLevelData.faqs || [])].map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a }
          }))
        }
      ])}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={bsscInterLevelData} />
  </div>
);

export default BSSCInterLevelTest;
