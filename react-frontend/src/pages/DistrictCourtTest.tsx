import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { districtCourtData } from '../data/examData/districtCourtData';

const config = {
  testName: 'District Court',
  timeLimit: 600,
  passageCategory: 'District Court',
  hindiMinWpm: 25,
  qualificationCriteria: {
    minWpm: 30,
    minAccuracy: 90
  },
  // The page's speed and accuracy are TypingHub practice targets.
  evaluation: { practiceTarget: true },
};

const DistrictCourtTest: React.FC = () => (
  <div id="district-court-test-page">
    <Helmet>
      <title>District Court Legal Typing Test in Hindi & English — Free Practice | TypingHub</title>
      <meta name="description" content="Free district and sessions court typing practice for clerk, typist and copyist aspirants: 10-minute legal-text sessions. Check your court’s notice." />
      <link rel="canonical" href="https://typinghub.in/district-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={districtCourtData} />
  </div>
);

export default DistrictCourtTest;
