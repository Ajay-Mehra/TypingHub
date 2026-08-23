import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../../components/common/TypingEngine';
import ExamInfoContent from '../../components/common/ExamInfoContent';
import { useCourse } from '../../contexts/CourseContext';
import { superintendentData } from '../../data/examData/superintendentData';
import { readJSONArray } from '../../utils/safeStorage';

const SuperintendentCourse: React.FC = () => {
  const navigate = useNavigate();
  const { isCoursePurchased } = useCourse();

  // Check if user has purchased this course
  const isPurchased = isCoursePurchased('superintendent');

  // Superintendent specific configuration
  const superintendentConfig = {
    testName: 'Superintendent Mock Test',
    timeLimit: 900, // 15 minutes in seconds
    passageCategory: 'superintendent-course',
    qualificationCriteria: {
      minWpm: 35,
      minAccuracy: 90
    },
    onTestComplete: (results: any) => {
      console.log('Superintendent Test completed:', results);
      // Here you can save test results
    }
  };

  // Mock passages for Superintendent
  const mockPassages = [
    {
      id: 1,
      title: 'Superintendent Mock Passage 1',
      content: `Superintendents hold senior administrative positions in government organizations, responsible for overseeing operations and managing staff. They play crucial roles in implementing policies, coordinating departments, and ensuring efficient service delivery. The position requires strong leadership skills, administrative acumen, and excellent communication abilities. Superintendents are tasked with maintaining high standards of performance and achieving organizational objectives. They must be proficient in documentation and correspondence to effectively manage administrative responsibilities.`
    },
    {
      id: 2,
      title: 'Superintendent Mock Passage 2',
      content: `Administrative leadership is essential for effective governance, and Superintendents serve as key figures in organizational management. They supervise multiple departments, coordinate complex operations, and ensure compliance with regulations. The role demands strategic thinking, problem-solving abilities, and the capacity to handle diverse administrative challenges. Superintendents must maintain accurate records, prepare reports, and communicate effectively with stakeholders. Their contributions are vital for maintaining organizational efficiency and achieving service excellence.`
    },
    {
      id: 3,
      title: 'Superintendent Mock Passage 3',
      content: `Modern administrative systems require Superintendents to be proficient in digital technologies and advanced documentation practices. They oversee the implementation of e-governance initiatives and ensure smooth transition to digital workflows. The position involves managing electronic records, coordinating digital communication, and supervising technology adoption. Superintendents must stay updated with emerging administrative technologies and best practices. Their role in digital transformation is critical for modernizing government operations and enhancing service delivery efficiency.`
    }
  ];

  const handleTestComplete = (results: any) => {
    console.log('Superintendent Test Results:', results);
    
    // Save test results to localStorage for progress tracking
    const testResults = readJSONArray<any>('superintendentTestResults', []);
    const newResult = {
      id: Date.now(),
      date: new Date().toISOString(),
      ...results
    };
    localStorage.setItem('superintendentTestResults', JSON.stringify([...testResults, newResult]));
  };

  // Redirect if course not purchased
  React.useEffect(() => {
    if (!isPurchased) {
      navigate('/user/dashboard');
    }
  }, [isPurchased, navigate]);

  if (!isPurchased) {
    return null; // Will redirect
  }

  return (
    <>
      
      <Helmet>
        <title>Superintendent Mock Test - TypingHub</title>
        <meta name="description" content="Practice Superintendent typing test with real exam interface and mock passages" />
        <link rel="canonical" href="https://typinghub.in/courses/superintendent" />
      </Helmet>

      <div className="typing-test-container">
        <TypingEngine 
          config={superintendentConfig}
          onTestComplete={handleTestComplete}
          hideDurationSelector={false}
          hidePassageSelector={false}
        />
        <ExamInfoContent data={superintendentData} />
      </div>
    </>
  );
};

export default SuperintendentCourse;

