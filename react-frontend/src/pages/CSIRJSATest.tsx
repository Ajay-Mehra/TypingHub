import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import VerifiedSelections from '../components/common/VerifiedSelections';
import { csirJsaData } from '../data/examData/csirJsaData';

const config = {
  testName: 'CSIR JSA',
  timeLimit: 600,
  passageCategory: 'CSIR JSA',
  hindiMinWpm: 30,
  qualificationCriteria: {
    minWpm: 35,
    minAccuracy: 95
  },
  // CSIR's worked example: 5% (UR) of words ignored, then one word a minute per mistake.
  evaluation: { profile: { kind: 'allowance' as const, allowancePct: 5, wordsPerMistake: 10, source: 'CSIR JSA typing test (UR allowance)' } },
};

const PAGE_TITLE = 'CSIR JSA Typing Test in Hindi & English — Free 35 WPM Practice | TypingHub';
const PAGE_DESCRIPTION = 'CSIR Junior Secretariat Assistant typing practice: 35 WPM English or 30 WPM Hindi in 10 minutes, with 5% (or 7%) of mistakes ignored under CSIR rules.';
const PAGE_URL = 'https://typinghub.in/csir-jsa-test';

const CSIRJSATest: React.FC = () => (
  <div id="csir-jsa-test-page">
    <Helmet>
      <title>CSIR JSA Typing Test 2026 — Free 35 WPM Hindi &amp; English Practice | TypingHub</title>
      <meta name="description" content={PAGE_DESCRIPTION} />
      <link rel="canonical" href={PAGE_URL} />
      <meta property="og:title" content={PAGE_TITLE} />
      <meta property="og:description" content={PAGE_DESCRIPTION} />
      <meta property="og:url" content={PAGE_URL} />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-csir-jsa.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify([
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: PAGE_TITLE,
          description: 'Free CSIR Junior Secretariat Assistant typing practice',
          url: PAGE_URL
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [...(csirJsaData.uniqueFaqs || []), ...(csirJsaData.faqs || [])].map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a }
          }))
        }
      ])}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 16px' }}>
      <VerifiedSelections
        id="csir-candidate-achievements"
        examFilter="CSIR JSA"
        title="CSIR JSA Achievers"
      />
    </div>
    <ExamInfoContent data={csirJsaData} />
  </div>
);

export default CSIRJSATest;
