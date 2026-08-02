import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import './CertificateVerification.css';
import { API_CONFIG } from '../config/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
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
  faKeyboard
} from '@fortawesome/free-solid-svg-icons';

interface CertificateData {
  userName: string;
  fatherName?: string;
  typingSpeed: number;
  accuracy: number;
  testDate: string;
  certificateId: string;
}

const CertificateVerification: React.FC = () => {
  const location = useLocation();
  const [verificationCode, setVerificationCode] = useState('');
  const [candidateName, setCandidateName] = useState('');
  const [certificate, setCertificate] = useState<CertificateData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);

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
            <div className="certificate-result-card" style={{ maxWidth: '780px', margin: '20px auto 0' }}>
              <div className="result-header" style={{ marginBottom: '20px' }}>
                <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#16a34a', fontSize: 36, marginBottom: 8 }} />
                <h2>Certificate Successfully Authenticated</h2>
                <p>Official record matched in TypingHub certification registry.</p>
              </div>
              
              {/* Premium Certificate Mockup */}
              <div className="certificate-preview" style={{ marginBottom: '24px' }}>
                <div className="cert-corners"></div>
                
                {/* Header */}
                <div className="pc-header">
                  <img 
                    src="/images/Main_LOGO.webp" 
                    alt="TypingHub Logo" 
                    className="pc-logo-img"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = target.src.replace('.webp', '.png');
                    }}
                  />
                  <div className="pc-brand-title">TYPING HUB ASSESSMENT PLATFORM</div>
                </div>

                {/* Title */}
                <h2 className="pc-title">Certificate of Proficiency</h2>
                <div className="pc-subtitle">In Professional Keyboard Operation & Speed Assessment</div>

                <div className="pc-presented-text">This is proudly certified and presented to</div>

                {/* Candidate Name */}
                <h1 className="pc-candidate-name">{certificate.userName}</h1>
                <div className="pc-name-line"></div>

                {/* Father's Name */}
                <div className="pc-father-name">S/o Shri {certificate.fatherName || 'N/A'}</div>

                <p className="pc-description">
                  for successfully passing the online typing evaluation test and demonstrating professional proficiency in keyboard operations.
                </p>

                {/* Performance stats box */}
                <div className="pc-stats-box">
                  <div className="pc-stat-item">
                    <span className="pc-stat-icon">⏱️</span>
                    <span className="pc-stat-label">Average Speed:</span>
                    <span className="pc-stat-value">{certificate.typingSpeed} WPM</span>
                  </div>
                  <div className="pc-stat-divider"></div>
                  <div className="pc-stat-item">
                    <span className="pc-stat-icon">✅</span>
                    <span className="pc-stat-label">Accuracy:</span>
                    <span className="pc-stat-value">{certificate.accuracy}%</span>
                  </div>
                </div>

                {/* Footer details */}
                <div className="pc-footer">
                  <div className="pc-credentials">
                    <div className="pc-cred-row"><strong>Certificate ID:</strong> <span>{certificate.certificateId}</span></div>
                    <div className="pc-cred-row"><strong>Verification Code:</strong> <span className="highlight">{verificationCode}</span></div>
                    <div className="pc-cred-row"><strong>Date of Issue:</strong> <span>{new Date(certificate.testDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</span></div>
                    <div className="pc-cred-row"><strong>Verify Online:</strong> <span className="link-text">typinghub.in/certificate-verification</span></div>
                  </div>
                  
                  <div className="pc-seal-wrapper">
                    <div className="pc-wax-seal">
                      <div className="pc-seal-inner">
                        <div className="pc-seal-star">★</div>
                        <div className="pc-seal-text">TYPING HUB</div>
                        <div className="pc-seal-year">2026</div>
                      </div>
                    </div>
                  </div>

                  <div className="pc-signature">
                    <div className="pc-signature-hand">Ajay Mehra</div>
                    <div className="pc-signature-line"></div>
                    <div className="pc-signature-name">Ajay Mehra</div>
                    <div className="pc-signature-title">Authorized Signatory</div>
                    <div className="pc-signature-team">Typing Hub Team</div>
                  </div>
                </div>
              </div>

              {/* Action for downloading verified PDF */}
              <div style={{ textAlign: 'center' }}>
                <a
                  href={`${API_CONFIG.BASE_URL}/certificates/download/${certificate.certificateId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="verify-btn"
                  style={{
                    display: 'inline-flex',
                    textDecoration: 'none',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    fontWeight: 700,
                    fontSize: '14px',
                    padding: '12px 24px',
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
                    color: '#ffffff',
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(22, 163, 74, 0.25)',
                    cursor: 'pointer'
                  }}
                >
                  <FontAwesomeIcon icon={faCertificate} /> Download Official PDF Copy
                </a>
              </div>
            </div>
          )}
        </div>

        {/* 3 Core Verification Pillars */}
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