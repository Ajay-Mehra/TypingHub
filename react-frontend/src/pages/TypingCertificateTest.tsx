import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { OfficialCertificate } from '../components/Certificate/OfficialCertificate';
import { downloadRenderedCertificate } from '../utils/certificateDownloader';
import { 
  faAward, 
  faCheckCircle, 
  faClock, 
  faShieldAlt, 
  faCalculator, 
  faBuildingColumns,
  faDownload,
  faUser,
  faIdCard,
  faMobileAlt,
  faFilePdf,
  faTimes,
  faImage
} from '@fortawesome/free-solid-svg-icons';
import TypingEngine from '../components/common/TypingEngine';
import { API_CONFIG } from '../config/api';

interface TestResultStage {
  stage: number;
  netSpeed: number;
  accuracy: number;
  mistakes: number;
}

const TypingCertificateTest = () => {
  const testCertRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState<boolean>(false);
  const [stage, setStage] = useState<number>(1);
  const [stageResults, setStageResults] = useState<TestResultStage[]>([]);
  const [stageNotification, setStageNotification] = useState<string | null>(null);
  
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
    testName: `Official Typing Certificate Examination — Stage ${stage} of 3`,
    timeLimit: 600, // 10 minutes
    passageCategory: 'Certificate Test',
    initialPassageIndex: stage - 1, // Stage 1 → passage 0, Stage 2 → passage 1, Stage 3 → passage 2
    qualificationCriteria: {
      minWpm: 20,
      minAccuracy: 75
    }
  };

  const handleTestComplete = (results: Record<string, unknown>) => {
    const netSpeed = Math.round((results.netSpeed as number) || 0);
    const accuracy = Math.round((results.accuracy as number) || 0);
    const mistakes = (results.mistakes as number) || 0;
    const totalWords = (results.totalWords as number) || 0;

    const MIN_WORDS = 150;
    const MIN_WPM = 20;
    const MIN_ACCURACY = 75;

    if (totalWords < MIN_WORDS || netSpeed < MIN_WPM || accuracy < MIN_ACCURACY) {
      let failReason = '';
      if (totalWords < MIN_WORDS) {
        failReason = `Typed ${totalWords} words (Minimum ${MIN_WORDS} words required for official certification).`;
      } else if (netSpeed < MIN_WPM) {
        failReason = `Net speed ${netSpeed} WPM is below minimum ${MIN_WPM} WPM benchmark.`;
      } else {
        failReason = `Accuracy ${accuracy}% is below minimum ${MIN_ACCURACY}% threshold.`;
      }
      setStageNotification(`❌ Stage ${stage} Disqualified: ${failReason} Please retake Stage ${stage}.`);
      return;
    }

    const newResult: TestResultStage = { stage, netSpeed, accuracy, mistakes };
    const updatedResults = [...stageResults, newResult];
    setStageResults(updatedResults);

    if (stage === 1) {
      setStageNotification(`Stage 1 Passed! (Speed: ${netSpeed} WPM, Accuracy: ${accuracy}%). Starting Stage 2…`);
      setTimeout(() => {
        setStage(2);
        setStageNotification(null);
      }, 2500);
    } else if (stage === 2) {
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
      const avgWpm = stageResults.length > 0
        ? Math.round(stageResults.reduce((sum, r) => sum + r.netSpeed, 0) / stageResults.length)
        : 30;
      const avgAccuracy = stageResults.length > 0
        ? Math.round(stageResults.reduce((sum, r) => sum + r.accuracy, 0) / stageResults.length)
        : 90;

      const payload = {
        userName: fullName.trim(),
        fatherName: fatherName.trim(),
        mobileNumber: isMobile(contact) ? contact : '',
        email: isEmail(contact) ? contact : '',
        typingSpeed: avgWpm,
        accuracy: avgAccuracy,
        testResults: stageResults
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
        <meta name="description" content="Take the official 3-Stage TypingHub certificate test. 10-minute timed exam sessions with verified speed and accuracy evaluation." />
      </Helmet>

      {/* Stage Transition Banner */}
      {stageNotification && (
        <div style={{ background: stageNotification.includes('Disqualified') || stageNotification.includes('Failed') ? '#fef2f2' : '#f0fdf4', borderBottom: stageNotification.includes('Disqualified') || stageNotification.includes('Failed') ? '2px solid #ef4444' : '2px solid #22c55e', color: stageNotification.includes('Disqualified') || stageNotification.includes('Failed') ? '#b91c1c' : '#15803d', padding: '14px 20px', textAlign: 'center', fontWeight: 700, fontSize: '15px' }}>
          <FontAwesomeIcon icon={faCheckCircle} style={{ marginRight: '8px' }} />
          {stageNotification}
        </div>
      )}

      {/* Typing Engine — key={stage} remounts so each stage is a fresh session */}
      <TypingEngine 
        key={stage} 
        config={config} 
        hideDurationSelector={true} 
        hidePassageSelector={true}
        hideReportModal={true}
        hideSubmitButton={true}
        certificateStageBanner={`Official Typing Certificate Examination — Stage ${stage} of 3`}
        onTestComplete={handleTestComplete}
      />

      <div style={{ minHeight: 'auto', background: 'linear-gradient(180deg, #f1f5f9 0%, #eef2f7 38%, #f8fafc 100%)', padding: '0 0 50px 0', fontFamily: "'Roboto Serif', serif", zoom: '0.9' }}>

      {/* ── Candidate Data Modal ──────────────────────────────────────── */}
      {showCandidateModal && (
        <div 
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseModal(e);
          }}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(15, 23, 42, 0.75)',
            zIndex: 9999,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backdropFilter: 'blur(8px)',
            padding: '16px',
            boxSizing: 'border-box'
          }}
        >
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            padding: '26px 26px 24px 26px',
            maxWidth: '540px',
            width: '100%',
            boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.35), 0 0 0 1px rgba(255, 255, 255, 0.1)',
            textAlign: 'left',
            maxHeight: '90vh',
            overflowY: 'auto',
            position: 'relative',
            borderTop: generatedCertificate ? '5px solid #16a34a' : '5px solid #2563eb',
            zoom: '0.9'
          }}>
            {/* Single Top-Right Close Button (X) */}
            <button
              type="button"
              onClick={handleCloseModal}
              aria-label="Close modal"
              title="Close"
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: '#f1f5f9',
                border: '1px solid #cbd5e1',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#475569',
                fontSize: '14px',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = '#e2e8f0';
                (e.currentTarget as HTMLButtonElement).style.color = '#0f172a';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = '#f1f5f9';
                (e.currentTarget as HTMLButtonElement).style.color = '#475569';
              }}
            >
              <FontAwesomeIcon icon={faTimes} style={{ pointerEvents: 'none' }} />
            </button>

            {!generatedCertificate ? (
              <div>
                {/* Header */}
                <div style={{ textAlign: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '14px', marginBottom: '18px', paddingTop: '4px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#dcfce7', color: '#16a34a', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', marginBottom: '10px' }}>
                    <FontAwesomeIcon icon={faCheckCircle} />
                  </div>
                  <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a', margin: '0 0 4px 0', fontFamily: "'Roboto Serif', serif" }}>
                    Congratulations! All 3 Tests Completed
                  </h2>
                  <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>
                    Enter candidate details to generate your official verified certificate.
                  </p>
                </div>

                {formError && (
                  <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '12px 16px', borderRadius: '10px', fontSize: '13.5px', marginBottom: '18px', fontWeight: 600 }}>
                    {formError}
                  </div>
                )}

                <form onSubmit={handleFormSubmit}>
                  {/* Full Name */}
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#1e293b', marginBottom: '5px', fontFamily: "'Roboto Serif', serif" }}>
                      <FontAwesomeIcon icon={faUser} style={{ color: '#2563eb', marginRight: '8px' }} />
                      Full Name of Candidate *
                    </label>
                    <input 
                      type="text" 
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      required
                      style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box', fontFamily: "'Roboto Serif', serif", outline: 'none', transition: 'border-color 0.2s' }}
                      onFocus={(e) => (e.target.style.borderColor = '#2563eb')}
                      onBlur={(e) => (e.target.style.borderColor = '#cbd5e1')}
                    />
                  </div>

                  {/* Relation & Guardian / Father Name */}
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#1e293b', marginBottom: '5px', fontFamily: "'Roboto Serif', serif" }}>
                      <FontAwesomeIcon icon={faIdCard} style={{ color: '#16a34a', marginRight: '8px' }} />
                      Relation & Guardian / Parent Name *
                    </label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <select
                        value={relationType}
                        onChange={(e) => setRelationType(e.target.value as any)}
                        style={{
                          padding: '10px 10px',
                          border: '1.5px solid #cbd5e1',
                          borderRadius: '8px',
                          background: '#f8fafc',
                          fontSize: '13.5px',
                          fontWeight: 700,
                          color: '#0f172a',
                          fontFamily: "'Roboto Serif', serif",
                          outline: 'none',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="S/o">S/o (Son of)</option>
                        <option value="D/o">D/o (Daughter of)</option>
                        <option value="W/o">W/o (Wife of)</option>
                        <option value="C/o">C/o (Care of / Guardian)</option>
                      </select>
                      <input 
                        type="text" 
                        value={fatherName}
                        onChange={(e) => setFatherName(e.target.value)}
                        placeholder="e.g. Suresh Sharma"
                        required
                        style={{ flex: 1, padding: '10px 14px', border: '1.5px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box', fontFamily: "'Roboto Serif', serif", outline: 'none', transition: 'border-color 0.2s' }}
                        onFocus={(e) => (e.target.style.borderColor = '#16a34a')}
                        onBlur={(e) => (e.target.style.borderColor = '#cbd5e1')}
                      />
                    </div>
                  </div>

                  {/* Combined Mobile / Email field */}
                  <div style={{ marginBottom: '18px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#1e293b', marginBottom: '5px', fontFamily: "'Roboto Serif', serif" }}>
                      <FontAwesomeIcon icon={faMobileAlt} style={{ color: '#ea580c', marginRight: '8px' }} />
                      Mobile Number or Email Address *
                    </label>
                    <input 
                      type="text"
                      value={contactInfo}
                      onChange={(e) => setContactInfo(e.target.value)}
                      placeholder="9876543210  or  rahul@example.com"
                      style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box', fontFamily: "'Roboto Serif', serif", outline: 'none', transition: 'border-color 0.2s' }}
                      onFocus={(e) => (e.target.style.borderColor = '#ea580c')}
                      onBlur={(e) => (e.target.style.borderColor = '#cbd5e1')}
                    />
                    <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#64748b' }}>
                      Enter a 10-digit mobile number <em>or</em> a valid email address.
                    </p>
                  </div>

                  <button 
                    type="submit" 
                    disabled={submitting}
                    style={{
                      width: '100%',
                      background: submitting ? '#86efac' : 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
                      color: '#ffffff',
                      padding: '12px 20px',
                      borderRadius: '10px',
                      fontWeight: 700,
                      fontSize: '15px',
                      border: 'none',
                      cursor: submitting ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      fontFamily: "'Roboto Serif', serif",
                      boxShadow: '0 4px 12px rgba(22, 163, 74, 0.3)',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <FontAwesomeIcon icon={faFilePdf} />
                    {submitting ? 'Generating PDF Certificate…' : 'Generate Verified Certificate'}
                  </button>
                </form>
              </div>
            ) : (
              <div style={{ textAlign: 'center', paddingTop: '4px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#dcfce7', color: '#16a34a', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', margin: '0 auto 8px auto' }}>
                  <FontAwesomeIcon icon={faCheckCircle} />
                </div>

                <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a', margin: '0 0 12px 0', fontFamily: "'Roboto Serif', serif" }}>
                  Official Certificate Issued!
                </h2>

                {/* Single Source of Truth — Master Official Certificate Preview */}
                <div style={{ width: '100%', overflowX: 'auto', marginBottom: '18px', paddingBottom: '4px' }}>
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

                {/* Actions: Download PDF & PNG & Verify Online */}
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button
                    type="button"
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
                    style={{
                      background: downloading ? '#86efac' : 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
                      color: '#ffffff',
                      padding: '11px 18px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      fontSize: '13px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      fontFamily: "'Roboto Serif', serif",
                      border: 'none',
                      cursor: downloading ? 'wait' : 'pointer',
                      boxShadow: '0 3px 10px rgba(22, 163, 74, 0.25)'
                    }}
                  >
                    <FontAwesomeIcon icon={faFilePdf} />
                    {downloading ? 'Preparing PDF...' : 'Download PDF Certificate'}
                  </button>

                  <button
                    type="button"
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
                    style={{
                      background: '#ffffff',
                      color: '#0f172a',
                      border: '1.5px solid #cbd5e1',
                      padding: '11px 16px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      fontSize: '13px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      fontFamily: "'Roboto Serif', serif",
                      cursor: downloading ? 'wait' : 'pointer',
                      boxShadow: '0 2px 6px rgba(15, 23, 42, 0.05)'
                    }}
                  >
                    <FontAwesomeIcon icon={faImage} style={{ color: '#2563eb' }} />
                    Download PNG
                  </button>

                  <a 
                    href={`/certificate-verification?code=${generatedCertificate?.verificationCode}&name=${encodeURIComponent(generatedCertificate?.userName || '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)',
                      color: '#ffffff',
                      padding: '11px 18px',
                      borderRadius: '8px',
                      textDecoration: 'none',
                      fontWeight: 700,
                      fontSize: '13px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      fontFamily: "'Roboto Serif', serif",
                      boxShadow: '0 3px 10px rgba(30, 58, 138, 0.25)'
                    }}
                  >
                    <FontAwesomeIcon icon={faShieldAlt} />
                    Verify Online
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Guidelines & Information Section ─────────────────────────── */}
      <div style={{ maxWidth: '1400px', width: '96%', margin: '30px auto 40px auto', padding: '0 10px', boxSizing: 'border-box' }}>
        <div style={{
          background: 'rgba(255, 255, 255, 0.98)',
          border: '1px solid rgba(203, 213, 225, 0.95)',
          borderRadius: '10px',
          padding: '28px',
          boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)',
          boxSizing: 'border-box',
          width: '100%',
          textAlign: 'left'
        }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a', marginBottom: '16px', borderBottom: '2px solid #2563eb', paddingBottom: '8px', marginTop: 0, textAlign: 'left', display: 'inline-block' }}>
            <FontAwesomeIcon icon={faAward} style={{ color: '#1976d2', marginRight: '8px' }} />
            Typing Certification Rules &amp; Assessment Protocol
          </h2>
          
          <p style={{ fontSize: '14px', lineHeight: '1.6', color: '#475569', marginBottom: '20px' }}>
            Welcome to the TypingHub Certification Assessment Portal. This official 10-minute timed typing test evaluates your touch typing speed (WPM) and error tolerance parameters based on government and international typing examination standards. Completing 3 qualified test attempts unlocks your verifiable PDF certificate.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', margin: '24px 0' }}>
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '18px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', margin: '0 0 8px 0', display: 'flex', alignItems: 'center' }}>
                <FontAwesomeIcon icon={faClock} style={{ color: '#16a34a', marginRight: '8px' }} />
                Test Duration
              </h3>
              <p style={{ fontSize: '13px', color: '#475569', margin: 0, lineHeight: '1.5' }}>
                Runs for a full <strong>10 minutes (600 seconds)</strong> without early manual submission to evaluate sustained typing endurance.
              </p>
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '18px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', margin: '0 0 8px 0', display: 'flex', alignItems: 'center' }}>
                <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#2563eb', marginRight: '8px' }} />
                Passing Criteria
              </h3>
              <p style={{ fontSize: '13px', color: '#475569', margin: 0, lineHeight: '1.5' }}>
                Requires minimum Net Speed of <strong>20 WPM</strong>, <strong>75% Accuracy</strong>, and at least <strong>150 typed words</strong> per session.
              </p>
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '18px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', margin: '0 0 8px 0', display: 'flex', alignItems: 'center' }}>
                <FontAwesomeIcon icon={faShieldAlt} style={{ color: '#d97706', marginRight: '8px' }} />
                Anti-Cheat &amp; Verification
              </h3>
              <p style={{ fontSize: '13px', color: '#475569', margin: 0, lineHeight: '1.5' }}>
                Includes sample size validation and copy prevention. Every certificate features a unique QR code for online verification.
              </p>
            </div>
          </div>

          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: '24px 0 12px 0', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px' }}>
            <FontAwesomeIcon icon={faCalculator} style={{ color: '#2563eb', marginRight: '8px' }} />
            WPM Calculation Formula
          </h3>
          <p style={{ fontSize: '13.5px', lineHeight: '1.6', color: '#475569', marginBottom: '12px' }}>
            Net speed is calculated following standardized government formulas:
          </p>
          <div style={{ background: '#f1f5f9', borderLeft: '4px solid #2563eb', padding: '12px 16px', borderRadius: '4px', fontSize: '13.5px', fontFamily: 'monospace', color: '#0f172a', marginBottom: '20px' }}>
            Gross WPM = (Total Keystrokes / 5) / 10 Minutes<br />
            Net WPM = Gross WPM - (Total Uncorrected Mistakes / 10)
          </div>

          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: '24px 0 12px 0', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px' }}>
            <FontAwesomeIcon icon={faBuildingColumns} style={{ color: '#16a34a', marginRight: '8px' }} />
            Government Exam Compatibility
          </h3>
          <p style={{ fontSize: '13.5px', lineHeight: '1.6', color: '#475569', margin: '0 0 16px 0' }}>
            Our 10-minute certification test pattern prepares candidates for competitive exams including SSC CGL DEST (27 WPM), SSC CHSL (35 WPM), RRB NTPC (30 WPM), Allahabad High Court (30 WPM), and State Police Clerk examinations.
          </p>

          <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '16px', marginTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <strong style={{ color: '#1e3a8a', fontSize: '14px' }}>Want to check your qualification progress?</strong>
              <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>View your 3-test progress tracker and download your certificate once qualified.</p>
            </div>
            <Link to="/certificate" style={{ background: '#1e3a8a', color: '#ffffff', padding: '9px 18px', borderRadius: '6px', textDecoration: 'none', fontWeight: 600, fontSize: '13.5px', whiteSpace: 'nowrap', fontFamily: "'Roboto Serif', serif" }}>
              View Progress Tracker →
            </Link>
          </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default TypingCertificateTest;