import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../../components/common/TypingEngine';
import ExamInfoContent from '../../components/common/ExamInfoContent';
import { useCourse } from '../../contexts/CourseContext';
import { supremeCourtJcaData } from '../../data/examData/supremeCourtJcaData';
import { readJSONArray } from '../../utils/safeStorage';

const JuniorCourtAssistantCourse: React.FC = () => {
  const navigate = useNavigate();
  const { isCoursePurchased } = useCourse();

  // Check if user has purchased this course
  const isPurchased = isCoursePurchased('junior-court-assistant');

  // Junior Court Assistant specific configuration
  const juniorCourtAssistantConfig = {
    testName: 'Junior Court Assistant Mock Test',
    timeLimit: 900, // 15 minutes in seconds
    passageCategory: 'junior-court-assistant-course',
    qualificationCriteria: {
      minWpm: 30,
      minAccuracy: 85
    },
    onTestComplete: (results: any) => {
      console.log('Junior Court Assistant Test completed:', results);
      // Here you can save test results
    }
  };

  // Mock passages for Junior Court Assistant
  const mockPassages = [
    {
      id: 1,
      title: 'Junior Court Assistant Mock Passage 1',
      content: `Junior Court Assistants play a vital role in the judicial system by providing administrative support to judges and court staff. They are responsible for maintaining court records, preparing legal documents, and assisting in case management. The position requires strong typing skills, attention to detail, and knowledge of legal terminology. Court assistants handle sensitive information and must maintain confidentiality while performing their duties efficiently. The recruitment process includes written examinations and skill tests to assess candidates' suitability for the role.`
    },
    {
      id: 2,
      title: 'Junior Court Assistant Mock Passage 2',
      content: `The judicial system relies heavily on efficient administrative staff to ensure smooth functioning of courts. Junior Court Assistants are essential for managing case files, scheduling hearings, and preparing court orders. They must be proficient in typing legal documents, judgments, and administrative notices. The position offers opportunities for career advancement within the judicial department. Candidates must demonstrate accuracy and speed in typing to handle the volume of documentation required in court proceedings. Professional development programs are available for skill enhancement.`
    },
    {
      id: 3,
      title: 'Junior Court Assistant Mock Passage 3',
      content: `Digital transformation in courts has modernized administrative processes, making computer literacy essential for Junior Court Assistants. Electronic case management systems require staff to be proficient in typing and data entry. Court assistants now use specialized software for document management, case tracking, and communication with legal professionals. The integration of technology has improved efficiency in court administration while maintaining accuracy and security of legal documents. Training programs are conducted to familiarize staff with new systems and procedures.`
    }
  ];

  const handleTestComplete = (results: any) => {
    console.log('Junior Court Assistant Test Results:', results);
    
    // Save test results to localStorage for progress tracking
    const testResults = readJSONArray<any>('juniorCourtAssistantTestResults', []);
    const newResult = {
      id: Date.now(),
      date: new Date().toISOString(),
      ...results
    };
    localStorage.setItem('juniorCourtAssistantTestResults', JSON.stringify([...testResults, newResult]));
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
        <title>Junior Court Assistant Mock Test - TypingHub</title>
        <meta name="description" content="Practice Junior Court Assistant typing test with real exam interface and mock passages" />
        <link rel="canonical" href="https://typinghub.in/courses/junior-court-assistant" />
      </Helmet>

      <div className="typing-test-container">
        <TypingEngine 
          config={juniorCourtAssistantConfig}
          onTestComplete={handleTestComplete}
          hideDurationSelector={false}
          hidePassageSelector={false}
        />
        <ExamInfoContent data={supremeCourtJcaData} />
      </div>
    </>
  );
};

export default JuniorCourtAssistantCourse;

