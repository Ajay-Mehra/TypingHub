import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { districtCourtData } from '../data/examData/districtCourtData';

const config = {
  testName: 'District Court',
  timeLimit: 600,
  passageCategory: 'District Court',
  qualificationCriteria: {
    minWpm: 30,
    minAccuracy: 90
  }
};

const DistrictCourtTest: React.FC = () => (
  <div id="district-court-test-page">
    <Helmet>
      <title>District Court Legal Typing Test — Free Practice | TypingHub</title>
      <meta name="description" content="Practice District Court Legal Typing test online for free. Real court judgment passages, 30-35 WPM speed criteria." />
      <link rel="canonical" href="https://typinghub.in/district-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={districtCourtData} />
  </div>
);

export default DistrictCourtTest;
