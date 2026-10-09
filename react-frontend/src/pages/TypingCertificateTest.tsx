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
import './TypingCertificateTest.css';

// The server times and scores every stage (see backend/utils/certificateAttempts.js);
// the certificate is issued only from the three stages it recorded.
const ATTEMPT_KEY = 'certAttemptId';
const postJson = async (url: string, body?: unknown) => {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, data };
};

interface TestResultStage {
  stage: number;
  netSpeed: number;
  accuracy: number;
  mistakes: number;
}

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
  const stageStartRef = useRef<Promise<boolean> | null>(null);

  const ensureAttempt = async (): Promise<string | null> => {
    if (attemptIdRef.current) return attemptIdRef.current;
    const { ok, data } = await postJson('/api/certificates/attempts');
    if (!ok || !data.attemptId) return null;
    attemptIdRef.current = data.attemptId;
    try { localStorage.setItem(ATTEMPT_KEY, data.attemptId); } catch { /* private mode */ }
    return data.attemptId;
  };

  // Called by the typing engine when the stage timer starts (or restarts).
  const handleStageStart = () => {
    stageStartRef.current = (async () => {
      try {
        if (stage === 1 && stageResults.length === 0) {
          // A fresh Stage 1 is a fresh sitting.
          attemptIdRef.current = null;
        }
        const id = await ensureAttempt();
        if (!id) return false;
        const { ok } = await postJson(`/api/certificates/attempts/${id}/stages/${stage}/start`);
        return ok;
      } catch {
        return false;
      }
    })();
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
  } | null>(null);

  // If candidate has completed 3 tests, auto-open candidate modal on mount unless user dismissed it in this session
  useEffect(() => {
    window.scrollTo(0, 0);
    const completed = parseInt(localStorage.getItem('testsCompleted') || '0', 10);
    const isDismissed = sessionStorage.getItem('certModalDismissed') === 'true';
    if (completed >= 3 && !isDismissed) {
      setShowCandidateModal(true);
      const savedId = localStorage.getItem('lastCertId');
      const savedVerCode = localStorage.getItem('lastCertVerCode');
      const savedUserName = localStorage.getItem('lastCertUserName');
      const savedFatherName = localStorage.getItem('lastCertFatherName');
      const savedSpeed = localStorage.getItem('lastCertSpeed');
      const savedAccuracy = localStorage.getItem('lastCertAccuracy');

      if (savedId && savedVerCode && savedUserName) {
        setGeneratedCertificate({
          id: savedId,
          verificationCode: savedVerCode,
          userName: savedUserName,
          fatherName: savedFatherName || '',
          typingSpeed: parseInt(savedSpeed || '0', 10),
          accuracy: parseInt(savedAccuracy || '0', 10),
          downloadUrl: `/api/certificates/download/${savedId}`
        });
      }
    }
  }, []);

  // Build config per stage — initialPassageIndex ensures each stage uses its own passage
  const config = {
    testName: `TypingHub Certificate Assessment — Stage ${stage} of 3`,
    timeLimit: 600, // 10 minutes
    passageCategory: 'Certificate Test',
    initialPassageIndex: stage - 1, // Stage 1 → passage 0, Stage 2 → passage 1, Stage 3 → passage 2
    qualificationCriteria: {
      minWpm: 20,
      minAccuracy: 75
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
      localStorage.setItem('testsCompleted', '3');
      sessionStorage.removeItem('certModalDismissed');
      setShowCandidateModal(true);
    }
  };

  // Close modal and reset generated certificate state
  const handleCloseModal = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    sessionStorage.setItem('certModalDismissed', 'true');
    setShowCandidateModal(false);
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
      let attemptId = attemptIdRef.current;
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
        // Persist so Certificate.tsx download button can use it
        localStorage.setItem('lastCertId', data.certificate.id);
        localStorage.setItem('lastCertVerCode', data.certificate.verificationCode);
        localStorage.setItem('lastCertUserName', data.certificate.userName);
        localStorage.setItem('lastCertFatherName', data.certificate.fatherName);
        localStorage.setItem('lastCertSpeed', String(data.certificate.typingSpeed));
        localStorage.setItem('lastCertAccuracy', String(data.certificate.accuracy));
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
        <title>{`Typing Certificate Test (Stage ${stage} of 3) | TypingHub`}</title>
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
        key={stage}
        config={config}
        hideDurationSelector={true}
        hidePassageSelector={true}
        hideReportModal={true}
        hideSubmitButton={true}
        certificateStageBanner={`TypingHub Certificate Assessment — Stage ${stage} of 3`}
        onStart={handleStageStart}
        onTestComplete={handleTestComplete}
      />
      {scoringStage && (
        <p className="cert-scoring-note" role="status">Checking your stage result…</p>
      )}

      {/* ── Candidate data modal ───────────────────────────────────────────
          Rendered outside the zoomed page wrapper on purpose: the certificate
          inside it is rasterised as-is into the PDF/PNG, so it must be measured
          at its true 1000px design width with no zoom layer above it. */}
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
                  <p>Enter candidate details to generate your official verified certificate.</p>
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
                    testDate={new Date()}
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
                        console.error('PDF error:', e);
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
                        console.error('PNG error:', e);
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
                A stage counts only when net speed reaches 20 WPM, accuracy reaches 75% and at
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
        <section className="tct-section" aria-labelledby="tct-faq-heading">
          <SectionHead id="tct-faq-heading" icon={faQuestionCircle} title={"Certificate Test Questions"} sub={"What candidates ask while sitting the three stages."} badge={`${testFaqs.length} Questions`} />

          <FaqList items={testFaqs} />
        </section>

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