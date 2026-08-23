import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../../components/common/TypingEngine';
import ExamInfoContent from '../../components/common/ExamInfoContent';
import { useCourse } from '../../contexts/CourseContext';
import { biharPoliceData } from '../../data/examData/biharPoliceData';
import { readJSONArray } from '../../utils/safeStorage';

const BiharPoliceCourse: React.FC = () => {
  const navigate = useNavigate();
  const { isCoursePurchased } = useCourse();

  // Check if user has purchased this course
  const isPurchased = isCoursePurchased('bihar-police');

  // Bihar Police specific configuration
  const biharPoliceConfig = {
    testName: 'Bihar Police Mock Test',
    timeLimit: 900, // 15 minutes in seconds
    passageCategory: 'bihar-police-course',
    qualificationCriteria: {
      minWpm: 30,
      minAccuracy: 85
    },
    onTestComplete: (results: any) => {
      console.log('Bihar Police Test completed:', results);
      // Here you can save test results
    }
  };

  // Mock passages for Bihar Police
  const mockPassages = [
    {
      id: 1,
      title: 'Bihar Police Mock Passage 1',
      content: `Bihar Police serves as the primary law enforcement agency in the state, dedicated to maintaining peace and protecting citizens. The department plays a vital role in crime prevention, investigation, and ensuring public safety. Recruitment for various positions in Bihar Police includes comprehensive selection processes to identify qualified candidates. The force is committed to professional policing and community service. Modern policing requires administrative capabilities including documentation and report writing skills.`
    },
    {
      id: 2,
      title: 'Bihar Police Mock Passage 2',
      content: `Administrative efficiency is crucial for effective policing, and Bihar Police emphasizes the importance of proper documentation and record-keeping. Police personnel must be skilled in preparing reports, maintaining case files, and handling official correspondence. The department provides training to develop administrative skills alongside law enforcement capabilities. Candidates joining Bihar Police undergo comprehensive programs including computer literacy and typing skills. The integration of technology has enhanced administrative processes in policing.`
    },
    {
      id: 3,
      title: 'Bihar Police Mock Passage 3',
      content: `Digital transformation in Bihar Police has modernized administrative operations, making computer skills essential for police personnel. Electronic filing systems, digital documentation, and online reporting require proficiency in typing and data entry. The department has implemented modern technologies to improve efficiency and transparency. Training programs focus on developing administrative skills including typing speed and accuracy. Bihar Police continues to adopt innovative solutions to enhance service delivery and maintain public trust through modern policing methods.`
    }
  ];

  const handleTestComplete = (results: any) => {
    console.log('Bihar Police Test Results:', results);
    
    // Save test results to localStorage for progress tracking
    const testResults = readJSONArray<any>('biharPoliceTestResults', []);
    const newResult = {
      id: Date.now(),
      date: new Date().toISOString(),
      ...results
    };
    localStorage.setItem('biharPoliceTestResults', JSON.stringify([...testResults, newResult]));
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
        <title>Bihar Police Mock Test - TypingHub</title>
        <meta name="description" content="Practice Bihar Police typing test with real exam interface and mock passages" />
        <link rel="canonical" href="https://typinghub.in/courses/bihar-police" />
      </Helmet>

      <div className="typing-test-container">
        <TypingEngine 
          config={biharPoliceConfig}
          onTestComplete={handleTestComplete}
          hideDurationSelector={false}
          hidePassageSelector={false}
        />
        <ExamInfoContent data={biharPoliceData} />
      </div>
    </>
  );
};

export default BiharPoliceCourse;

