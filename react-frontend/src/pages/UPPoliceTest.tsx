import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { upPoliceData } from '../data/examData/upPoliceData';
import { upPolicePracticePreset } from '../data/nextExamPracticePresets';

const config = {
  ...upPolicePracticePreset,
  testName: 'UP Police Typing Test',
  passageCategory: 'UP Police',
};

const UPPoliceTest: React.FC = () => (
  <div id="up-police-test-page">
    <Helmet>
      <title>UP Police ASI Clerk &amp; Accounts Typing Practice — Hindi &amp; English | TypingHub</title>
      <meta name="description" content="UP Police ASI Clerk/SI Confidential and Accounts typing practice: separate 15-minute targets, given-word accuracy and Inscript Hindi, based on the January 2026 procedure for recruitment 2023." />
      <meta name="keywords" content="UP Police Typing Test, UP Police ASI Clerk Accounts Typing Practice, Mangal Inscript typing online free, UPPRPB typing test" />
      <link rel="canonical" href="https://typinghub.in/up-police-test" />
      <meta property="og:title" content="UP Police ASI Clerk &amp; Accounts Typing Practice — Hindi &amp; English | TypingHub" />
      <meta property="og:description" content="Practise UP Police-style typing online with English and Hindi passages, a 15-minute timer and WPM analytics." />
      <meta property="og:url" content="https://typinghub.in/up-police-test" />
      <meta property="og:image" content="https://typinghub.in/images/og/exam-up-police.jpg" />
      <meta property="og:type" content="website" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "UP Police Typing Test",
        "description": "Free UP Police ASI Clerk, SI Confidential and Accounts typing practice",
        "url": "https://typinghub.in/up-police-test"
      })}</script>
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={upPoliceData} />
  </div>
);

export default UPPoliceTest;
