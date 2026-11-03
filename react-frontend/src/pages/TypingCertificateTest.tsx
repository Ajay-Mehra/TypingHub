import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { OfficialCertificate } from '../components/Certificate/OfficialCertificate';
import { downloadRenderedCertificate } from '../utils/certificateDownloader';
import { 
  faAward, 
  faCheckCircle, 
  faShieldAlt, 
  faCalculator, 
  faUser,
  faIdCard,
  faMobileAlt,
  faFilePdf,
  faTimes,
  faTimesCircle,
  faQuestionCircle,
  faImage,
  faClock,
  faBullseye,
  faKeyboard,
  faClipboardCheck
} from '@fortawesome/free-solid-svg-icons';
import TypingEngine from '../components/common/TypingEngine';
import CertProgressPanel from '../components/Certificate/CertProgressPanel';
import SectionHead from '../components/common/SectionHead';
import FaqList from '../components/common/FaqList';
import '../styles/th-system.css';
import AdSlot from '../components/common/AdSlot';
import './TypingCertificateTest.css';

// The server times and scores every stage (see backend/utils/certificateAttempts.js);
// the certificate is issued only from the three stages it recorded.
const ATTEMPT_KEY = 'certAttemptId';
const postJson = async (url: string, body?: unknown, signal?: AbortSignal) => {
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) abort();
  signal?.addEventListener('abort', abort, {once:true});
  const timeout = setTimeout(abort, 30000);
  try {
  const response = await fetch(url, {
    method: 'POST', signal: controller.signal,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, data };
  } finally { clearTimeout(timeout); signal?.removeEventListener('abort', abort); }
};

interface TestResultStage {
  stage: number;
  netSpeed: number;
  accuracy: number;
  mistakes: number;
}

// The passed stages of the current sitting, so a reload or a discarded tab
// does not throw away up to 20 minutes of passed stages. The server checks
// every stage itself; this only points back to its attempt, which it keeps
// for three days (CertificateAttempt TTL).
const PROGRESS_KEY = 'certAttemptProgress';
const ATTEMPT_LIFETIME_MS = (3 * 24 - 1) * 60 * 60 * 1000;
// Kept only to re-show an issued certificate, which this page no longer does.
const LEGACY_CERT_KEYS = ['lastCertFatherName', 'lastCertSpeed', 'lastCertAccuracy'];
interface SittingProgress {
  attemptId: string;
  createdAt: number;
  stages: TestResultStage[];
}

const readSitting = (): SittingProgress | null => {
  try {
    const parsed = JSON.parse(localStorage.getItem(PROGRESS_KEY) || 'null');
    if (!parsed || typeof parsed.attemptId !== 'string' || !Array.isArray(parsed.stages)) return null;
    if (!(Date.now() - Number(parsed.createdAt) < ATTEMPT_LIFETIME_MS)) return null;
    // Stages are passed in order, so keep the unbroken run from Stage 1.
    const stages: TestResultStage[] = [];
    for (let s = 1; s <= 3; s += 1) {
      const row = parsed.stages.find((r: TestResultStage) => r && r.stage === s);
      if (!row) break;
      stages.push({
        stage: s,
        netSpeed: Number(row.netSpeed) || 0,
        accuracy: Number(row.accuracy) || 0,
        mistakes: Number(row.mistakes) || 0
      });
    }
    return { attemptId: parsed.attemptId, createdAt: Number(parsed.createdAt), stages };
  } catch {
    return null;
  }
};

const writeSitting = (sitting: SittingProgress) => {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(sitting));
    // The /certificate tracker reads this count.
    localStorage.setItem('testsCompleted', String(sitting.stages.length));
  } catch { /* private mode */ }
};

