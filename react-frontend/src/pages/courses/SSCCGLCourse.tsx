import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../../components/common/TypingEngine';
import ExamInfoContent from '../../components/common/ExamInfoContent';
import { useCourse } from '../../contexts/CourseContext';
import { sscCglData } from '../../data/examData/sscCglData';
import { readJSONArray } from '../../utils/safeStorage';

const SSCCGLCourse: React.FC = () => {
  const navigate = useNavigate();
  const { isCoursePurchased } = useCourse();

  // Check if user has purchased this course
  const isPurchased = isCoursePurchased('ssc-cgl');

  // SSC-CGL specific configuration
  const sscCGLConfig = {
    testName: 'SSC-CGL Mock Test',
    timeLimit: 900, // 15 minutes in seconds
    passageCategory: 'ssc-cgl-course',
    qualificationCriteria: {
      minWpm: 35,
      minAccuracy: 90
    },
    onTestComplete: (results: any) => {
      console.log('SSC-CGL Test completed:', results);
      // Here you can save test results
    }
  };

  // Mock passages for SSC-CGL
  const mockPassages = [
    {
      id: 1,
      title: 'SSC-CGL Mock Passage 1',
      content: `The Staff Selection Commission (SSC) conducts the Combined Graduate Level Examination (CGL) for recruitment to various posts in government departments and ministries. This examination is one of the most competitive exams in India, attracting lakhs of candidates every year. The CGL examination is designed to test candidates' proficiency in various subjects including general intelligence, reasoning, quantitative aptitude, English language, and general awareness. Candidates who qualify this examination are eligible for Group B and Group C posts in central government organizations. The selection process includes a written examination followed by a descriptive paper and computer proficiency test for certain posts. The examination pattern has evolved over the years to meet the changing requirements of administrative positions in government service.`
    },
    {
      id: 2,
      title: 'SSC-CGL Mock Passage 2',
      content: `Government jobs in India are highly sought after due to job security, social prestige, and various benefits they offer. The Staff Selection Commission plays a crucial role in selecting qualified candidates for these positions through transparent and merit-based recruitment processes. The commission ensures fair opportunities for candidates from diverse backgrounds across the country. Selection procedures typically include preliminary examinations, main examinations, and personal interviews to assess candidates comprehensively. Successful candidates join various government departments contributing to nation's development through administrative services.`
    },
    {
      id: 3,
      title: 'SSC-CGL Mock Passage 3',
      content: `Digital transformation has revolutionized government operations in India, making public services more accessible and efficient. Online application systems have simplified the recruitment process for millions of aspirants seeking government employment. Technology has enabled transparent examination procedures with real-time results and digital admit cards. E-governance initiatives have reduced corruption and improved service delivery to citizens. Government departments now use sophisticated software for administrative tasks, record management, and public service delivery. This digital evolution continues to create new opportunities for tech-savvy professionals in public sector.`
    }
  ];

  const handleTestComplete = (results: any) => {
    console.log('SSC-CGL Test Results:', results);
    
    // Save test results to localStorage for progress tracking
    const testResults = readJSONArray<any>('sscCglTestResults', []);
    const newResult = {
      id: Date.now(),
      date: new Date().toISOString(),
      ...results
    };
    localStorage.setItem('sscCglTestResults', JSON.stringify([...testResults, newResult]));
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
        <title>SSC-CGL Mock Test - TypingHub</title>
        <meta name="description" content="Practice SSC-CGL typing test with real exam interface and mock passages" />
        <link rel="canonical" href="https://typinghub.in/courses/ssc-cgl" />
      </Helmet>

      <div className="typing-test-container">
        <TypingEngine 
          config={sscCGLConfig}
          onTestComplete={handleTestComplete}
          hideDurationSelector={false}
          hidePassageSelector={false}
        />
        <ExamInfoContent data={sscCglData} />
      </div>
    </>
  );
};

export default SSCCGLCourse;

