import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faExclamationTriangle,
  faTrophy,
  faPlay,
  faShieldAlt,
  faClock,
  faKeyboard,
  faHourglassEnd,
  faLock,
  faWifi,
  faCheckCircle
} from '@fortawesome/free-solid-svg-icons';
import { useCompetition } from '../contexts/CompetitionContext';
import TypingEngine from '../components/common/TypingEngine';
import './CompetitionTypingTest.css';

interface Entrant {
  secretId: string;
  name: string;
}

interface ServerResult {
  grossSpeed: number;
  netSpeed: number;
  accuracy: number;
  wordAccuracy: number;
  mistakes: number;
  totalWords: number;
  correctWords: number;
  timeTaken: number;
  finalScore: number;
  provisionalRank: number | null;
  totalParticipants: number;
}

type Phase = 'checking' | 'instructions' | 'starting' | 'running' | 'submitting' | 'result' | 'blocked';

// Only the entrant's own name and secret ID are kept, for this browser tab,
// so a reload can resume the attempt. The passage is always fetched again
// from the server.
const STORAGE_KEY = 'th-competition-entrant';

const readStoredEntrant = (): Entrant | null => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && parsed.secretId && parsed.name ? { secretId: String(parsed.secretId), name: String(parsed.name) } : null;
  } catch {
    return null;
  }
};

const storeEntrant = (entrant: Entrant | null) => {
  try {
    if (entrant) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(entrant));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage blocked: the attempt still works, it just cannot resume after a reload.
  }
};

const minutesLabel = (seconds: number) => {
  const minutes = Math.max(0, Math.ceil(seconds / 60));
  return `${minutes} minute${minutes === 1 ? '' : 's'}`;
};

