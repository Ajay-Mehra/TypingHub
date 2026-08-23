import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../../components/common/TypingEngine';
import ExamInfoContent from '../../components/common/ExamInfoContent';
import { useCourse } from '../../contexts/CourseContext';
import { juniorAssistantData } from '../../data/examData/juniorAssistantData';
import { readJSONArray } from '../../utils/safeStorage';

const JuniorAssistantCourse: React.FC = () => {
  const navigate = useNavigate();
  const { isCoursePurchased } = useCourse();

  // Check if user has purchased this course
  const isPurchased = isCoursePurchased('junior-assistant');

  // Junior Assistant specific configuration
  const juniorAssistantConfig = {
    testName: 'Junior Assistant Mock Test',
    timeLimit: 900, // 15 minutes in seconds
    passageCategory: 'junior-assistant-course',
    qualificationCriteria: {
      minWpm: 30,
      minAccuracy: 85
    },
    onTestComplete: (results: any) => {
      console.log('Junior Assistant Test completed:', results);
      // Here you can save test results
    }
  };

  // Mock passages for Junior Assistant
  const mockPassages = [
    {
      id: 1,
      title: 'Junior Assistant Mock Passage 1',
      content: `Junior Assistants are essential administrative professionals who support various departments in government organizations. They handle clerical tasks, maintain records, and assist in office management. The position requires strong typing skills, organizational abilities, and proficiency in office software. Junior Assistants prepare documents, manage correspondence, and coordinate with other departments. The role provides a foundation for career growth in administrative services and offers opportunities for skill development.`
    },
    {
      id: 2,
      title: 'Junior Assistant Mock Passage 2',
      content: `Administrative efficiency in government offices depends heavily on the competence of Junior Assistants who manage day-to-day operations. They are responsible for data entry, file management, and document preparation. The position demands accuracy in typing and attention to detail to maintain proper records. Junior Assistants serve as the backbone of administrative machinery, ensuring smooth workflow and effective communication. The job offers stability, benefits, and opportunities for professional advancement within the government sector.`
    },
    {
      id: 3,
      title: 'Junior Assistant Mock Passage 3',
      content: `Modern government offices have embraced digital transformation, making computer skills essential for Junior Assistants. They must be proficient in typing, using office applications, and managing electronic documents. The integration of technology has streamlined administrative processes while increasing the demand for skilled typists. Junior Assistants now handle digital filing systems, email communications, and online documentation. Continuous training programs help them adapt to new technologies and improve their administrative capabilities.`
    }
  ];

  const handleTestComplete = (results: any) => {
    console.log('Junior Assistant Test Results:', results);
    
    // Save test results to localStorage for progress tracking
    const testResults = readJSONArray<any>('juniorAssistantTestResults', []);
    const newResult = {
      id: Date.now(),
      date: new Date().toISOString(),
      ...results
    };
    localStorage.setItem('juniorAssistantTestResults', JSON.stringify([...testResults, newResult]));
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
        <title>Junior Assistant Mock Test - TypingHub</title>
        <meta name="description" content="Practice Junior Assistant typing test with real exam interface and mock passages" />
        <link rel="canonical" href="https://typinghub.in/courses/junior-assistant" />
      </Helmet>

      <div className="typing-test-container">
        <TypingEngine 
          config={juniorAssistantConfig}
          onTestComplete={handleTestComplete}
          hideDurationSelector={false}
          hidePassageSelector={false}
        />
        <ExamInfoContent data={juniorAssistantData} />
      </div>
    </>
  );
};

export default JuniorAssistantCourse;

