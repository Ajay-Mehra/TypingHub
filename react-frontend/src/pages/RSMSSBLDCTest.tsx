import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { rsmssbLdcData } from '../data/examData/rsmssbLdcData';
import { rssbPracticePreset } from '../data/rssbPracticePreset';
import { examUniqueCopy } from '../data/examUniqueCopy';

const { pageTitle, description } = examUniqueCopy['rsmssb-ldc-test'];
const config = {
  ...rssbPracticePreset,
  testName: 'RSMSSB LDC',
  passageCategory: 'RSMSSB LDC',
  showPassageLibrary: true,
};

const RSMSSBLDCTest: React.FC = () => (
  <div id="rsmssb-ldc-test-page">
    <Helmet>
      <title>{pageTitle}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={description} />
      <link rel="canonical" href="https://typinghub.in/rsmssb-ldc-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={rsmssbLdcData} />
  </div>
);

export default RSMSSBLDCTest;
