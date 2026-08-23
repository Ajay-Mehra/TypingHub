import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../../components/common/TypingEngine';
import ExamInfoContent from '../../components/common/ExamInfoContent';
import { useCourse } from '../../contexts/CourseContext';
import { aiimsCrcData } from '../../data/examData/aiimsCrcData';
import { readJSONArray } from '../../utils/safeStorage';

const AIIMSCRCCourse: React.FC = () => {
  const navigate = useNavigate();
  const { isCoursePurchased } = useCourse();

  // Check if user has purchased this course
  const isPurchased = isCoursePurchased('aiims-crc');

  // AIIMS CRC specific configuration
  const aiimscrcConfig = {
    testName: 'AIIMS CRC Mock Test',
    timeLimit: 900, // 15 minutes in seconds
    passageCategory: 'aiims-crc-course',
    qualificationCriteria: {
      minWpm: 35,
      minAccuracy: 90
    },
    onTestComplete: (results: any) => {
      console.log('AIIMS CRC Test completed:', results);
      // Here you can save test results
    }
  };

  // Mock passages for AIIMS CRC
  const mockPassages = [
    {
      id: 1,
      title: 'AIIMS CRC Mock Passage 1',
      content: `All India Institute of Medical Sciences Central Recruitment Commission (AIIMS CRC) conducts recruitment examinations for various administrative and technical positions in AIIMS institutions across the country. The commission ensures transparent and merit-based selection processes for healthcare administrative roles. Candidates must demonstrate proficiency in administrative tasks including documentation and correspondence. AIIMS CRC examinations are known for their competitive nature and comprehensive evaluation of candidates' skills. The recruitment process includes written tests and practical assessments.`
    },
    {
      id: 2,
      title: 'AIIMS CRC Mock Passage 2',
      content: `Healthcare administration requires efficient documentation and record-keeping systems to support medical services. AIIMS institutions rely on skilled administrative staff to manage patient records, medical documentation, and official correspondence. The role demands accuracy in typing medical terms and maintaining confidentiality of sensitive information. Candidates must be proficient in handling healthcare-specific documentation and administrative procedures. The position offers opportunities to contribute to healthcare service delivery through effective administrative support.`
    },
    {
      id: 3,
      title: 'AIIMS CRC Mock Passage 3',
      content: `Digital transformation in healthcare has revolutionized administrative processes in AIIMS institutions, making computer skills essential for administrative staff. Electronic health records, digital documentation systems, and online administrative platforms require proficiency in typing and data entry. AIIMS CRC has implemented modern technologies to improve efficiency in healthcare administration. Training programs focus on developing administrative skills including typing speed and accuracy with medical terminology. The integration of technology enhances service delivery and patient care efficiency.`
    }
  ];

  const handleTestComplete = (results: any) => {
    console.log('AIIMS CRC Test Results:', results);
    
    // Save test results to localStorage for progress tracking
    const testResults = readJSONArray<any>('aiimscrcTestResults', []);
    const newResult = {
      id: Date.now(),
      date: new Date().toISOString(),
      ...results
    };
    localStorage.setItem('aiimscrcTestResults', JSON.stringify([...testResults, newResult]));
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
        <title>AIIMS CRC Mock Test - TypingHub</title>
        <meta name="description" content="Practice AIIMS CRC typing test with real exam interface and mock passages" />
        <link rel="canonical" href="https://typinghub.in/courses/aiims-crc" />
      </Helmet>

      <div className="typing-test-container">
        <TypingEngine 
          config={aiimscrcConfig}
          onTestComplete={handleTestComplete}
          hideDurationSelector={false}
          hidePassageSelector={false}
        />
        <ExamInfoContent data={aiimsCrcData} />
      </div>
    </>
  );
};

export default AIIMSCRCCourse;

