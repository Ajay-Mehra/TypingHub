import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../../components/common/TypingEngine';
import ExamInfoContent from '../../components/common/ExamInfoContent';
import { useCourse } from '../../contexts/CourseContext';
import { kvsData } from '../../data/examData/kvsData';
import { readJSONArray } from '../../utils/safeStorage';

const KVSNVSCourse: React.FC = () => {
  const navigate = useNavigate();
  const { isCoursePurchased } = useCourse();

  const isPurchased = isCoursePurchased('kvs-nvs');

  const kvsNvsConfig = {
    testName: 'KVS / NVS Mock Test',
    timeLimit: 600, // 10 minutes
    passageCategory: 'kvs-nvs-course',
    qualificationCriteria: {
      minWpm: 35,
      minAccuracy: 85
    },
    onTestComplete: (results: any) => {
      console.log('KVS / NVS Test completed:', results);
    }
  };

  const handleTestComplete = (results: any) => {
    console.log('KVS / NVS Test Results:', results);
    const testResults = readJSONArray<any>('kvsNvsTestResults', []);
    const newResult = {
      id: Date.now(),
      date: new Date().toISOString(),
      ...results
    };
    localStorage.setItem('kvsNvsTestResults', JSON.stringify([...testResults, newResult]));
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
        <title>KVS / NVS Mock Test - TypingHub</title>
        <meta name="description" content="Practice KVS / NVS typing test with real exam interface and mock passages" />
        <link rel="canonical" href="https://typinghub.in/courses/kvs-nvs" />
      </Helmet>

      <div className="typing-test-container">
        <TypingEngine 
          config={kvsNvsConfig}
          onTestComplete={handleTestComplete}
          hideDurationSelector={false}
          hidePassageSelector={false}
        />
        <ExamInfoContent data={kvsData} />
      </div>
    </>
  );
};

export default KVSNVSCourse;
