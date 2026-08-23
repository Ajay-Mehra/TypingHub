import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../../components/common/TypingEngine';
import ExamInfoContent from '../../components/common/ExamInfoContent';
import { useCourse } from '../../contexts/CourseContext';
import { sscChslData } from '../../data/examData/sscChslData';
import { readJSONArray } from '../../utils/safeStorage';

const SSCCHSLCourse: React.FC = () => {
  const navigate = useNavigate();
  const { isCoursePurchased } = useCourse();

  // Check if user has purchased this course
  const isPurchased = isCoursePurchased('ssc-chsl');

  // SSC-CHSL specific configuration
  const sscCHSLConfig = {
    testName: 'SSC-CHSL Mock Test',
    timeLimit: 900, // 15 minutes in seconds
    passageCategory: 'ssc-chsl-course',
    qualificationCriteria: {
      minWpm: 30,
      minAccuracy: 85
    },
    onTestComplete: (results: any) => {
      console.log('SSC-CHSL Test completed:', results);
      // Here you can save test results
    }
  };

  // Mock passages for SSC-CHSL
  const mockPassages = [
    {
      id: 1,
      title: 'SSC-CHSL Mock Passage 1',
      content: `The Staff Selection Commission conducts Combined Higher Secondary Level Examination (CHSL) for recruitment to various posts in government departments. This examination is designed for candidates who have completed 10+2 or intermediate level education. The CHSL examination includes subjects like general intelligence, quantitative aptitude, English language, and general awareness. The selection process comprises a written examination followed by skill tests for certain posts requiring computer proficiency. This examination provides opportunities for candidates to secure Group C positions in central government organizations.`
    },
    {
      id: 2,
      title: 'SSC-CHSL Mock Passage 2',
      content: `Higher secondary education plays a crucial role in shaping career prospects for young Indians. The SSC-CHSL examination opens doors to various administrative positions in central government departments. Candidates qualifying this examination gain access to stable government jobs with attractive benefits and job security. The commission ensures fair selection through transparent examination processes and merit-based recruitment. Successful candidates contribute to nation's administrative machinery while building rewarding careers in public service.`
    },
    {
      id: 3,
      title: 'SSC-CHSL Mock Passage 3',
      content: `Computer literacy has become essential for modern government jobs, especially in administrative roles. The SSC-CHSL examination includes skill tests to assess candidates' proficiency in computer operations and typing. These tests are designed to evaluate practical skills required for day-to-day office work in government departments. Candidates must demonstrate adequate typing speed and accuracy to qualify for positions requiring computer-based work. Regular practice and familiarity with keyboard layouts are crucial for success in these skill tests.`
    }
  ];

  const handleTestComplete = (results: any) => {
    console.log('SSC-CHSL Test Results:', results);
    
    // Save test results to localStorage for progress tracking
    const testResults = readJSONArray<any>('sscChslTestResults', []);
    const newResult = {
      id: Date.now(),
      date: new Date().toISOString(),
      ...results
    };
    localStorage.setItem('sscChslTestResults', JSON.stringify([...testResults, newResult]));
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
        <title>SSC-CHSL Mock Test - TypingHub</title>
        <meta name="description" content="Practice SSC-CHSL typing test with real exam interface and mock passages" />
        <link rel="canonical" href="https://typinghub.in/courses/ssc-chsl" />
      </Helmet>

      <div className="typing-test-container">
        <TypingEngine 
          config={sscCHSLConfig}
          onTestComplete={handleTestComplete}
          hideDurationSelector={false}
          hidePassageSelector={false}
        />
        <ExamInfoContent data={sscChslData} />
      </div>
    </>
  );
};

export default SSCCHSLCourse;

