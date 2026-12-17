import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { districtCourtData } from '../data/examData/districtCourtData';
import { districtCourtPractice } from '../data/clerkPracticePresets';
import { examUniqueCopy } from '../data/examUniqueCopy';

const { pageTitle, description } = examUniqueCopy['district-court-test'];
const config = {
  ...districtCourtPractice,
  testName: 'District Court',
  passageCategory: 'District Court',
  showPassageLibrary: true,
};

const DistrictCourtTest: React.FC = () => (
  <div id="district-court-test-page">
    <Helmet>
      <title>{pageTitle}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={description} />
      <link rel="canonical" href="https://typinghub.in/district-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={districtCourtData} />
  </div>
);

export default DistrictCourtTest;
