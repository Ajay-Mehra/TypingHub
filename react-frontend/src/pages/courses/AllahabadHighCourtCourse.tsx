import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../../components/common/TypingEngine';
import ExamInfoContent from '../../components/common/ExamInfoContent';
import { useCourse } from '../../contexts/CourseContext';
import { allahabadHighCourtData } from '../../data/examData/allahabadHighCourtData';
import { readJSONArray } from '../../utils/safeStorage';

const AllahabadHighCourtCourse: React.FC = () => {
  const navigate = useNavigate();
  const { isCoursePurchased } = useCourse();

  // Check if user has purchased this course
  const isPurchased = isCoursePurchased('allahabad-high-court');

  // Allahabad High Court specific configuration
  const allahabadHighCourtConfig = {
    testName: 'Allahabad High Court Mock Test',
    timeLimit: 900, // 15 minutes in seconds
    passageCategory: 'allahabad-high-court-course',
    qualificationCriteria: {
      minWpm: 30,
      minAccuracy: 85
    },
    onTestComplete: (results: any) => {
      console.log('Allahabad High Court Test completed:', results);
      // Here you can save test results
    }
  };

  // Mock passages for Allahabad High Court
  const mockPassages = [
    {
      id: 1,
      title: 'Allahabad High Court Mock Passage 1',
      content: `Allahabad High Court is one of the oldest and most prestigious high courts in India, serving as the highest judicial authority in Uttar Pradesh. The court plays a crucial role in administering justice and upholding constitutional values. Administrative staff in the high court are essential for maintaining court records, preparing legal documents, and supporting judicial proceedings. The recruitment process includes written examinations and skill tests to assess candidates' suitability for various positions. The court maintains high standards of professionalism and efficiency.`
    },
    {
      id: 2,
      title: 'Allahabad High Court Mock Passage 2',
      content: `Judicial administration requires efficient documentation and record-keeping systems to support court operations. Allahabad High Court relies on skilled administrative staff to manage case files, prepare judgments, and handle official correspondence. The role demands accuracy in typing legal documents and maintaining confidentiality of sensitive information. Candidates must be proficient in legal terminology and administrative procedures. The position offers opportunities to contribute to the justice system through effective administrative support and documentation.`
    },
    {
      id: 3,
      title: 'Allahabad High Court Mock Passage 3',
      content: `Digital transformation in the judiciary has modernized administrative processes in Allahabad High Court, making computer skills essential for court staff. Electronic case management systems, digital documentation, and online filing require proficiency in typing and data entry. The court has implemented modern technologies to improve efficiency in judicial administration. Training programs focus on developing administrative skills including typing speed and accuracy with legal terminology. The integration of technology enhances service delivery and access to justice.`
    }
  ];

  const handleTestComplete = (results: any) => {
    console.log('Allahabad High Court Test Results:', results);
    
    // Save test results to localStorage for progress tracking
    const testResults = readJSONArray<any>('allahabadHighCourtTestResults', []);
    const newResult = {
      id: Date.now(),
      date: new Date().toISOString(),
      ...results
    };
    localStorage.setItem('allahabadHighCourtTestResults', JSON.stringify([...testResults, newResult]));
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
        <title>Allahabad High Court Mock Test - TypingHub</title>
        <meta name="description" content="Practice Allahabad High Court typing test with real exam interface and mock passages" />
        <link rel="canonical" href="https://typinghub.in/courses/allahabad-high-court" />
      </Helmet>

      <div className="typing-test-container">
        <TypingEngine 
          config={allahabadHighCourtConfig}
          onTestComplete={handleTestComplete}
          hideDurationSelector={false}
          hidePassageSelector={false}
        />
        <ExamInfoContent data={allahabadHighCourtData} />
      </div>
    </>
  );
};

export default AllahabadHighCourtCourse;