// FAQ specific to the certificate test itself — the rules a candidate hits while
// sitting it. The certificate page answers the "what is the certificate" side.
const testFaqs = [
  {
    topic: 'Stages',
    q: 'Why are there three stages instead of one test?',
    a: 'A single strong run can be luck. Three separate 10-minute sessions show the speed is repeatable, which is the whole claim the certificate makes.'
  },
  {
    topic: 'Submit',
    q: 'Why is there no submit button during the test?',
    a: 'Each stage runs the full 10 minutes so every candidate is measured over the same duration. The test ends and scores itself when the timer reaches zero.'
  },
  {
    topic: 'Failing',
    q: 'What happens if I fail a stage?',
    a: 'Only that stage is repeated. Stages already passed are kept, so a failed Stage 2 does not send you back to Stage 1.'
  },
  {
    topic: '150 words',
    q: 'Why is a minimum of 150 typed words required?',
    a: 'Speed and accuracy calculated from a very short sample are unreliable. 150 words over 10 minutes is the floor at which the figures become meaningful enough to certify.'
  },
  {
    topic: 'Cost',
    q: 'Is the certificate test free?',
    a: 'Yes, at every stage. There is no fee to sit the test, to generate the certificate or to download the PDF.'
  },
  {
    topic: 'Employers',
    q: 'How does an employer check the certificate?',
    a: 'Every certificate carries a QR code and a verification code. Scanning the code opens the public verification page, where the recorded speed, accuracy and test date are shown from the registry.'
  }
];

