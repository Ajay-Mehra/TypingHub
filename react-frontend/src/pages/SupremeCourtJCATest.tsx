import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { supremeCourtJcaData } from '../data/examData/supremeCourtJcaData';
import { SUPREME_COURT_JCA_CRITERIA, SUPREME_COURT_JCA_EVALUATION } from '../utils/supremeCourtJcaPractice';

const config = {
  testName: 'Supreme Court JCA',
  timeLimit: 600,
  passageCategory: 'supreme-court-jca',
  qualificationCriteria: SUPREME_COURT_JCA_CRITERIA,
  evaluation: SUPREME_COURT_JCA_EVALUATION,
  showPassageLibrary: true,
};

const SupremeCourtJCATest: React.FC = () => (
  <div id="supreme-court-jca-test-page">
    <Helmet>
      <title>Supreme Court JCA Typing Test 2026 — 35 WPM / 10-Min Mock (3% Mistake Rule) | TypingHub</title>
      <meta name="description" content="Free Supreme Court JCA typing practice per the 30 Sep 2026 notice: English typing at 35 WPM in 10 minutes for 50 marks (25 to qualify), mistakes up to 3%." />
      <meta name="keywords" content="Supreme Court JCA Typing Test, SCI JCA Typing Practice, Junior Court Assistant SCI typing, Supreme Court legal typing online free" />
      <link rel="canonical" href="https://typinghub.in/supreme-court-jca-test" />
      <meta property="og:title" content="Supreme Court JCA Typing Test 2026 — 35 WPM / 10-Min Mock (3% Mistake Rule) | TypingHub" />
      <meta property="og:description" content="Practise Supreme Court JCA-style typing online with English legal passages, a 10-minute timer and WPM analytics." />
      <meta property="og:url" content="https://typinghub.in/supreme-court-jca-test" />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-supreme-court-jca.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "Supreme Court JCA Typing Test",
        "description": "Free Supreme Court Junior Court Assistant typing test practice",
        "url": "https://typinghub.in/supreme-court-jca-test"
      })}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={supremeCourtJcaData} />
  </div>
);

export default SupremeCourtJCATest;
