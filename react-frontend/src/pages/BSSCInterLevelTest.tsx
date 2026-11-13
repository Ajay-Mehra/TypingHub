import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { bsscInterLevelData } from '../data/examData/bsscInterLevelData';
import { bsscInterLevelPracticePreset } from '../data/bsscInterLevelPracticePreset';

const config = {
  testName: 'BSSC Inter Level',
  ...bsscInterLevelPracticePreset,
  passageCategory: 'BSSC Inter Level',
  showPassageLibrary: true,
};

const PAGE_TITLE = 'BSSC Inter Level Typing Test — Free Hindi & English Practice | TypingHub';
const PAGE_DESCRIPTION = 'Free BSSC 2nd Inter Level Hindi and English typing practice with 10-minute sessions, Easy-to-Hard passages and training reports. Check the post-specific official skill-test instructions.';
const PAGE_URL = 'https://typinghub.in/bssc-inter-level-test';

const BSSCInterLevelTest: React.FC = () => (
  <div id="bssc-inter-level-test-page">
    <Helmet>
      <title>{PAGE_TITLE}</title>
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
