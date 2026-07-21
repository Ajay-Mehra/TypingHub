import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import './CertificateVerification.css';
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
  faBuildingColumns
} from '@fortawesome/free-solid-svg-icons';

interface CertificateData {
  userName: string;
  typingSpeed: number;
  accuracy: number;
  testDate: string;
  certificateId: string;
}

const CertificateVerification: React.FC = () => {
  const location = useLocation();
  const [verificationCode, setVerificationCode] = useState('');
  const [certificate, setCertificate] = useState<CertificateData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);

  // Auto-verify if code is passed as URL query param (e.g., from the modal's "Verify" button)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const codeFromUrl = params.get('code');
    if (codeFromUrl && codeFromUrl.trim()) {
      setVerificationCode(codeFromUrl.trim());
      // Auto-submit
      (async () => {
        setLoading(true);
        setError(null);
        try {
          const response = await fetch(`/api/certificates/verify/${codeFromUrl.trim()}`);
          const data = await response.json();
          if (data.success) {
            setCertificate(data.certificate);
            setVerified(true);
          } else {
            setError(data.message || 'Invalid verification code');
          }
        } catch {
          setError('Failed to verify certificate');
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [location.search]);

  const handleVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!verificationCode.trim()) {
      setError('Please enter a verification code');
      return;
    }

    setLoading(true);
    setError(null);
    setVerified(false);

    try {
      const response = await fetch(`/api/certificates/verify/${verificationCode.trim()}`);
      const data = await response.json();

      if (data.success) {
        setCertificate(data.certificate);
        setVerified(true);
      } else {
        setError(data.message || 'Invalid verification code');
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
            <div className="input-group">
              <label htmlFor="verificationCode">Enter Certificate Verification Code</label>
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
            {error && (
              <div className="error-message">
                <FontAwesomeIcon icon={faTimesCircle} style={{ color: '#d6001c', marginRight: 6 }} />
                {error}
              </div>
            )}
            <div className="form-actions">
              <button
                type="submit"
                className="verify-btn"
                disabled={loading || !verificationCode.trim()}
              >
                <FontAwesomeIcon icon={faSearch} style={{ marginRight: 6 }} />
                {loading ? 'Verifying Credentials...' : 'Verify Certificate'}
              </button>
              {verified && (
                <button
                  type="button"
                  className="reset-btn"
                  onClick={resetForm}
                >
                  Verify Another Certificate
                </button>
              )}
            </div>
          </form>

          {verified && certificate && (
            <div className="certificate-result-card">
              <div className="result-header">
                <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#16a34a', fontSize: 36, marginBottom: 8 }} />
                <h2>Certificate Successfully Authenticated</h2>
                <p>Official record matched in TypingHub certification registry.</p>
              </div>
              <div className="certificate-details-grid">
                <div className="certificate-detail">
                  <FontAwesomeIcon icon={faUser} style={{ color: '#1976d2', marginRight: 6 }} />
                  <span><strong>Candidate Name:</strong> {certificate.userName}</span>
                </div>
                <div className="certificate-detail">
                  <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#16a34a', marginRight: 6 }} />
                  <span><strong>Net Typing Speed:</strong> {certificate.typingSpeed} WPM</span>
                </div>
                <div className="certificate-detail">
                  <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#16a34a', marginRight: 6 }} />
                  <span><strong>Accuracy Level:</strong> {certificate.accuracy}%</span>
                </div>
                <div className="certificate-detail">
                  <FontAwesomeIcon icon={faIdCard} style={{ color: '#8e24aa', marginRight: 6 }} />
                  <span><strong>Certificate ID:</strong> {certificate.certificateId}</span>
                </div>
                <div className="certificate-detail">
                  <FontAwesomeIcon icon={faCalendarAlt} style={{ color: '#d97706', marginRight: 6 }} />
                  <span><strong>Issue Date:</strong> {new Date(certificate.testDate).toLocaleDateString()}</span>
                </div>
                <div className="certificate-detail">
                  <FontAwesomeIcon icon={faQrcode} style={{ color: '#1976d2', marginRight: 6 }} />
                  <span><strong>Verification Code:</strong> {verificationCode}</span>
                </div>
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