const CompetitionTypingTest: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { joinCompetition, startCompetitionAttempt, submitCompetitionResult } = useCompetition();

  const [entrant, setEntrant] = useState<Entrant | null>(null);
  const [phase, setPhase] = useState<Phase>('checking');
  const [message, setMessage] = useState('');
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [resumeSeconds, setResumeSeconds] = useState<number | null>(null);
  const [passage, setPassage] = useState('');
  const [timeLimit, setTimeLimit] = useState(0);
  const [result, setResult] = useState<ServerResult | null>(null);
  const [submitError, setSubmitError] = useState('');
  const pendingSubmission = useRef<{ typedText: string; backspaces: number } | null>(null);
  // Issued by /competition/start for this attempt; the server refuses a
  // result without it. A reload gets it again from the resumed start.
  const attemptTokenRef = useRef('');

  // Resolve who is entering: navigation state from the join dialog, or the
  // same tab's stored entry after a reload.
  useEffect(() => {
    const fromState = location.state?.competitionData;
    const next: Entrant | null = fromState && fromState.secretId && fromState.name
      ? { secretId: String(fromState.secretId), name: String(fromState.name) }
      : readStoredEntrant();
    if (!next) {
      setMessage('No competition entry found. Please join the competition from the home page with your name and secret ID.');
      setPhase('blocked');
      return;
    }
    storeEntrant(next);
    setEntrant(next);
  }, [location.state]);

  // Ask the server where this entrant stands: not started, or mid-attempt.
  useEffect(() => {
    if (!entrant) return;
    let alive = true;
    (async () => {
      const res = await joinCompetition(entrant);
      if (!alive) return;
      if (!res.success) {
        setMessage(res.message || 'Could not open the competition.');
        setPhase('blocked');
        if (res.status === 410 || /already attempted/i.test(res.message || '')) storeEntrant(null);
        return;
      }
      setDurationSeconds(Number(res.data?.durationSeconds) || 0);
      setResumeSeconds(res.data?.started ? Number(res.data.remainingSeconds) || 0 : null);
      setPhase('instructions');
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entrant]);

  const handleStartTest = async () => {
    if (!entrant) return;
    setPhase('starting');
    const res = await startCompetitionAttempt(entrant);
    if (!res.success || !res.data?.passage) {
      setMessage(res.message || 'Could not start the competition. Please try again.');
      setPhase('blocked');
      if (res.status === 410) storeEntrant(null);
      return;
    }
    attemptTokenRef.current = String(res.data.attemptToken || '');
    setPassage(String(res.data.passage));
    setTimeLimit(Math.max(1, Number(res.data.remainingSeconds) || 0));
    setPhase('running');
  };

  const sendSubmission = useCallback(async () => {
    if (!entrant || !pendingSubmission.current) return;
    setPhase('submitting');
    setSubmitError('');
    const res = await submitCompetitionResult({
      secretId: entrant.secretId,
      name: entrant.name,
      typedText: pendingSubmission.current.typedText,
      backspaces: pendingSubmission.current.backspaces,
      attemptToken: attemptTokenRef.current
    });
    if (res.success) {
      pendingSubmission.current = null;
      storeEntrant(null);
      setResult(res.data as ServerResult);
      setPhase('result');
    } else {
      setSubmitError(res.message || 'Your result could not be submitted.');
      setPhase('result');
    }
  }, [entrant, submitCompetitionResult]);

  const handleTestComplete = useCallback((testResults: Record<string, unknown>) => {
    if (pendingSubmission.current || phase !== 'running') return;
    // Only the typed text is used for scoring; the server measures the time
    // itself and recomputes speed and accuracy against its own passage.
    pendingSubmission.current = {
      typedText: String(testResults.typedText || ''),
      backspaces: Number(testResults.backspaces || 0)
    };
    sendSubmission();
  }, [phase, sendSubmission]);

  const handleExit = () => {
    const running = phase === 'running';
    const text = running
      ? 'Leave the test? Your timer keeps running on the server and you cannot restart it.'
      : 'Leave this page?';
    if (window.confirm(text)) navigate('/');
  };

  const helmet = (
    <Helmet>
      <title>Weekly Typing Competition Test — TypingHub</title>
      <meta name="robots" content="noindex, nofollow" />
      <meta name="description" content="Entry page for registered participants of the TypingHub weekly typing competition." />
    </Helmet>
  );

  if (phase === 'checking' || phase === 'starting') {
    return (
      <>
        {helmet}
        <div className="competition-test-loading">
          <div className="loading-spinner"></div>
          <p>{phase === 'starting' ? 'Starting your attempt...' : 'Checking your competition entry...'}</p>
        </div>
      </>
    );
  }

  if (phase === 'blocked') {
    return (
      <>
        {helmet}
        <div className="competition-test-loading">
          <p>{message}</p>
          <button className="exit-btn" onClick={() => navigate('/')}>Back to Home</button>
        </div>
      </>
    );
  }

  if (phase === 'running') {
    const competitionConfig = {
      testName: 'Weekly Competition Test',
      timeLimit,
      passageCategory: 'general',
      customPassage: passage,
      disableBackspace: true,
      qualificationCriteria: {
        minWpm: 20,
        minAccuracy: 80
      }
    };
    return (
      <>
        {helmet}
        <TypingEngine
          config={competitionConfig}
          hideDurationSelector
          hidePassageSelector
          hideReportModal
          hidePauseRestart
          autoStart
          onTestComplete={handleTestComplete}
        />
      </>
    );
  }

  if (phase === 'submitting') {
    return (
      <>
        {helmet}
        <div className="submission-loading">
          <div className="submission-loading-inner">
            <div className="submission-icon-ring">
              <div className="submission-spinner"></div>
              <FontAwesomeIcon icon={faTrophy} className="submission-trophy-icon" />
            </div>
            <h3>Submitting Your Result...</h3>
            <p>Please wait while the server scores your attempt. Do not close this page.</p>
          </div>
        </div>
      </>
    );
  }

  if (phase === 'result') {
    return (
      <>
        {helmet}
        <div className="competition-test-container">
          <div className="competition-warning">
            <div className="warning-content">
              {result ? (
                <>
                  <h3>
                    <FontAwesomeIcon icon={faCheckCircle} />
                    Result submitted
                  </h3>
                  <p className="competition-result-note">
                    These figures were calculated by the server from what you typed. Speed counts
                    over the full test time unless you finished the whole passage.
                  </p>
                  <dl className="competition-result-grid">
                    <div><dt>Net speed</dt><dd>{`${result.netSpeed} WPM`}</dd></div>
                    <div><dt>Gross speed</dt><dd>{`${result.grossSpeed} WPM`}</dd></div>
                    <div><dt>Accuracy</dt><dd>{`${result.accuracy}%`}</dd></div>
                    <div><dt>Mistakes</dt><dd>{result.mistakes}</dd></div>
                    <div><dt>Words typed</dt><dd>{`${result.correctWords}/${result.totalWords} correct`}</dd></div>
                    <div><dt>Time taken</dt><dd>{`${Math.floor(result.timeTaken / 60)}m ${result.timeTaken % 60}s`}</dd></div>
                    <div><dt>Final score</dt><dd>{result.finalScore}</dd></div>
                    {result.provisionalRank ? (
                      <div><dt>Current position</dt><dd>{`${result.provisionalRank} of ${result.totalParticipants}`}</dd></div>
                    ) : null}
                  </dl>
                  <p className="competition-result-note">
                    Your position can change as other participants finish. Final ranks and prizes
                    appear on the results page once TypingHub publishes them.
                  </p>
                </>
              ) : (
                <>
                  <h3>
                    <FontAwesomeIcon icon={faExclamationTriangle} />
                    Result not submitted
                  </h3>
                  <p className="competition-result-note">{submitError}</p>
                  {pendingSubmission.current && (
                    <button className="start-test-btn" onClick={sendSubmission}>
                      Try submitting again
                    </button>
                  )}
                </>
              )}
              <div className="competition-result-actions">
                <Link to="/competition-results" className="competition-result-link">Competition results</Link>
                <Link to="/" className="competition-result-link">Back to Home</Link>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Instructions (before starting, or before resuming after a reload).
  const resuming = resumeSeconds !== null;
  return (
    <>
      {helmet}
      <div className="competition-test-container">
        <div className="competition-test-header">
          <div className="header-left">
            <h1>
              <FontAwesomeIcon icon={faTrophy} />
              Weekly Competition Test
            </h1>
            <p>{`Welcome, ${entrant?.name || ''} (ID: ${entrant?.secretId || ''})`}</p>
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
              <li><FontAwesomeIcon icon={faClock} />{resuming
                ? `Your attempt is already running: about ${minutesLabel(resumeSeconds || 0)} left`
                : `Test duration is ${minutesLabel(durationSeconds)}. The timer starts on the server when you press Start Test and does not pause`}
              </li>
              <li><FontAwesomeIcon icon={faKeyboard} />Backspace, Delete and arrow keys are disabled; copy and paste are blocked</li>
              <li><FontAwesomeIcon icon={faHourglassEnd} />The test submits automatically when time runs out</li>
              <li><FontAwesomeIcon icon={faLock} />Your result is scored on the server and cannot be changed</li>
              <li><FontAwesomeIcon icon={faClock} />Speed is measured over the full test time unless you finish the whole passage, so keep typing until the timer ends</li>
              <li><FontAwesomeIcon icon={faWifi} />Keep a stable internet connection until your result is shown</li>
            </ul>
            {resuming && (
              <p className="competition-result-note">
                Text typed before the reload was not saved. Resuming shows the passage again with the remaining time.
              </p>
            )}
            <button className="start-test-btn" onClick={handleStartTest}>
              <FontAwesomeIcon icon={faPlay} />
              {resuming ? 'Resume Test' : 'Start Test'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default CompetitionTypingTest;
