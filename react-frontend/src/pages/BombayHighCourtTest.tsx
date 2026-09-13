import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { bombayHighCourtData } from '../data/examData/bombayHighCourtData';

const config = {
  testName: 'Bombay High Court',
  timeLimit: 600,
  passageCategory: 'Bombay High Court',
  qualificationCriteria: { minWpm: 30, minAccuracy: 90 }
};

const BombayHighCourtTest: React.FC = () => (
  <div id="bombay-high-court-test-page">
    <Helmet>
      <title>Bombay High Court Clerk Typing Test — Free Legal Practice | TypingHub</title>
      <meta name="description" content="Practice Bombay High Court Clerk / Typist typing test online for free." />
      <link rel="canonical" href="https://typinghub.in/bombay-high-court-test" />
    </Helmet>
    <TypingEngine config={config} hideDurationSelector={true} />
    <ExamInfoContent data={bombayHighCourtData} />
  </div>
);

export default BombayHighCourtTest;
