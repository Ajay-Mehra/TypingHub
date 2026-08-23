import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../../components/common/TypingEngine';
import ExamInfoContent from '../../components/common/ExamInfoContent';
import { useCourse } from '../../contexts/CourseContext';
import { mpCpctData } from '../../data/examData/mpCpctData';
import { readJSONArray } from '../../utils/safeStorage';

const MPCPCTCourse: React.FC = () => {
  const navigate = useNavigate();
  const { isCoursePurchased } = useCourse();

  const isPurchased = isCoursePurchased('mp-cpct');

  const mpCpctConfig = {
    testName: 'MP CPCT Mock Test',
    timeLimit: 900, // 15 minutes
    passageCategory: 'mp-cpct-course',
    qualificationCriteria: {
      minWpm: 30,
      minAccuracy: 85
    },
    onTestComplete: (results: any) => {
      console.log('MP CPCT Test completed:', results);
    }
  };

  const handleTestComplete = (results: any) => {
    console.log('MP CPCT Test Results:', results);
    const testResults = readJSONArray<any>('mpCpctTestResults', []);
    const newResult = {
      id: Date.now(),
      date: new Date().toISOString(),
      ...results
    };
    localStorage.setItem('mpCpctTestResults', JSON.stringify([...testResults, newResult]));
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
        <title>MP CPCT Mock Test - TypingHub</title>
        <meta name="description" content="Practice MP CPCT typing test with real exam interface and mock passages" />
        <link rel="canonical" href="https://typinghub.in/courses/mp-cpct" />
      </Helmet>

      <div className="typing-test-container">
        <TypingEngine 
          config={mpCpctConfig}
          onTestComplete={handleTestComplete}
          hideDurationSelector={false}
          hidePassageSelector={false}
        />
        <ExamInfoContent data={mpCpctData} />
      </div>
    </>
  );
};

export default MPCPCTCourse;
