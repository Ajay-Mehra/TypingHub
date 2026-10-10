import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { faCalendar, faClock, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import TypingEngine from '../components/common/TypingEngine';
import SectionHead from '../components/common/SectionHead';
import { API_CONFIG } from '../config/api';
import {
  PublicLiveExam,
  boundaryPassed,
  clockOffset,
  describeStatus,
  formatIstDate,
  formatWindow
} from '../utils/liveExamTime';
import '../styles/th-system.css';
import './LiveTypingTest.css';

type LoadState = 'loading' | 'ready' | 'not-found' | 'error';

// Same benchmark the live page has always shown in the engine header.
const QUALIFICATION = { minWpm: 25, minAccuracy: 85 };

const LiveExamTest: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [state, setState] = useState<LoadState>('loading');
  const [exam, setExam] = useState<PublicLiveExam | null>(null);
  const [offset, setOffset] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  // Once the passage has loaded the attempt keeps it, even if the window
  // closes mid-test; later refreshes only update the waiting screen.
  const [attempt, setAttempt] = useState<PublicLiveExam | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`${API_CONFIG.BASE_URL}/live-exams/${encodeURIComponent(id || '')}`);
      if (res.status === 404) {
        setState('not-found');
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data || !data.exam) throw new Error('Malformed response');
      setOffset(clockOffset(data.serverNow));
      setExam(data.exam);
      if (data.exam.status === 'live' && data.exam.passage) {
        setAttempt(prev => prev || data.exam);
      }
      setState('ready');
    } catch {
      setState(prev => (prev === 'ready' ? prev : 'error'));
    }
  }, [id]);

  useEffect(() => {
    setState('loading');
    setAttempt(null);
    load();
  }, [load]);

  const waiting = state === 'ready' && !attempt;
  useEffect(() => {
    if (!waiting) return undefined;
    const tick = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(tick);
  }, [waiting]);

  const serverNow = nowMs + offset;
  useEffect(() => {
    if (waiting && exam && boundaryPassed(exam, serverNow)) load();
  }, [waiting, exam, serverNow, load]);

  const config = useMemo(() => (attempt ? {
    testName: `${attempt.name} — Live Typing Test`,
    timeLimit: attempt.timeLimit * 60,
    passageCategory: 'Live Typing Test',
    qualificationCriteria: QUALIFICATION,
    customPassage: attempt.passage,
    // The exam decides; the student cannot change it.
    disableBackspace: attempt.backspaceAllowed === false,
    lockBackspaceSetting: true,
    // A Hindi live exam types through the Hindi layouts, as on the exam pages.
    ...(attempt.language === 'Hindi' ? { hindiMinWpm: QUALIFICATION.minWpm, defaultLanguage: 'hindi' as const } : {})
  } : null), [attempt]);

  const head = (title: string) => (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content="A free daily live typing test on TypingHub. Attempt it during its IST window and see your report straight away." />
      {/* Per-exam pages are temporary; the schedule lives at /live-typing-test. */}
      <meta name="robots" content="noindex, follow" />
    </Helmet>
  );

  if (attempt && config) {
    return (
      <div className="live-typing-test-page" style={{ padding: 0 }}>
        {head(`${attempt.name} Live Typing Test | TypingHub`)}
        <TypingEngine
          config={config}
          hideDurationSelector
          hidePassageSelector
          backButton={(
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/live-typing-test')}>
              ← Back to Live Tests
            </button>
          )}
        />
      </div>
    );
  }

  return (
    <div className="live-typing-test-page th-scope">
      {head(exam ? `${exam.name} Live Typing Test | TypingHub` : 'Live Typing Test | TypingHub')}
      <div className="lt-inner">
        <section className="lt-section" aria-labelledby="lt-exam-heading" aria-busy={state === 'loading'}>
          {state === 'loading' && (
            <>
              <SectionHead as="h1" id="lt-exam-heading" icon={faClock} title="Live Typing Test" sub="Loading the test…" badge="Times in IST" />
              <div className="lt-skeleton-list"><div className="lt-skeleton-row" /></div>
            </>
          )}

          {state === 'not-found' && (
            <div className="lt-exam-state">
              <SectionHead as="h1" id="lt-exam-heading" icon={faTriangleExclamation} title="Live test not found" sub="This link is not valid, or the test has been removed." />
              <div className="lt-empty-actions" style={{ justifyContent: 'flex-start' }}>
                <Link to="/live-typing-test" className="th-btn th-btn--sm th-btn--primary">See today&apos;s live tests</Link>
                <Link to="/typing-test" className="th-btn th-btn--sm th-btn--secondary">Take the practice test</Link>
              </div>
            </div>
          )}

          {state === 'error' && (
            <div className="lt-exam-state">
              <SectionHead as="h1" id="lt-exam-heading" icon={faTriangleExclamation} title="The test could not be loaded" sub="Check your connection and try again." />
              <div className="lt-empty-actions" style={{ justifyContent: 'flex-start' }}>
                <button type="button" className="th-btn th-btn--sm th-btn--primary" onClick={() => { setState('loading'); load(); }}>Try again</button>
                <Link to="/live-typing-test" className="th-btn th-btn--sm th-btn--secondary">All live tests</Link>
              </div>
            </div>
          )}

          {state === 'ready' && exam && (
            <div className="lt-exam-state">
              <SectionHead
                as="h1"
                id="lt-exam-heading"
                icon={faCalendar}
                title={`${exam.name} Live Typing Test`}
                sub="A free daily timed test. It opens only during its window; your report appears as soon as you finish."
                badge="Times in IST"
              />
              <div className="lt-exam-facts">
                <div className="lt-exam-fact"><span>Daily window (IST)</span><strong>{formatWindow(exam)}</strong></div>
                <div className="lt-exam-fact"><span>Duration</span><strong>{`${exam.timeLimit} min`}</strong></div>
                <div className="lt-exam-fact"><span>Language</span><strong>{exam.language}</strong></div>
                <div className="lt-exam-fact"><span>Backspace</span><strong>{exam.backspaceAllowed === false ? 'Not allowed' : 'Allowed'}</strong></div>
                <div className="lt-exam-fact"><span>Last day</span><strong>{formatIstDate(exam.endDate)}</strong></div>
              </div>
              <p className="lt-exam-status" role="status">{describeStatus(exam, serverNow)}</p>
              <div className="lt-empty-actions" style={{ justifyContent: 'flex-start' }}>
                {exam.practicePath && (
                  <Link to={exam.practicePath} className="th-btn th-btn--sm th-btn--primary">Practise this exam meanwhile</Link>
                )}
                <Link to="/live-typing-test" className={`th-btn th-btn--sm ${exam.practicePath ? 'th-btn--secondary' : 'th-btn--primary'}`}>All live tests</Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default LiveExamTest;
