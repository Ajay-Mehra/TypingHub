import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../../components/common/TypingEngine';
import ExamInfoContent from '../../components/common/ExamInfoContent';
import { useCourse } from '../../contexts/CourseContext';
import { delhiPoliceHcmData } from '../../data/examData/delhiPoliceHcmData';
import { readJSONArray } from '../../utils/safeStorage';

const DelhiPoliceHCMCourse: React.FC = () => {
  const navigate = useNavigate();
  const { isCoursePurchased } = useCourse();

  const isPurchased = isCoursePurchased('delhi-police-hcm');

  const delhiPoliceHcmConfig = {
    testName: 'Delhi Police HCM Mock Test',
    timeLimit: 600, // 10 minutes
    passageCategory: 'delhi-police-hcm-course',
    qualificationCriteria: {
      minWpm: 30,
      minAccuracy: 90
    },
    onTestComplete: (results: any) => {
      console.log('Delhi Police HCM Test completed:', results);
    }
  };

  const handleTestComplete = (results: any) => {
    console.log('Delhi Police HCM Test Results:', results);
    const testResults = readJSONArray<any>('delhiPoliceHcmTestResults', []);
    const newResult = {
      id: Date.now(),
      date: new Date().toISOString(),
      ...results
    };
    localStorage.setItem('delhiPoliceHcmTestResults', JSON.stringify([...testResults, newResult]));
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
        <title>Delhi Police HCM Mock Test - TypingHub</title>
        <meta name="description" content="Practice Delhi Police HCM typing test with real exam interface and mock passages" />
        <link rel="canonical" href="https://typinghub.in/courses/delhi-police-hcm" />
      </Helmet>

      <div className="typing-test-container">
        <TypingEngine 
          config={delhiPoliceHcmConfig}
          onTestComplete={handleTestComplete}
          hideDurationSelector={false}
          hidePassageSelector={false}
        />
        <ExamInfoContent data={delhiPoliceHcmData} />
      </div>
    </>
  );
};

export default DelhiPoliceHCMCourse;
