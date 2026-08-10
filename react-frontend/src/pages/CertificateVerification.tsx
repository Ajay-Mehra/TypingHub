import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import './CertificateVerification.css';
import { API_CONFIG } from '../config/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { OfficialCertificate } from '../components/Certificate/OfficialCertificate';
import { downloadRenderedCertificate } from '../utils/certificateDownloader';
import { 
  faCertificate, 
  faCheckCircle, 
  faSearch, 
  faUser, 
  faIdCard, 
  faCalendarAlt, 
  faTimesCircle,
  faShieldAlt,
  faQrcode,
  faBuildingColumns,
  faKeyboard,
  faDownload,
  faFilePdf,
  faImage,
  faAward
} from '@fortawesome/free-solid-svg-icons';

interface CertificateData {
  userName: string;
  fatherName?: string;
  relationType?: 'S/o' | 'D/o' | 'W/o' | 'C/o';
  typingSpeed: number;
  accuracy: number;
  testDate: string;
  certificateId: string;
  verificationCode?: string;
  certificateType?: 'course_completion' | 'typing_test';
  courseName?: string;
  totalModules?: number;
}

const CertificateVerification: React.FC = () => {
  const location = useLocation();
  const certRef = useRef<HTMLDivElement>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [candidateName, setCandidateName] = useState('');
  const [certificate, setCertificate] = useState<CertificateData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState('');

  // Auto-verify if code is passed as URL query param (e.g., from the modal's "Verify" button)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const codeFromUrl = params.get('code');
    const nameFromUrl = params.get('name');
    if (codeFromUrl && codeFromUrl.trim()) {
      setVerificationCode(codeFromUrl.trim());
      if (nameFromUrl && nameFromUrl.trim()) {
        setCandidateName(nameFromUrl.trim());
        // Auto-submit
        (async () => {
          setLoading(true);
          setError(null);
          try {
            const response = await fetch(`/api/certificates/verify/${codeFromUrl.trim()}?name=${encodeURIComponent(nameFromUrl.trim())}`);
            const data = await response.json();
            if (data.success) {
              setCertificate(data.certificate);
              setVerified(true);
            } else {
              setError(data.message || 'Invalid verification details');
            }
          } catch {
            setError('Failed to verify certificate');
          } finally {
            setLoading(false);
          }
        })();
      }
    }
  }, [location.search]);

  const handleVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!verificationCode.trim()) {
      setError('Please enter a verification code');
      return;
    }

    if (!candidateName.trim()) {
      setError('Please enter the Candidate Name');
      return;
    }

    setLoading(true);
    setError(null);
    setVerified(false);

    try {
      const response = await fetch(`/api/certificates/verify/${verificationCode.trim()}?name=${encodeURIComponent(candidateName.trim())}`);
      const data = await response.json();

      if (data.success) {
        setCertificate(data.certificate);
        setVerified(true);
      } else {
        setError(data.message || 'Invalid verification code or candidate name');
        setCertificate(null);
      }
    } catch (err) {
      console.error('Error verifying certificate:', err);
      setError('Failed to verify certificate');
      setCertificate(null);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setVerificationCode('');
    setCandidateName('');
    setCertificate(null);
    setError(null);
    setVerified(false);
  };

  return (
    <div className="certificate-verification-page">
      <Helmet>
        <title>Verify Typing Certificate — Public Lookup | TypingHub</title>
        <meta name="description" content="Verify the authenticity of any TypingHub typing certificate instantly using its unique verification code. Trusted by employers and government departments." />
        <link rel="canonical" href="https://typinghub.in/certificate-verification" />
        <meta property="og:title" content="Verify Typing Certificate — Public Lookup | TypingHub" />
        <meta property="og:description" content="Verify the authenticity of any TypingHub typing certificate instantly using its unique verification code." />
        <meta property="og:url" content="https://typinghub.in/certificate-verification" />
        <meta name="twitter:card" content="summary" />
      </Helmet>

      {/* Hero Header */}
      <div className="verification-hero-header">
        <div className="verification-hero-inner">
          <div className="gov-badge"><FontAwesomeIcon icon={faShieldAlt} /> Public Verification Portal</div>
          <h1>Official Typing Certificate Verification</h1>
          <p>
            Authenticate digital typing skill certificates issued by TypingHub. Enter the candidate&apos;s 
            unique Verification Code (e.g., VC-ABC123DEF) or scan the certificate QR code to verify real-time test results.
          </p>
        </div>
      </div>

      <div className="verification-main-container">
        {/* Verification Form Card */}
        <div className="verification-form-card">
          <form onSubmit={handleVerification} className="verification-form">
            <div className="verification-search-bar">
              <div className="search-field-group">
                <label htmlFor="verificationCode">Verification Code:</label>
                <input
                  type="text"
                  id="verificationCode"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  placeholder="e.g., VC-ABC123DEF"
                  className="verification-input"
                  disabled={loading}
                  autoFocus
                />
              </div>
              <div className="search-field-group">
                <label htmlFor="candidateName">Candidate Name:</label>
                <input
                  type="text"
                  id="candidateName"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  placeholder="e.g., Vijay"
                  className="verification-input"
                  disabled={loading}
                />
              </div>
              <div className="search-actions">
                <button
                  type="submit"
                  className="verify-btn"
                  disabled={loading || !verificationCode.trim() || !candidateName.trim()}
                >
                  <FontAwesomeIcon icon={faSearch} style={{ marginRight: 6 }} />
                  {loading ? 'Verifying...' : 'Verify Certificate'}
                </button>
                {verified && (
                  <button
                    type="button"
                    className="reset-btn"
                    onClick={resetForm}
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
            {error && (
              <div className="error-message" style={{ marginTop: '16px' }}>
                <FontAwesomeIcon icon={faTimesCircle} style={{ color: '#d6001c', marginRight: 6 }} />
                {error}
              </div>
            )}
          </form>

          {verified && certificate && (
            <div className="certificate-result-card" style={{ maxWidth: '900px', margin: '24px auto 0' }}>
              <div className="result-header" style={{ marginBottom: '20px' }}>
                <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#16a34a', fontSize: 36, marginBottom: 8 }} />
                <h2>Certificate Successfully Authenticated</h2>
                <p>Official record matched in TypingHub certification registry.</p>
              </div>
              
              {/* Single Source of Truth — Official Certificate Component */}
              <div style={{ width: '100%', overflowX: 'auto', marginBottom: '24px', paddingBottom: '6px' }}>
                <OfficialCertificate
                  ref={certRef}
                  userName={certificate.userName}
                  fatherName={certificate.fatherName}
                  relationType={certificate.relationType}
                  typingSpeed={certificate.typingSpeed}
                  accuracy={certificate.accuracy}
                  testDate={certificate.testDate}
                  certificateId={certificate.certificateId}
                  verificationCode={verificationCode || certificate.verificationCode || ''}
                  certificateType={
                    (certificate.certificateType === 'course_completion' ||
                     (certificate.verificationCode && certificate.verificationCode.startsWith('CC-')) ||
                     (verificationCode && verificationCode.startsWith('CC-')) ||
                     (certificate.certificateId && certificate.certificateId.startsWith('COURSE-CERT-')))
                      ? 'course_completion'
                      : 'typing_test'
                  }
                  courseName={certificate.courseName || (certificate.certificateType === 'course_completion' ? 'Complete Touch Typing Course' : undefined)}
                  totalModules={certificate.totalModules || (certificate.certificateType === 'course_completion' ? 30 : undefined)}
                />
              </div>

              {/* Action Buttons for downloading verified PDF / PNG */}
              <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  disabled={downloading}
                  onClick={async () => {
                    if (!certRef.current) return;
                    setDownloading(true);
                    try {
                      await downloadRenderedCertificate({
                        element: certRef.current,
                        filename: `TypingHub-Certificate-${certificate.certificateId}`,
                        format: 'pdf',
                        onProgress: (msg) => setDownloadStatus(msg)
                      });
                    } catch (e) {
                      console.error('PDF download error:', e);
                      alert('Failed to generate PDF. Please try downloading PNG image.');
                    } finally {
                      setDownloading(false);
                      setDownloadStatus('');
                    }
                  }}
                  className="verify-btn"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    fontWeight: 700,
                    fontSize: '14px',
                    padding: '12px 26px',
                    borderRadius: '8px',
                    background: downloading ? '#86efac' : 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
                    color: '#ffffff',
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(22, 163, 74, 0.25)',
                    cursor: downloading ? 'wait' : 'pointer'
                  }}
                >
                  <FontAwesomeIcon icon={faFilePdf} />
                  {downloading ? (downloadStatus || 'Generating A4 PDF...') : 'Download Official PDF Copy'}
                </button>

                <button
                  type="button"
                  disabled={downloading}
                  onClick={async () => {
                    if (!certRef.current) return;
                    setDownloading(true);
                    try {
                      await downloadRenderedCertificate({
                        element: certRef.current,
                        filename: `TypingHub-Certificate-${certificate.certificateId}`,
                        format: 'png',
                        onProgress: (msg) => setDownloadStatus(msg)
                      });
                    } catch (e) {
                      console.error('PNG download error:', e);
                    } finally {
                      setDownloading(false);
                      setDownloadStatus('');
                    }
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    fontWeight: 700,
                    fontSize: '14px',
                    padding: '12px 22px',
                    borderRadius: '8px',
                    background: '#ffffff',
                    color: '#0f172a',
                    border: '1.5px solid #cbd5e1',
                    boxShadow: '0 2px 6px rgba(15, 23, 42, 0.05)',
                    cursor: downloading ? 'wait' : 'pointer',
                    fontFamily: "'Roboto Serif', serif"
                  }}
                >
                  <FontAwesomeIcon icon={faImage} style={{ color: '#2563eb' }} />
                  Download Image (PNG)
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 3 Core Verification Pillars */}
        <div className="features-grid-section">
          <div className="features-grid">
            <div className="feature-card">
              <FontAwesomeIcon icon={faCertificate} className="feature-icon blue" />
              <h3>Official Digitally Signed Record</h3>
              <p>Every certificate is cryptographically recorded with exact candidate test metrics.</p>
            </div>
            <div className="feature-card">
              <FontAwesomeIcon icon={faCheckCircle} className="feature-icon green" />
              <h3>Instant 24x7 Verification</h3>
              <p>Employers can verify candidate credentials instantly without manual inquiries.</p>
            </div>
            <div className="feature-card">
              <FontAwesomeIcon icon={faShieldAlt} className="feature-icon orange" />
              <h3>Tamper-Proof Anti-Fraud Code</h3>
              <p>Protected against forgery with unique verification codes and QR scanner links.</p>
            </div>
          </div>
        </div>

        {/* Employer & Agency Guidelines */}
        <div className="verification-info-section">
          <h3>Verification Instructions for Employers &amp; Recruitment Agencies</h3>
          <div className="info-steps">
            <div className="step">
              <span className="step-number">1</span>
              <div className="step-content">
                <h4>Locate Verification Code</h4>
                <p>Find the unique 10-character Verification Code printed on the bottom left of the candidate&apos;s PDF certificate.</p>
              </div>
            </div>
            <div className="step">
              <span className="step-number">2</span>
              <div className="step-content">
                <h4>Perform Direct Lookup</h4>
                <p>Type the code into the input field above or scan the embedded QR code using any smartphone camera.</p>
              </div>
            </div>
            <div className="step">
              <span className="step-number">3</span>
              <div className="step-content">
                <h4>Match Official Candidate Data</h4>
                <p>Cross-check the displayed Net WPM speed, accuracy percentage, and test date against the candidate&apos;s document.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateVerification;