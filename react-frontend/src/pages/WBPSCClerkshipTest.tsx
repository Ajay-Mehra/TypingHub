import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { wbpscClerkshipData } from '../data/examData/wbpscClerkshipData';
import { wbpscClerkshipPractice } from '../data/clerkPracticePresets';
import { examUniqueCopy } from '../data/examUniqueCopy';

const { pageTitle, description } = examUniqueCopy['wbpsc-clerkship-test'];
const config = {
  ...wbpscClerkshipPractice,
  testName: 'WBPSC Clerkship',
  passageCategory: 'WBPSC Clerkship',
  showPassageLibrary: true,
};

const PAGE_URL = 'https://typinghub.in/wbpsc-clerkship-test';

const WBPSCClerkshipTest: React.FC = () => (
  <div id="wbpsc-clerkship-test-page">
    <Helmet>
      <title>{pageTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={PAGE_URL} />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={PAGE_URL} />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-wbpsc-clerkship.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify([
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: pageTitle,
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
