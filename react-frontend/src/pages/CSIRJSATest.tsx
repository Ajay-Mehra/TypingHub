import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import VerifiedSelections from '../components/common/VerifiedSelections';
import { CSIR_JSA_EVALUATION, CSIR_JSA_PRACTICE_CRITERIA, CSIR_JSA_PRACTICE_TARGETS } from '../utils/csirJsaPractice';
import { csirJsaData } from '../data/examData/csirJsaData';

const config = {
  testName: 'CSIR JSA',
  timeLimit: 600,
  passageCategory: 'CSIR JSA',
  hindiMinWpm: 30,
  qualificationCriteria: CSIR_JSA_PRACTICE_CRITERIA,
  evaluation: CSIR_JSA_EVALUATION,
  practiceTargets: CSIR_JSA_PRACTICE_TARGETS,
  practiceTargetLabel: 'Practice scheme',
  showPassageLibrary: true,
};

const PAGE_TITLE = 'CSIR JSA Typing Test in Hindi & English — Free 35 WPM Practice | TypingHub';
const PAGE_DESCRIPTION = "Free CSIR JSA typing practice: 10 minutes, 35 WPM English / 30 WPM Hindi, Easy-to-Hard passages and a 5% allowance training preset. Check your lab's rules.";
const PAGE_URL = 'https://typinghub.in/csir-jsa-test';

const CSIRJSATest: React.FC = () => (
  <div id="csir-jsa-test-page">
    <Helmet>
      <title>{PAGE_TITLE}</title>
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
