import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faExclamationTriangle,
  faTimes,
  faTrophy,
  faPlay,
  faShieldAlt,
  faClock,
  faKeyboard,
  faHourglassEnd,
  faLock,
  faWifi
} from '@fortawesome/free-solid-svg-icons';
import { useCompetition } from '../contexts/CompetitionContext';
import TypingEngine from '../components/common/TypingEngine';
import Toast, { ToastType } from '../components/Toast/Toast';
import './CompetitionTypingTest.css';

interface CompetitionTestData {
  secretId: string;
  name: string;
  competitionId: string;
  passage?: string; // Optional passage field
}

const CompetitionTypingTest: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { submitCompetitionResult } = useCompetition();

  const [competitionData, setCompetitionData] = useState<CompetitionTestData | null>(null);
  const [showWarning, setShowWarning] = useState(true);
  const [testCompleted, setTestCompleted] = useState(false);
  const [toast, setToast] = useState<{
    show: boolean;
    type: ToastType;
    message: string;
  }>({
    show: false,
    type: 'info',
    message: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Get competition data from location state
    const data = location.state?.competitionData;
    if (!data) {
      showToast('error', 'No competition data found. Please join the competition first.');
      navigate('/');
      return;
    }
    setCompetitionData(data);
  }, [location.state, navigate]);

  const handleStartTest = () => {
    setShowWarning(false);
  };

    const handleTestComplete = async (testResults: any) => {
    if (!competitionData || testCompleted) return;
    
    setTestCompleted(true);
    
    // Validate competition data
    if (!competitionData.secretId) {
      console.error('Missing competition secretId:', competitionData);
      showToast('error', 'Competition data is incomplete. Please try again.');
      return;
    }
    
          // Prepare the data to be sent with better fallbacks
      const submissionData = {
        secretId: competitionData.secretId,
        name: competitionData.name, // Add name field for backend validation
        grossSpeed: Number(testResults.grossSpeed || testResults.netSpeed || 0),
        netSpeed: Number(testResults.netSpeed || 0),
        accuracy: Number(testResults.accuracy || 0),
        wordAccuracy: Number(testResults.accuracy || 0), // Use accuracy for wordAccuracy
        mistakes: Number(testResults.mistakes || 0),
        backspaces: Number(testResults.backspaces || 0),
        totalWords: Number(testResults.totalWords || 0),
        correctWords: Number(testResults.correctWords || 0),
        incorrectWords: Number(testResults.incorrectWords || 0),
        timeTaken: Number(testResults.timeTaken || 600), // 10 minutes in seconds
        typedText: testResults.typedText || '',
        passage: competitionData.passage || ''
      };
    
    // Validate required fields. typedText is mandatory: the server scores the
    // attempt from it and ignores the client-computed speed/accuracy numbers.
    if (!submissionData.secretId || !submissionData.typedText) {
      console.error('Competition submission is missing required fields.');
      showToast('error', 'Test results are incomplete. Please try again.');
      setTestCompleted(false);
      return;
    }
    
    
    setIsSubmitting(true);
      
      try {
        // Submit comprehensive competition result
        const result = await submitCompetitionResult(submissionData);

      if (result.success) {
        // Show simple success message without detailed results
        showToast('success', '🎉 Test submitted successfully! Redirecting to home page...');
        
        // Redirect to home page immediately (within 1 second)
        setTimeout(() => {
          navigate('/');
        }, 1000); // 1 second delay
      } else {
        console.error('Competition result submission failed:', result);
        showToast('error', result.message || 'Failed to submit test result');
      }
    } catch (error) {
      console.error('Error submitting competition result:', error);
      showToast('error', 'Error submitting test result. Please contact support.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const showToast = (type: ToastType, message: string) => {
    setToast({ show: true, type, message });
    setTimeout(() => {
      setToast({ show: false, type: 'info', message: '' });
    }, 5000);
  };

  const handleExit = () => {
    if (window.confirm('Are you sure you want to exit? You cannot retake the competition test.')) {
      navigate('/');
    }
  };

  if (!competitionData) {
    return (
      <div className="competition-test-loading">
        <div className="loading-spinner"></div>
        <p>Loading competition test...</p>
      </div>
    );
  }

  // Without the server-issued passage the attempt cannot be scored, so refuse
  // to start rather than running the candidate against the wrong text.
  if (!competitionData.passage) {
    return (
      <div className="competition-test-loading">
        <p>
          We could not load the competition passage. Please re-join the
          competition from the home page and try again.
        </p>
        <button className="exit-btn" onClick={() => navigate('/')}>Back to Home</button>
      </div>
    );
  }

  // Competition test configuration - 10 minutes
  const competitionConfig = {
    testName: 'Weekly Competition Test',
    timeLimit: 600, // 10 minutes (600 seconds)
    passageCategory: 'general',
    // Must be the passage the server handed back from /join. There used to be a
    // hardcoded fallback here, which was worse than useless now that the server
    // re-scores the attempt against its OWN copy of the passage: typing the
    // fallback perfectly would score close to zero. The guard above redirects
    // rather than letting anyone start against the wrong text.
    customPassage: competitionData.passage as string,
    qualificationCriteria: {
      minWpm: 20,
      minAccuracy: 80
    },
    onTestComplete: handleTestComplete // Callback for when test is completed
  };
  

  return (
    <>
      <Helmet>
        <title>Weekly Typing Competition Test — TypingHub</title>
        <meta name="description" content="Participate in the TypingHub weekly typing competition. Compete against typing aspirants nationwide and win certificates." />
        <link rel="canonical" href="https://typinghub.in/competition-test" />
        <meta property="og:title" content="Weekly Typing Competition Test — TypingHub" />
        <meta property="og:description" content="Participate in the TypingHub weekly typing competition. Compete against typing aspirants nationwide." />
        <meta property="og:url" content="https://typinghub.in/competition-test" />
        <meta name="twitter:card" content="summary" />
      </Helmet>

      {showWarning ? (
        <div className="competition-test-container">
          <div className="competition-test-header">
            <div className="header-left">
              <h1>
                <FontAwesomeIcon icon={faTrophy} />
                Weekly Competition Test
              </h1>
              <p>Welcome, {competitionData.name} (ID: {competitionData.secretId})</p>
            </div>
            <div className="header-right">
              <button className="exit-btn" onClick={handleExit}>
                Exit
              </button>
            </div>
          </div>

          <div className="competition-warning">
            <div className="warning-content">
              <h3>
                <FontAwesomeIcon icon={faExclamationTriangle} />
                Important Instructions
              </h3>
              <ul>
                <li><FontAwesomeIcon icon={faShieldAlt} />You can only attempt this test once</li>
                <li><FontAwesomeIcon icon={faClock} />Test duration is 10 minutes</li>
                <li><FontAwesomeIcon icon={faKeyboard} />No backspace, delete, or arrow keys allowed</li>
                <li><FontAwesomeIcon icon={faHourglassEnd} />Test will end automatically when time expires</li>
                <li><FontAwesomeIcon icon={faLock} />Results will be final and cannot be changed</li>
                <li><FontAwesomeIcon icon={faWifi} />Make sure you have a stable internet connection</li>
              </ul>
              <button className="start-test-btn" onClick={handleStartTest}>
                <FontAwesomeIcon icon={faPlay} />
                Start Test
              </button>
            </div>
          </div>
          

        </div>
      ) : (
        isSubmitting ? (
          <div className="submission-loading">
            <div className="submission-loading-inner">
              <div className="submission-icon-ring">
                <div className="submission-spinner"></div>
                <FontAwesomeIcon icon={faTrophy} className="submission-trophy-icon" />
              </div>
              <h3>Submitting Your Results...</h3>
              <p>Please wait while we process your test results. Do not close this page.</p>
              <div className="submission-steps">
                <div className="submission-step active">
                  <span className="step-dot"></span>
                  Calculating speed &amp; accuracy
                </div>
                <div className="submission-step active">
                  <span className="step-dot"></span>
                  Saving to leaderboard
                </div>
                <div className="submission-step">
                  <span className="step-dot"></span>
                  Redirecting to home...
                </div>
              </div>
            </div>
          </div>
        ) : (
          <TypingEngine 
            config={competitionConfig}
            hideDurationSelector={true}
            onTestComplete={handleTestComplete}
          />
        )
      )}

      {toast.show && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast({ show: false, type: 'info', message: '' })}
        />
      )}
    </>
  );
};

export default CompetitionTypingTest;