const TypingCertificateTest = () => {
  const testCertRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState<boolean>(false);
  const [stage, setStage] = useState<number>(1);
  const [stageResults, setStageResults] = useState<TestResultStage[]>([]);
  const [stageNotification, setStageNotification] = useState<string | null>(null);
  // Drives the banner's colour and icon. Sniffing the message text for
  // 'Disqualified' used to show a green tick on a failed stage.
  const [stageFailed, setStageFailed] = useState<boolean>(false);
  const [scoringStage, setScoringStage] = useState<boolean>(false);
  const attemptIdRef = useRef<string | null>(null);
  const attemptCreatedAtRef = useRef<number>(0);
  const stageStartRef = useRef<Promise<boolean> | null>(null);
  const creationRef = useRef<Promise<string | null> | null>(null);
  const [preparedStage,setPreparedStage] = useState<{stage:number;content:string;contentHash:string;rules:{minWpm:number;minAccuracy:number}} | null>(null);
  const [prepareError,setPrepareError] = useState('');
  const [prepareRetry,setPrepareRetry] = useState(0);
  const [assessmentCriteria,setAssessmentCriteria] = useState({minWpm:30,minAccuracy:95});

  const ensureAttempt = async (): Promise<string | null> => {
    if (attemptIdRef.current) return attemptIdRef.current;
    if(creationRef.current)return creationRef.current;
    creationRef.current=(async()=>{
    const { ok, data } = await postJson('/api/certificates/attempts',{protocolVersion:2});
    if (!ok || !data.attemptId) return null;
    attemptIdRef.current = data.attemptId;
    attemptCreatedAtRef.current = Date.now();
    try { localStorage.setItem(ATTEMPT_KEY, data.attemptId); } catch { /* private mode */ }
    // A fresh sitting starts with no passed stages.
    writeSitting({ attemptId: data.attemptId, createdAt: attemptCreatedAtRef.current, stages: [] });
    return data.attemptId;
    })();
    try{return await creationRef.current;}finally{creationRef.current=null;}
  };

  // The server confirms the exact prepared text before the browser clock runs.
  const handleStageStart = (): Promise<boolean> => {
    stageStartRef.current=(async()=>{
      if(!preparedStage||preparedStage.stage!==stage||!attemptIdRef.current)return false;
      try{
        const {ok,data}=await postJson(`/api/certificates/attempts/${attemptIdRef.current}/stages/${stage}/start`,{contentHash:preparedStage.contentHash});
        if(!ok){setPrepareError(data.message||'The stage could not start. Please retry.');return false;}
        setPrepareError('');return true;
      }catch{setPrepareError('Connection problem. The timer has not started; please retry.');return false;}
    })();
    return stageStartRef.current;
  };
  
  // Form modal state
  const [showCandidateModal, setShowCandidateModal] = useState<boolean>(false);
  const [fullName, setFullName] = useState<string>('');
  const [relationType, setRelationType] = useState<'S/o' | 'D/o' | 'W/o' | 'C/o'>('S/o');
  const [fatherName, setFatherName] = useState<string>('');
  // Combined contact field (mobile number or email — one is required)
  const [contactInfo, setContactInfo] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  
  // Certificate generated state
  const [generatedCertificate, setGeneratedCertificate] = useState<{
    id: string;
    verificationCode: string;
    downloadUrl: string;
    userName: string;
    fatherName: string;
    relationType?: 'S/o' | 'D/o' | 'W/o' | 'C/o';
    typingSpeed: number;
    accuracy: number;
    /** Issue date recorded by the server; the verification page shows this one. */
    testDate?: string;
    criteria?: {version?:number;minWpm?:number;minAccuracy?:number;minWords?:number;stageSeconds?:number};
  } | null>(null);

  // Resume this browser's unfinished sitting, and offer the details form when
  // all three stages are passed and no certificate was issued for them yet.
  //
  // A certificate issued earlier is never shown again on its own: it used to
  // pop up on every visit with the previous candidate's name and father's
  // name, which on a shared or cyber-café computer is the next person's view.
  useEffect(() => {
    window.scrollTo(0, 0);
    let isDismissed = false;
    try {
      isDismissed = sessionStorage.getItem('certModalDismissed') === 'true';
      LEGACY_CERT_KEYS.forEach((key) => localStorage.removeItem(key));
    } catch { /* private mode */ }

    const sitting = readSitting();
    if (sitting) {
      attemptIdRef.current=sitting.attemptId;
      attemptCreatedAtRef.current=sitting.createdAt;
      if (sitting.stages.length > 0 && sitting.stages.length < 3) {
        attemptIdRef.current = sitting.attemptId;
        attemptCreatedAtRef.current = sitting.createdAt;
        setStageResults(sitting.stages);
        setStage(sitting.stages.length + 1);
      } else if (sitting.stages.length === 3 && !isDismissed) {
        // Starting Stage 1 again begins a fresh sitting, as it always did.
        setShowCandidateModal(true);
      }
      return;
    }

    // Saved by older versions of this page: three stages passed, no record of
    // the attempt's progress, and no certificate issued in this browser.
    try {
      const completed = parseInt(localStorage.getItem('testsCompleted') || '0', 10);
      const issued = localStorage.getItem('lastCertVerCode');
      if (completed >= 3 && !issued && localStorage.getItem(ATTEMPT_KEY) && !isDismissed) {
        setShowCandidateModal(true);
      }
    } catch { /* private mode */ }
  }, []);

  useEffect(()=>{
    const controller=new AbortController();let cancelled=false;
    setPreparedStage(null);setPrepareError('');
    void(async()=>{
      try{
        const id=await ensureAttempt();
        if(cancelled)return;
        if(!id)throw new Error('Certificate assessment is temporarily unavailable. Retry preparation.');
        const {ok,status,data}=await postJson(`/api/certificates/attempts/${id}/stages/${stage}/prepare`,undefined,controller.signal);
        if(cancelled)return;
        if(!ok){
          if(status===404){
            attemptIdRef.current=null;
            try{localStorage.removeItem(PROGRESS_KEY);localStorage.removeItem(ATTEMPT_KEY);}catch{}
            setStageResults([]);setStage(1);setPrepareRetry(v=>v+1);return;
          }
          throw new Error(data.message||'The stage passage could not be prepared.');
        }
        const completed:TestResultStage[]=Array.isArray(data.completed)?data.completed:[];
        if(typeof data.rules?.minWpm==='number'&&typeof data.rules?.minAccuracy==='number')setAssessmentCriteria(data.rules);
        setStageResults(completed);
        writeSitting({attemptId:id,createdAt:attemptCreatedAtRef.current,stages:completed});
        if(data.complete){
          let dismissed=false;try{dismissed=sessionStorage.getItem('certModalDismissed')==='true';}catch{}
          if(!dismissed)setShowCandidateModal(true);
          return;
        }
        if(typeof data.content!=='string'||!data.content||typeof data.contentHash!=='string')throw new Error('The prepared passage is incomplete. Please retry.');
        if(data.stage!==stage){setStage(data.stage);return;}
        setPreparedStage({stage,content:data.content,contentHash:data.contentHash,rules:data.rules});
      }catch(error){if(!cancelled)setPrepareError(error instanceof Error?error.message:'Could not prepare the assessment.');}
    })();
    return()=>{cancelled=true;controller.abort();};
  },[stage,prepareRetry]); // ensureAttempt uses stable refs; never refetch on each keystroke.

  // Build config per stage — initialPassageIndex ensures each stage uses its own passage
  const config = {
    testName: `TypingHub Certificate Assessment — Stage ${stage} of 3`,
    timeLimit: 600, // 10 minutes
    passageCategory: 'Certificate Test',
    startDisabled: !preparedStage || preparedStage.stage!==stage || scoringStage || stageResults.some(s=>s.stage===stage),
    beforeStart: handleStageStart,
    customPassage: preparedStage?.stage===stage ? preparedStage.content : undefined,
    initialPassageIndex: preparedStage?.stage===stage ? 0 : stage - 1,
    qualificationCriteria: {
      minWpm: assessmentCriteria.minWpm,
      minAccuracy: assessmentCriteria.minAccuracy
    }
  };

  const handleTestComplete = async (results: Record<string, unknown>) => {
    setScoringStage(true);
    let score: { netSpeed: number; accuracy: number; mistakes: number; passed: boolean; reason?: string } | null = null;
    let failure = '';
    try {
      const started = stageStartRef.current ? await stageStartRef.current : false;
      const id = attemptIdRef.current;
      if (!started || !id) {
        failure = 'This stage could not be recorded (connection problem when it started).';
      } else {
        const { ok, data } = await postJson(`/api/certificates/attempts/${id}/stages/${stage}/finish`, {
          typedText: String(results.typedText || ''),
          backspaces: Number(results.backspaces) || 0
        });
        if (ok) score = data;
        else failure = data.message || 'This stage could not be scored.';
      }
    } catch {
      failure = 'Network error while scoring this stage.';
    } finally {
      setScoringStage(false);
    }

    if (!score || !score.passed) {
      setStageFailed(true);
      setStageNotification(`Stage ${stage} not passed: ${score ? score.reason : failure} Please retake Stage ${stage}.`);
      return;
    }
    const { netSpeed, accuracy, mistakes } = score;

    const newResult: TestResultStage = { stage, netSpeed, accuracy, mistakes };
    const updatedResults = [...stageResults, newResult];
    setStageResults(updatedResults);
    if (attemptIdRef.current) {
      writeSitting({
        attemptId: attemptIdRef.current,
        createdAt: attemptCreatedAtRef.current || Date.now(),
        stages: updatedResults
      });
    }

    if (stage === 1) {
      setStageFailed(false);
      setStageNotification(`Stage 1 Passed! (Speed: ${netSpeed} WPM, Accuracy: ${accuracy}%). Starting Stage 2…`);
      setTimeout(() => {
        setStage(2);
        setStageNotification(null);
      }, 2500);
    } else if (stage === 2) {
      setStageFailed(false);
      setStageNotification(`Stage 2 Passed! (Speed: ${netSpeed} WPM, Accuracy: ${accuracy}%). Starting Final Stage 3…`);
      setTimeout(() => {
        setStage(3);
        setStageNotification(null);
      }, 2500);
    } else if (stage === 3) {
      try { sessionStorage.removeItem('certModalDismissed'); } catch { /* private mode */ }
      setShowCandidateModal(true);
    }
  };

  // Close modal and reset generated certificate state
  const handleCloseModal = (e?: React.MouseEvent) => {
    if (submitting || downloading) return;
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    try { sessionStorage.setItem('certModalDismissed', 'true'); } catch { /* private mode */ }
    setShowCandidateModal(false);
    if(generatedCertificate){
      setStageResults([]);setPreparedStage(null);setStage(1);setPrepareRetry(v=>v+1);
    }
    setGeneratedCertificate(null);
    setFormError(null);
  };

  // Detect whether contactInfo looks like an email or a mobile number
  const isEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
  const isMobile = (val: string) => /^[6-9]\d{9}$/.test(val.trim());

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!fullName.trim()) {
      setFormError('Please enter your Full Candidate Name.');
      return;
    }
    if (!fatherName.trim()) {
      setFormError("Please enter Father's Name.");
      return;
    }
    const contact = contactInfo.trim();
    if (!contact) {
      setFormError('Please enter your Mobile Number or Email Address.');
      return;
    }
    if (!isEmail(contact) && !isMobile(contact)) {
      setFormError('Enter a valid 10-digit Mobile Number or Email Address.');
      return;
    }

    setSubmitting(true);

    try {
      let attemptId = attemptIdRef.current || readSitting()?.attemptId || null;
      if (!attemptId) {
        try { attemptId = localStorage.getItem(ATTEMPT_KEY); } catch { attemptId = null; }
      }
      // Speed and accuracy are taken from the server-scored stages.
      const payload = {
        userName: fullName.trim(),
        fatherName: fatherName.trim(),
        relationType,
        mobileNumber: isMobile(contact) ? contact : '',
        email: isEmail(contact) ? contact : '',
        attemptId
      };

      const response = await fetch('/api/certificates/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (data.success) {
        try {
          // Persist so Certificate.tsx download button can use it (it opens
          // the public verification page, which needs only the code and name).
          localStorage.setItem('lastCertId', data.certificate.id);
          localStorage.setItem('lastCertVerCode', data.certificate.verificationCode);
          localStorage.setItem('lastCertUserName', data.certificate.userName);
          LEGACY_CERT_KEYS.forEach((key) => localStorage.removeItem(key));
          // This sitting is used up; the next visit starts a new one.
          localStorage.removeItem(ATTEMPT_KEY);
          localStorage.removeItem(PROGRESS_KEY);
          localStorage.removeItem('testsCompleted');
        } catch { /* private mode */ }
        attemptIdRef.current = null;
        setGeneratedCertificate(data.certificate);
      } else {
        setFormError(data.message || 'Failed to generate certificate');
      }
    } catch (err) {
      console.error('Error submitting candidate details:', err);
      setFormError('Network error while generating certificate. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>{`Free Typing Certificate Test Online 2026 (Stage ${stage} of 3) | TypingHub`}</title>
        <meta name="description" content="Take three timed TypingHub assessments and record your practice speed and accuracy with a free, verifiable platform certificate." />
        <link rel="canonical" href="https://typinghub.in/typing-certificate-test" />
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: testFaqs.map(f => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a }
            }))
          })}
        </script>
      </Helmet>

      {/* Stage transition banner — a full-bleed status strip, deliberately not a
          card, and outside the scoped wrapper so it spans the viewport */}
      {stageNotification && (
        <div
          className={`cert-stage-banner ${stageFailed ? 'is-fail' : 'is-pass'}`}
          role="status"
          aria-live="polite"
        >
          <FontAwesomeIcon icon={stageFailed ? faTimesCircle : faCheckCircle} aria-hidden="true" />
          <span>{stageNotification}</span>
        </div>
      )}

      {/* Typing Engine — key={stage} remounts so each stage is a fresh session.
          Left outside every wrapper on this page: it carries its own zoom and
          responsive rules and is shared with four other pages. */}
      <TypingEngine
        key={`${stage}-${preparedStage?.stage===stage?preparedStage.contentHash:'reference'}`}
        config={config}
        hideDurationSelector={true}
        hidePassageSelector={true}
        hideReportModal={true}
        hideSubmitButton={true}
        certificateStageBanner={`TypingHub Certificate Assessment — Stage ${stage} of 3`}
        // No Pause during a stage: paused time does not count, so ten rested
        // one-minute sprints with the passage on screen could be certified as
        // a sustained 10-minute speed.
        hidePauseRestart={true}
        onTestComplete={handleTestComplete}
      />
      {prepareError && <p className="cert-scoring-note" role="alert">{prepareError} <button type="button" onClick={()=>setPrepareRetry(v=>v+1)}>Retry preparation</button></p>}
      {!preparedStage&&!prepareError&&stageResults.length<3&&<p className="cert-scoring-note" role="status">Preparing your assessment passage…</p>}
      {stageResults.length===3&&!generatedCertificate&&<div className="cert-scoring-note">
        <button type="button" onClick={()=>setShowCandidateModal(true)}>Generate certificate</button>{' '}
        <button type="button" onClick={()=>{
          attemptIdRef.current=null;stageStartRef.current=null;setStageResults([]);setPreparedStage(null);setStage(1);setPrepareRetry(v=>v+1);
          try{localStorage.removeItem(PROGRESS_KEY);localStorage.removeItem(ATTEMPT_KEY);sessionStorage.removeItem('certModalDismissed');}catch{}
        }}>Start a new assessment</button>
      </div>}
      {scoringStage && (
        <p className="cert-scoring-note" role="status">Checking your stage result…</p>
      )}

      {/* ── Candidate data modal ───────────────────────────────────────────
          The preview stays outside the zoomed test wrapper. PNG captures its
          full-size layout; PDF downloads the server-rendered stored record. */}
      {showCandidateModal && (
        <div
          className="cert-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseModal(e);
          }}
        >
          <div
            className={`cert-modal-panel${generatedCertificate ? ' is-issued' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-modal-title"
          >
            <button
              type="button"
              className="cert-modal-close"
              disabled={submitting || downloading}
              onClick={handleCloseModal}
              aria-label="Close modal"
              title="Close"
            >
              <FontAwesomeIcon icon={faTimes} />
            </button>

            {!generatedCertificate ? (
              <div>
                <div className="cert-modal-head">
                  <span className="cert-modal-icon" aria-hidden="true">
                    <FontAwesomeIcon icon={faCheckCircle} />
                  </span>
                  <h2 id="cert-modal-title">Congratulations! All 3 Tests Completed</h2>
                  <p>Enter candidate details for your verifiable TypingHub certificate.</p>
                </div>

                {formError && (
                  <div className="cert-modal-error" role="alert">{formError}</div>
                )}

                <form onSubmit={handleFormSubmit}>
                  <div className="cert-field">
                    <label htmlFor="cert-full-name">
                      <FontAwesomeIcon icon={faUser} className="cert-field-icon blue" aria-hidden="true" />
                      Full Name of Candidate *
                    </label>
                    <input
                      type="text"
                      id="cert-full-name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      maxLength={80}
                      required
                    />
                  </div>

                  <div className="cert-field">
                    <label htmlFor="cert-father-name">
                      <FontAwesomeIcon icon={faIdCard} className="cert-field-icon green" aria-hidden="true" />
                      Relation &amp; Guardian / Parent Name *
                    </label>
                    <div className="cert-field-row">
                      <select
                        value={relationType}
                        onChange={(e) => setRelationType(e.target.value as any)}
                        aria-label="Relation to guardian or parent"
                        className="cert-relation-select"
                      >
                        <option value="S/o">S/o (Son of)</option>
                        <option value="D/o">D/o (Daughter of)</option>
                        <option value="W/o">W/o (Wife of)</option>
                        <option value="C/o">C/o (Care of / Guardian)</option>
                      </select>
                      <input
                        type="text"
                        id="cert-father-name"
                        value={fatherName}
                        onChange={(e) => setFatherName(e.target.value)}
                        placeholder="e.g. Suresh Sharma"
                        maxLength={80}
                        required
                      />
                    </div>
                  </div>

                  <div className="cert-field">
                    <label htmlFor="cert-contact">
                      <FontAwesomeIcon icon={faMobileAlt} className="cert-field-icon orange" aria-hidden="true" />
                      Mobile Number or Email Address *
                    </label>
                    <input
                      type="text"
                      id="cert-contact"
                      value={contactInfo}
                      onChange={(e) => setContactInfo(e.target.value)}
                      placeholder="9876543210  or  rahul@example.com"
                    />
                    <p className="cert-field-hint">
                      Enter a 10-digit mobile number <em>or</em> a valid email address.
                    </p>
                  </div>

                  <button type="submit" className="cert-modal-submit" disabled={submitting}>
                    <FontAwesomeIcon icon={faFilePdf} aria-hidden="true" />
                    {submitting ? 'Generating PDF Certificate…' : 'Generate Verified Certificate'}
                  </button>
                </form>
              </div>
            ) : (
              <div className="cert-modal-issued">
                <div className="cert-modal-head">
                  <span className="cert-modal-icon" aria-hidden="true">
                    <FontAwesomeIcon icon={faCheckCircle} />
                  </span>
                  <h2 id="cert-modal-title">TypingHub Certificate Issued!</h2>
                </div>

                {/* Single source of truth — this exact node is what gets captured */}
                <div className="cert-modal-stage">
                  <OfficialCertificate
                    ref={testCertRef}
                    userName={generatedCertificate?.userName || fullName}
                    fatherName={generatedCertificate?.fatherName || fatherName}
                    relationType={generatedCertificate?.relationType || relationType}
                    typingSpeed={generatedCertificate?.typingSpeed || 0}
                    accuracy={generatedCertificate?.accuracy || 0}
                    testDate={generatedCertificate?.testDate || new Date()}
                    criteria={generatedCertificate?.criteria}
                    certificateId={generatedCertificate?.id || 'CERT-PREVIEW'}
                    verificationCode={generatedCertificate?.verificationCode || 'VC-PREVIEW'}
                  />
                </div>

                <div className="cert-modal-actions">
                  <button
                    type="button"
                    className="cert-action-btn is-primary"
                    disabled={downloading}
                    onClick={async () => {
                      if (!testCertRef.current || !generatedCertificate) return;
                      setDownloading(true);
                      try {
                        await downloadRenderedCertificate({
                          element: testCertRef.current,
                          filename: `TypingHub-Certificate-${generatedCertificate.id}`,
                          format: 'pdf'
                        });
                      } catch (e) {
                        setFormError(e instanceof Error ? e.message : 'PDF download failed. Please retry.');
                      } finally {
                        setDownloading(false);
                      }
                    }}
                  >
                    <FontAwesomeIcon icon={faFilePdf} aria-hidden="true" />
                    {downloading ? 'Preparing PDF…' : 'Download PDF Certificate'}
                  </button>

                  <button
                    type="button"
                    className="cert-action-btn"
                    disabled={downloading}
                    onClick={async () => {
                      if (!testCertRef.current || !generatedCertificate) return;
                      setDownloading(true);
                      try {
                        await downloadRenderedCertificate({
                          element: testCertRef.current,
                          filename: `TypingHub-Certificate-${generatedCertificate.id}`,
                          format: 'png'
                        });
                      } catch (e) {
                        setFormError(e instanceof Error ? e.message : 'PNG download failed. Please retry.');
                      } finally {
                        setDownloading(false);
                      }
                    }}
                  >
                    <FontAwesomeIcon icon={faImage} aria-hidden="true" />
                    Download PNG
                  </button>

                  <a
                    className="cert-action-btn is-verify"
                    href={`/certificate-verification?code=${generatedCertificate?.verificationCode}&name=${encodeURIComponent(generatedCertificate?.userName || '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FontAwesomeIcon icon={faShieldAlt} aria-hidden="true" />
                    Verify Online
                  </a>
                </div>
                {formError && <p className="cert-modal-error" role="alert">{formError}</p>}
              </div>
            )}
          </div>
        </div>
      )}

      <div id="typing-certificate-test-page" className="typing-certificate-test-page th-scope">
        {/* 1. What this page is, and where the candidate is in it */}
        <section className="tct-section tct-intro-section">
          <SectionHead
            as="h1"
            id="tct-page-title"
            icon={faAward}
            title="TypingHub Certificate Test — 3 Stage Assessment"
            sub="Three 10-minute timed sessions measuring net speed and accuracy against TypingHub practice targets."
            badge={stageResults.length >= 3 ? 'All stages cleared' : `Stage ${stage} of 3`}
          />
          <CertProgressPanel
            minWpm={assessmentCriteria.minWpm}
            minAccuracy={assessmentCriteria.minAccuracy}
            label="Stage"
            done={[1, 2, 3].map(num => stageResults.some(r => r.stage === num))}
            current={stage}
            note="This is not a government qualification. Clear all three and a verifiable PDF certificate with its own QR verification code is issued free of charge."
          />
        </section>

        {/* 2. The rules */}
        <section className="tct-section" aria-labelledby="tct-rules-heading">
          <SectionHead id="tct-rules-heading" icon={faAward} title={"How the Certificate Test Works"} sub={"The same three rules apply to every stage and every candidate."} badge={'3 Rules'} />

          <div className="th-grid tct-rules-grid">
            <div className="th-card th-feature-card blue">
              <div className="th-icon blue"><FontAwesomeIcon icon={faClock} aria-hidden="true" /></div>
              <span className="th-pill">10 Minutes</span>
              <h3>Full Test Duration</h3>
              <p>
                Each stage runs the complete 600 seconds with no early submission, so every
                candidate is measured over exactly the same window and sustained endurance counts.
              </p>
            </div>
            <div className="th-card th-feature-card green">
              <div className="th-icon green"><FontAwesomeIcon icon={faBullseye} aria-hidden="true" /></div>
              <span className="th-pill">Pass Mark</span>
              <h3>Passing Criteria</h3>
              <p>
                A stage counts only when net speed reaches {assessmentCriteria.minWpm} WPM, character accuracy reaches {assessmentCriteria.minAccuracy}% and at
                least 150 words are typed. Miss any one and that stage is repeated.
              </p>
            </div>
            <div className="th-card th-feature-card orange">
              <div className="th-icon orange"><FontAwesomeIcon icon={faShieldAlt} aria-hidden="true" /></div>
              <span className="th-pill">QR Verified</span>
              <h3>Anti-Cheat &amp; Verification</h3>
              <p>
                Sample-size validation and copy prevention run during the test, and every issued
                certificate carries a unique QR code that resolves to the public registry.
              </p>
            </div>
          </div>
        </section>
        <AdSlot kind="in-article" />

        {/* 3. The formula — the page's most specific content */}
        <section className="tct-section" aria-labelledby="tct-formula-heading">
          <SectionHead id="tct-formula-heading" icon={faCalculator} title={"How Net Speed Is Calculated"} sub={"TypingHub practice calculations, applied consistently across all three stages."} badge={'Formula'} />

          <div className="th-grid tct-formula-grid">
            <div className="th-card th-feature-card blue">
              <div className="th-icon blue"><FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /></div>
              <span className="th-pill">STEP 01</span>
              <h3>Gross WPM</h3>
              <p>
                <strong>(Total Keystrokes / 5) / 10 Minutes</strong> — every keystroke counts,
                spaces included, divided by five to convert it into standard words.
              </p>
            </div>
            <div className="th-card th-feature-card green">
              <div className="th-icon green"><FontAwesomeIcon icon={faCalculator} aria-hidden="true" /></div>
              <span className="th-pill">STEP 02</span>
              <h3>Net WPM</h3>
              <p>
                <strong>Gross WPM − (Weighted Practice Errors / 10)</strong> — mistakes left
                uncorrected are deducted, and this is the figure printed on the certificate.
              </p>
            </div>
            <div className="th-card th-feature-card orange">
              <div className="th-icon orange"><FontAwesomeIcon icon={faClipboardCheck} aria-hidden="true" /></div>
              <span className="th-pill">EXAM PATTERN</span>
              <h3>Where This Applies</h3>
              <p>
                Recruitment tests use different durations, languages and evaluation rules. This
                certificate records practice on TypingHub; it does not replace an employer’s skill test. Compare guidance on the{' '}
                <Link to="/exam-wise-test">exam wise test</Link> page.
              </p>
            </div>
          </div>
        </section>

        {/* 4. FAQ */}
        <AdSlot kind="display" />

        <section className="tct-section" aria-labelledby="tct-faq-heading">
          <SectionHead id="tct-faq-heading" icon={faQuestionCircle} title={"Certificate Test Questions"} sub={"What candidates ask while sitting the three stages."} badge={`${testFaqs.length} Questions`} />

          <FaqList items={testFaqs} />
        </section>
        <AdSlot kind="multiplex" />

        {/* 5. Hand-off */}
        <section className="tct-section tct-support-strip" aria-labelledby="tct-support-heading">
          <div className="tct-support-icon" aria-hidden="true">
            <FontAwesomeIcon icon={faAward} />
          </div>
          <div className="tct-support-copy">
            <span className="tct-support-eyebrow">Progress</span>
            <h2 id="tct-support-heading">Check your qualification progress</h2>
            <p>
              The tracker shows how many of the three sessions you have cleared and unlocks the
              certificate download once all three are done.
            </p>
          </div>
          <div className="tct-support-actions">
            <Link to="/certificate" className="th-btn th-btn--sm th-btn--primary">
              View Progress Tracker
            </Link>
            <Link to="/certificate-verification" className="th-btn th-btn--sm th-btn--secondary">
              Verify a Certificate
            </Link>
          </div>
        </section>
      </div>
    </>
  );
};

export default TypingCertificateTest;
