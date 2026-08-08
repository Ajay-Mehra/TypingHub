import React, { useState, useEffect, useRef } from 'react';
import './CertificateModal.css';
import { getAccessToken } from '../../utils/authToken';
import { OfficialCertificate } from './OfficialCertificate';
import { downloadRenderedCertificate } from '../../utils/certificateDownloader';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFilePdf, faImage, faCopy, faCheckCircle, faDownload } from '@fortawesome/free-solid-svg-icons';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  testResults: {
    wpm: number;
    accuracy: number;
    userName: string;
    userId: string;
  } | null;
}

interface Certificate {
  id: string;
  verificationCode: string;
  userName: string;
  fatherName?: string;
  typingSpeed: number;
  accuracy: number;
  testDate: string;
  downloadUrl: string;
}

const CertificateModal: React.FC<CertificateModalProps> = ({ 
  isOpen, 
  onClose, 
  testResults 
}) => {
  const certRef = useRef<HTMLDivElement>(null);
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen && testResults) {
      checkExistingCertificate();
    }
  }, [isOpen, testResults]);

  const checkExistingCertificate = async () => {
    if (!testResults?.userId) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/certificates/user/${testResults.userId}`);
      const data = await response.json();

      if (data.success) {
        setCertificate(data.certificate);
      }
    } catch (err) {
      console.error('Error checking certificate:', err);
    } finally {
      setLoading(false);
    }
  };

  const generateCertificate = async () => {
    if (!testResults) return;

    setGenerating(true);
    setError(null);

    try {
      const response = await fetch('/api/certificates/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAccessToken() || ''}`
        },
        body: JSON.stringify({
          userId: testResults.userId,
          userName: testResults.userName,
          typingSpeed: testResults.wpm,
          accuracy: testResults.accuracy
        })
      });

      const data = await response.json();

      if (data.success) {
        setCertificate(data.certificate);
      } else {
        setError(data.message || 'Failed to generate certificate');
      }
    } catch (err) {
      console.error('Error generating certificate:', err);
      setError('Failed to generate certificate');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = async (format: 'pdf' | 'png') => {
    if (!certRef.current || !certificate) return;
    setDownloading(true);
    try {
      await downloadRenderedCertificate({
        element: certRef.current,
        filename: `TypingHub-Certificate-${certificate.id}`,
        format
      });
    } catch (err) {
      console.error('Download error:', err);
      setError('Failed to download certificate document.');
    } finally {
      setDownloading(false);
    }
  };

  const copyVerificationCode = () => {
    if (certificate?.verificationCode) {
      navigator.clipboard.writeText(certificate.verificationCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="certificate-modal-overlay">
      <div className="certificate-modal" style={{ maxWidth: '940px', width: '95%' }}>
        <div className="certificate-modal-header">
          <h2>Official Typing Certificate</h2>
          <button className="close-button" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="certificate-modal-content">
          {loading ? (
            <div className="loading" style={{ padding: '40px', textAlign: 'center' }}>Checking certificate status...</div>
          ) : error ? (
            <div className="error-message">{error}</div>
          ) : certificate ? (
            <div className="certificate-display">
              {/* Single Source of Truth — Master Official Certificate */}
              <div style={{ width: '100%', overflowX: 'auto', marginBottom: '20px' }}>
                <OfficialCertificate
                  ref={certRef}
                  userName={certificate.userName}
                  fatherName={certificate.fatherName}
                  typingSpeed={certificate.typingSpeed}
                  accuracy={certificate.accuracy}
                  testDate={certificate.testDate}
                  certificateId={certificate.id}
                  verificationCode={certificate.verificationCode}
                />
              </div>

              <div className="certificate-actions" style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button 
                  className="download-btn"
                  disabled={downloading}
                  onClick={() => handleDownload('pdf')}
                  style={{
                    background: downloading ? '#86efac' : 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
                    color: '#ffffff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '10px 20px',
                    borderRadius: '8px',
                    fontWeight: 700,
                    cursor: downloading ? 'wait' : 'pointer'
                  }}
                >
                  <FontAwesomeIcon icon={faFilePdf} />
                  {downloading ? 'Preparing PDF...' : 'Download PDF Certificate'}
                </button>

                <button 
                  className="download-btn"
                  disabled={downloading}
                  onClick={() => handleDownload('png')}
                  style={{
                    background: '#ffffff',
                    color: '#0f172a',
                    border: '1.5px solid #cbd5e1',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '10px 18px',
                    borderRadius: '8px',
                    fontWeight: 700,
                    cursor: downloading ? 'wait' : 'pointer'
                  }}
                >
                  <FontAwesomeIcon icon={faImage} style={{ color: '#2563eb' }} />
                  Download Image (PNG)
                </button>

                <button 
                  className="copy-btn"
                  onClick={copyVerificationCode}
                  style={{
                    background: '#f1f5f9',
                    color: '#0f172a',
                    border: '1.5px solid #cbd5e1',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '10px 16px',
                    borderRadius: '8px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <FontAwesomeIcon icon={copied ? faCheckCircle : faCopy} style={{ color: copied ? '#16a34a' : '#64748b' }} />
                  {copied ? 'Code Copied!' : 'Copy Verification Code'}
                </button>
              </div>

              <div className="verification-info" style={{ marginTop: '16px', background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <p style={{ margin: '0 0 4px 0', fontSize: '13px', color: '#475569' }}>Share this verification code to verify your certificate online:</p>
                <p className="verification-code" style={{ margin: 0, fontWeight: 700, fontFamily: 'monospace', color: '#1e3a8a', fontSize: '15px' }}>{certificate.verificationCode}</p>
              </div>
            </div>
          ) : (
            <div className="generate-certificate" style={{ padding: '20px 0' }}>
              <div className="test-results" style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
                <h3 style={{ margin: '0 0 10px 0', color: '#0f172a' }}>Assessment Results</h3>
                <div className="results-grid" style={{ display: 'flex', gap: '20px' }}>
                  <div className="result-item">
                    <span className="label" style={{ color: '#64748b', fontSize: '13px' }}>Speed: </span>
                    <span className="value" style={{ fontWeight: 700, color: '#16a34a' }}>{testResults?.wpm} WPM</span>
                  </div>
                  <div className="result-item">
                    <span className="label" style={{ color: '#64748b', fontSize: '13px' }}>Accuracy: </span>
                    <span className="value" style={{ fontWeight: 700, color: '#2563eb' }}>{testResults?.accuracy}%</span>
                  </div>
                </div>
              </div>

              <div className="certificate-info" style={{ marginBottom: '20px' }}>
                <h4 style={{ margin: '0 0 6px 0', color: '#0f172a' }}>Generate Official Certificate</h4>
                <p style={{ margin: 0, color: '#475569', fontSize: '13.5px', lineHeight: '1.5' }}>
                  Create your verified typing proficiency certificate. You can download the official A4 PDF copy or verify it online 24x7.
                </p>
              </div>

              <button 
                className="generate-btn"
                onClick={generateCertificate}
                disabled={generating}
                style={{
                  background: generating ? '#93c5fd' : 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)',
                  color: '#ffffff',
                  padding: '12px 24px',
                  borderRadius: '8px',
                  fontWeight: 700,
                  fontSize: '14px',
                  border: 'none',
                  cursor: generating ? 'not-allowed' : 'pointer'
                }}
              >
                {generating ? 'Generating Certificate...' : 'Generate Verified Certificate'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CertificateModal;