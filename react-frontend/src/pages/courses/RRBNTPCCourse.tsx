import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../../components/common/TypingEngine';
import ExamInfoContent from '../../components/common/ExamInfoContent';
import { useCourse } from '../../contexts/CourseContext';
import { rrbNtpcData } from '../../data/examData/rrbNtpcData';
import { readJSONArray } from '../../utils/safeStorage';

const RRBNTPCCourse: React.FC = () => {
  const navigate = useNavigate();
  const { isCoursePurchased } = useCourse();

  // Check if user has purchased this course
  const isPurchased = isCoursePurchased('rrb-ntpc');

  // RRB-NTPC specific configuration
  const rrbNTPCConfig = {
    testName: 'RRB-NTPC Mock Test',
    timeLimit: 600, // 10 minutes in seconds
    passageCategory: 'rrb-ntpc-course',
    qualificationCriteria: {
      minWpm: 30,
      minAccuracy: 85
    },
    onTestComplete: (results: any) => {
      console.log('RRB-NTPC Test completed:', results);
      // Here you can save test results
    }
  };

  // Mock passages for RRB-NTPC
  const mockPassages = [
    {
      id: 1,
      title: 'RRB-NTPC Mock Passage 1',
      content: `Railway Recruitment Board conducts Non-Technical Popular Categories (NTPC) examination for recruitment to various posts in Indian Railways. This examination is one of the largest recruitment drives in the country, attracting millions of candidates from across India. The NTPC examination includes subjects like general intelligence, reasoning, quantitative aptitude, general awareness, and mathematics. Candidates who qualify this examination are eligible for various posts in commercial, traffic, and other departments of Indian Railways. The selection process comprises multiple stages including preliminary examination, main examination, and document verification.`
    },
    {
      id: 2,
      title: 'RRB-NTPC Mock Passage 2',
      content: `Indian Railways is the fourth largest railway network in the world, serving millions of passengers daily across the length and breadth of the country. The railway system plays a crucial role in connecting remote areas with major cities, facilitating trade and commerce. Railway employees enjoy job security, attractive benefits, and opportunities for career growth. The recruitment process ensures fair selection of candidates based on merit through transparent examination procedures. RRB examinations are known for their competitive nature and comprehensive evaluation of candidates' abilities.`
    },
    {
      id: 3,
      title: 'RRB-NTPC Mock Passage 3',
      content: `Digital transformation has revolutionized railway operations in India, making ticket booking and train tracking more convenient for passengers. Computerization has improved efficiency in railway administration, reducing paperwork and enhancing service delivery. Modern railway stations are equipped with digital displays, automated ticket vending machines, and high-speed internet connectivity. Railway employees need to be proficient in computer operations for effective management of railway services. The integration of technology in railways has created new job opportunities for tech-savvy candidates in various departments.`
    }
  ];

  const handleTestComplete = (results: any) => {
    console.log('RRB-NTPC Test Results:', results);
    
    // Save test results to localStorage for progress tracking
    const testResults = readJSONArray<any>('rrbNtpcTestResults', []);
    const newResult = {
      id: Date.now(),
      date: new Date().toISOString(),
      ...results
    };
    localStorage.setItem('rrbNtpcTestResults', JSON.stringify([...testResults, newResult]));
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
        <title>RRB-NTPC Mock Test - TypingHub</title>
        <meta name="description" content="Practice RRB-NTPC typing test with real exam interface and mock passages" />
        <link rel="canonical" href="https://typinghub.in/courses/rrb-ntpc" />
      </Helmet>

      <div className="typing-test-container">
        <TypingEngine 
          config={rrbNTPCConfig}
          onTestComplete={handleTestComplete}
          hideDurationSelector={false}
          hidePassageSelector={false}
        />
        <ExamInfoContent data={rrbNtpcData} />
      </div>
    </>
  );
};

export default RRBNTPCCourse;

