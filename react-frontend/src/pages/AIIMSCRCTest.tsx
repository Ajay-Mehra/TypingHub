import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { aiimsCrcData } from '../data/examData/aiimsCrcData';
import { aiimsCrcPracticePreset } from '../data/nextExamPracticePresets';

const config = {
  ...aiimsCrcPracticePreset,
  testName: 'AIIMS CRE Test',
  passageCategory: 'AIIMS CRC',
};

const AIIMSCRCTest: React.FC = () => (
  <div id="aiims-crc-test-page">
    <Helmet>
      <title>AIIMS CRE-5 Typing Practice — Clerical &amp; DEO Grade A | TypingHub</title>
      <meta name="description" content="Free AIIMS CRE-5 typing practice: 15-minute JAA/LDC/UDC and English-only DEO targets, Backspace enabled, Mangal/Inscript Hindi and diagnostic error deductions." />
      <meta name="keywords" content="AIIMS CRE Typing Test, AIIMS CRE Typing Practice, AIIMS JAA typing online free, AIIMS LDC typing test" />
      <link rel="canonical" href="https://typinghub.in/aiims-crc-test" />
      <meta property="og:title" content="AIIMS CRE-5 Typing Practice — Clerical & DEO Grade A | TypingHub" />
      <meta property="og:description" content="Practice AIIMS CRE-5 clerical and DEO typing with a 15-minute timer, post-specific language targets and diagnostic error deductions." />
      <meta property="og:url" content="https://typinghub.in/aiims-crc-test" />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-aiims-cre.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "AIIMS CRE Typing Test",
        "description": "Free AIIMS CRE typing test practice online",
        "url": "https://typinghub.in/aiims-crc-test"
      })}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={aiimsCrcData} />
  </div>
);

export default AIIMSCRCTest;
