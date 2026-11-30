import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { districtCourtData } from '../data/examData/districtCourtData';
import { districtCourtPractice } from '../data/clerkPracticePresets';

const config = {
  ...districtCourtPractice,
  testName: 'District Court',
  passageCategory: 'District Court',
  showPassageLibrary: true,
};

const DistrictCourtTest: React.FC = () => (
  <div id="district-court-test-page">
    <Helmet>
      <title>District Court Legal Typing Test 2026 — Free 30 WPM Clerk Practice | TypingHub</title>
      <meta name="description" content="Free district and sessions court typing practice for clerk, typist and copyist aspirants: 10-minute legal-text sessions. Check your court’s notice." />
      <link rel="canonical" href="https://typinghub.in/district-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={districtCourtData} />
  </div>
);

export default DistrictCourtTest;
