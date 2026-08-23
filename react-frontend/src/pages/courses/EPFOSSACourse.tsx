import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../../components/common/TypingEngine';
import ExamInfoContent from '../../components/common/ExamInfoContent';
import { useCourse } from '../../contexts/CourseContext';
import { epfoSsaData } from '../../data/examData/epfoSsaData';
import { readJSONArray } from '../../utils/safeStorage';

const EPFOSSACourse: React.FC = () => {
  const navigate = useNavigate();
  const { isCoursePurchased } = useCourse();

  const isPurchased = isCoursePurchased('epfo-ssa');

  const epfoSsaConfig = {
    testName: 'EPFO SSA Mock Test',
    timeLimit: 600, // 10 minutes
    passageCategory: 'epfo-ssa-course',
    qualificationCriteria: {
      minWpm: 35,
      minAccuracy: 95
    },
    onTestComplete: (results: any) => {
      console.log('EPFO SSA Test completed:', results);
    }
  };

  const handleTestComplete = (results: any) => {
    console.log('EPFO SSA Test Results:', results);
    const testResults = readJSONArray<any>('epfoSsaTestResults', []);
    const newResult = {
      id: Date.now(),
      date: new Date().toISOString(),
      ...results
    };
    localStorage.setItem('epfoSsaTestResults', JSON.stringify([...testResults, newResult]));
  };

  React.useEffect(() => {
    if (!isPurchased) {
      navigate('/user/dashboard');
    }
  }, [isPurchased, navigate]);

  if (!isPurchased) {
    return null;
  }

  return (
    <>
      <Helmet>
        <title>EPFO SSA Mock Test - TypingHub</title>
        <meta name="description" content="Practice EPFO SSA typing test with real exam interface and mock passages" />
        <link rel="canonical" href="https://typinghub.in/courses/epfo-ssa" />
      </Helmet>

      <div className="typing-test-container">
        <TypingEngine 
          config={epfoSsaConfig}
          onTestComplete={handleTestComplete}
          hideDurationSelector={false}
          hidePassageSelector={false}
        />
        <ExamInfoContent data={epfoSsaData} />
      </div>
    </>
  );
};

export default EPFOSSACourse;
