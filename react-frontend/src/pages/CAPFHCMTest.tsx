import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { CAPF_HCM_PRACTICE_CRITERIA, CAPF_HCM_EVALUATION } from '../utils/capfHcmPractice';
import { capfHcmData } from '../data/examData/capfHcmData';

const config = {
  testName: 'CAPF HCM',
  timeLimit: 600,
  passageCategory: 'CAPF HCM',
  hindiMinWpm: 30,
  hindiLayout: 'remington' as const,
  qualificationCriteria: CAPF_HCM_PRACTICE_CRITERIA,
  evaluation: CAPF_HCM_EVALUATION,
  showPassageLibrary: true,
};

const PAGE_TITLE = 'CAPF HCM Typing Test in Hindi & English — Free 35 WPM Practice | TypingHub';
const PAGE_DESCRIPTION = 'Free CAPF HC Ministerial typing practice: 10 minutes, 35 WPM English / 30 WPM Hindi, Easy-to-Hard passages and a 5% allowance training preset. Check your force notice.';
const PAGE_URL = 'https://typinghub.in/capf-hcm-test';

const CAPFHCMTest: React.FC = () => (
  <div id="capf-hcm-test-page">
    <Helmet>
      <title>{PAGE_TITLE}</title>
      <meta name="description" content={PAGE_DESCRIPTION} />
      <link rel="canonical" href={PAGE_URL} />
      <meta property="og:title" content={PAGE_TITLE} />
      <meta property="og:description" content={PAGE_DESCRIPTION} />
      <meta property="og:url" content={PAGE_URL} />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-capf-hcm.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify([
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: PAGE_TITLE,
          description: 'Free CAPF Head Constable (Ministerial) typing practice',
          url: PAGE_URL
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [...(capfHcmData.uniqueFaqs || []), ...(capfHcmData.faqs || [])].map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a }
          }))
        }
      ])}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={capfHcmData} />
  </div>
);

export default CAPFHCMTest;
