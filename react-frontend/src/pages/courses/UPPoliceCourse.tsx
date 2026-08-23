import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../../components/common/TypingEngine';
import ExamInfoContent from '../../components/common/ExamInfoContent';
import { useCourse } from '../../contexts/CourseContext';
import { upPoliceData } from '../../data/examData/upPoliceData';
import { readJSONArray } from '../../utils/safeStorage';

const UPPoliceCourse: React.FC = () => {
  const navigate = useNavigate();
  const { isCoursePurchased } = useCourse();

  // Check if user has purchased this course
  const isPurchased = isCoursePurchased('up-police');

  // UP Police specific configuration
  const upPoliceConfig = {
    testName: 'UP Police Mock Test',
    timeLimit: 900, // 15 minutes in seconds
    passageCategory: 'up-police-course',
    qualificationCriteria: {
      minWpm: 30,
      minAccuracy: 85
    },
    onTestComplete: (results: any) => {
      console.log('UP Police Test completed:', results);
      // Here you can save test results
    }
  };

  // Mock passages for UP Police
  const mockPassages = [
    {
      id: 1,
      title: 'UP Police Mock Passage 1',
      content: `Uttar Pradesh Police is one of the largest police forces in India, responsible for maintaining law and order in the state. The department plays a crucial role in ensuring public safety and preventing criminal activities. Recruitment for various positions in UP Police includes written examinations and skill tests to assess candidates' suitability. The force is known for its dedication to service and commitment to protecting citizens. Modern policing requires administrative skills including typing for documentation and report writing.`
    },
    {
      id: 2,
      title: 'UP Police Mock Passage 2',
      content: `Law enforcement agencies require efficient administrative support to maintain proper records and documentation. Police personnel must be proficient in typing reports, maintaining case files, and preparing official correspondence. The UP Police department emphasizes the importance of administrative skills alongside field duties. Candidates joining the force undergo comprehensive training including computer literacy and documentation practices. The integration of technology in policing has increased the need for skilled typists in various administrative roles.`
    },
    {
      id: 3,
      title: 'UP Police Mock Passage 3',
      content: `Digital transformation in policing has revolutionized administrative processes, making computer skills essential for police personnel. Electronic filing systems, digital case management, and online reporting require proficiency in typing and data entry. UP Police has implemented modern technologies to improve efficiency and transparency in operations. Training programs focus on developing administrative skills including typing speed and accuracy. The department continues to adopt innovative solutions to enhance service delivery and maintain public trust.`
    }
  ];

  const handleTestComplete = (results: any) => {
    console.log('UP Police Test Results:', results);
    
    // Save test results to localStorage for progress tracking
    const testResults = readJSONArray<any>('upPoliceTestResults', []);
    const newResult = {
      id: Date.now(),
      date: new Date().toISOString(),
      ...results
    };
    localStorage.setItem('upPoliceTestResults', JSON.stringify([...testResults, newResult]));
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
        <title>UP Police Mock Test - TypingHub</title>
        <meta name="description" content="Practice UP Police typing test with real exam interface and mock passages" />
        <link rel="canonical" href="https://typinghub.in/courses/up-police" />
      </Helmet>

      <div className="typing-test-container">
        <TypingEngine 
          config={upPoliceConfig}
          onTestComplete={handleTestComplete}
          hideDurationSelector={false}
          hidePassageSelector={false}
        />
        <ExamInfoContent data={upPoliceData} />
      </div>
    </>
  );
};

export default UPPoliceCourse;

