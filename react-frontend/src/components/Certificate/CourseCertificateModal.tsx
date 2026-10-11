import React, { useState, useEffect, useRef } from 'react';
import './CertificateModal.css';
import { getAccessToken, getAdminAccessToken } from '../../utils/authToken';
import { OfficialCertificate } from './OfficialCertificate';
import { downloadRenderedCertificate } from '../../utils/certificateDownloader';
import { API_CONFIG } from '../../config/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faFilePdf, 
  faImage, 
  faCopy, 
  faCheckCircle, 
  faGraduationCap, 
  faDownload, 
  faExternalLinkAlt, 
  faAward, 
  faUserGraduate 
} from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';

export interface CourseCertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  courseData?: {
    courseId?: string;
    courseName?: string;
    totalModules?: number;
    typingSpeed?: number;
    accuracy?: number;
    userName?: string;
    userId?: string;
  } | null;
}

interface CourseCertRecord {
  id: string;
  certificateId: string;
  verificationCode: string;
  userName: string;
  fatherName?: string;
  relationType?: 'S/o' | 'D/o' | 'W/o' | 'C/o';
  typingSpeed: number;
  accuracy: number;
  testDate: string;
  certificateType?: 'course_completion' | 'typing_test';
  courseName?: string;
  totalModules?: number;
}

export const CourseCertificateModal: React.FC<CourseCertificateModalProps> = ({
  isOpen,
  onClose,
  courseData
}) => {
  const navigate = useNavigate();
  const certRef = useRef<HTMLDivElement>(null);
  const [certificate, setCertificate] = useState<CourseCertRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState('');
  const [copied, setCopied] = useState(false);

  // Form states for first-time certificate generation
  const [candidateName, setCandidateName] = useState('');
  const [relationType, setRelationType] = useState<'S/o' | 'D/o' | 'W/o' | 'C/o'>('S/o');
  const [fatherName, setFatherName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');

  // The real Level 30 result, or nothing. There are no default figures.
  const resultSpeed = Number(courseData?.typingSpeed);
  const resultAccuracy = Number(courseData?.accuracy);
  const hasResult =
    Number.isFinite(resultSpeed) && resultSpeed > 0 &&
    Number.isFinite(resultAccuracy) && resultAccuracy > 0 && resultAccuracy <= 100;

  useEffect(() => {
    if (isOpen) {
      if (courseData?.userName) {
        setCandidateName(courseData.userName);
      }
      checkExistingCertificate();
    }
  }, [isOpen, courseData]);

  const checkExistingCertificate = async () => {
    // localStorage is a display cache only, never proof of a certificate.
    //
    // Anyone can write this key from the browser console, so a cached record is
    // confirmed against the server before it is shown. A cached entry that the
    // server does not recognise is discarded.
    let cached: CourseCertRecord | null = null;
    try {
      const saved = localStorage.getItem('typinghub_course_cert');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.verificationCode && parsed.userName) cached = parsed;
      }
    } catch (e) {
      // Corrupt JSON in localStorage must not blank the whole modal.
      console.warn('Local storage cert read error:', e);
      localStorage.removeItem('typinghub_course_cert');
    }

    if (!cached) return;

    try {
      const resp = await fetch(
        `${API_CONFIG.BASE_URL}/certificates/verify/${encodeURIComponent(cached.verificationCode)}?name=${encodeURIComponent(cached.userName)}`
      );
      const data = await resp.json();
      if (resp.ok && data.success && data.certificate) {
        setCertificate({ ...cached, ...data.certificate, id: cached.id });
      } else {
        localStorage.removeItem('typinghub_course_cert');
      }
    } catch {
      // Offline: show the cached copy rather than nothing, but do not treat it
      // as verified.
      setCertificate(cached);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateName.trim()) {
      setError('Please enter your full name as it should appear on the certificate.');
      return;
    }
    if (!fatherName.trim()) {
      setError("Please enter Father's / Guardian's name.");
      return;
    }
    // The certificate prints the Level 30 result. Without one it used to send
    // 35 WPM / 98%, so a failed Level 30 still produced a certificate.
    if (!hasResult) {
      setError('Pass the Level 30 final assessment (30 WPM, 95% accuracy) to claim your certificate.');
      return;
    }

    // Certificates are issued to student accounts (the server prints the
    // student's own server-scored Level 30). An admin preview has none.
    if (!getAccessToken()) {
      setError(getAdminAccessToken()
        ? 'Admin preview: progress and certificates are saved only for student accounts.'
        : 'Sign in with your student account to claim the certificate.');
      return;
    }

    setGenerating(true);
    setError(null);

    try {
      const payload = {
        userId: courseData?.userId || `USER-${Date.now()}`,
        userName: candidateName.trim(),
        fatherName: fatherName.trim(),
        relationType: relationType,
        mobileNumber: mobileNumber.trim() || '9876543210',
        email: email.trim() || 'student@typinghub.in',
        // No speed or accuracy: the server prints the learner's best Level 30
        // attempt that it timed and scored itself, and refuses without one.
        certificateType: 'course_completion',
        courseId: courseData?.courseId || 'complete-typing-course',
        courseName: courseData?.courseName || 'Complete Typing Course',
        totalModules: courseData?.totalModules || 30
      };

      // Course certificates go to /course-generate, which verifies the caller
      // actually owns the course. /generate is the anonymous typing-test route
      // and now refuses course_completion requests outright.
      const response = await fetch(`${API_CONFIG.BASE_URL}/certificates/course-generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getAccessToken() || ''}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Could not issue your course certificate.');
        return;
      }

      if (data.success && data.certificate) {
        const certRecord: CourseCertRecord = {
          id: data.certificate.id || data.certificate.certificateId,
          certificateId: data.certificate.certificateId || data.certificate.id,
          verificationCode: data.certificate.verificationCode,
          userName: data.certificate.userName,
          fatherName: data.certificate.fatherName,
          relationType: data.certificate.relationType || relationType,
          typingSpeed: data.certificate.typingSpeed,
          accuracy: data.certificate.accuracy,
          testDate: data.certificate.testDate || new Date().toISOString(),
          certificateType: 'course_completion',
          courseName: data.certificate.courseName || 'Complete Typing Course',
          totalModules: data.certificate.totalModules || 30
        };

        setCertificate(certRecord);
        localStorage.setItem('typinghub_course_cert', JSON.stringify(certRecord));
      } else {
        setError(data.message || 'Failed to generate course certificate.');
      }
    } catch (err: any) {
      console.error('Error generating course certificate:', err);
      // No client-side fallback.
      //
      // This branch used to fabricate a complete certificate in the browser —
      // its own id, its own Math.random verification code, and invented 35 WPM
      // / 98% figures — and cache it in localStorage as though the server had
      // issued it. That produced a certificate the server has never heard of,
      // so it fails verification, and it let anyone mint one simply by making
      // the request fail (go offline, block the endpoint). A certificate must
      // only ever come from the server.
      setError(
        err?.message
          ? `Could not issue your certificate: ${err.message}`
          : 'Could not reach the certificate service. Please check your connection and try again.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = async (format: 'pdf' | 'png') => {
    if (!certRef.current || !certificate) return;
    setDownloading(true);
    setError(null);
    try {
      await downloadRenderedCertificate({
        element: certRef.current,
        filename: `TypingHub-Course-Certificate-${certificate.certificateId || certificate.id}`,
        format,
        onProgress: (msg) => setDownloadStatus(msg)
      });
    } catch (err: any) {
      console.error('Course certificate download failed:', err);
      setError('Failed to download certificate. Please try again.');
    } finally {
      setDownloading(false);
      setDownloadStatus('');
    }
  };

  const copyCode = () => {
    if (certificate?.verificationCode) {
      navigator.clipboard.writeText(certificate.verificationCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="certificate-modal-overlay" 
      onClick={onClose}
      style={{ 
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(10, 25, 47, 0.75)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 99999,
        padding: '20px 16px',
        boxSizing: 'border-box',
        overflowY: 'auto'
      }}
    >
      <div 
        className="certificate-modal" 
        onClick={(e) => e.stopPropagation()}
        style={{ 
          maxWidth: !certificate ? '620px' : '980px', 
          width: '100%', 
          maxHeight: '90vh', 
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '16px',
          overflow: 'hidden',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.45)',
          background: '#ffffff',
          margin: 'auto'
        }}
      >
        
        {/* Header */}
        <div 
          className="certificate-modal-header" 
          style={{ 
            background: 'linear-gradient(135deg, #0a192f 0%, #1e3a8a 100%)', 
            color: '#ffffff',
            padding: '16px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
            borderBottom: '1px solid rgba(197, 160, 89, 0.3)',
            fontFamily: "'Roboto Serif', 'Georgia', serif"
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              background: 'rgba(197, 160, 89, 0.2)',
              border: '1px solid #c5a059',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              color: '#c5a059'
            }}>
              <FontAwesomeIcon icon={faGraduationCap} />
            </div>
            <div>
              <h2 style={{ color: '#ffffff', margin: 0, fontSize: '17px', fontWeight: 800, fontFamily: "'Roboto Serif', 'Georgia', serif" }}>TypingHub Course Completion Certificate</h2>
              <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#93c5fd', fontFamily: "'Roboto Serif', 'Georgia', serif" }}>Complete Typing Course • Level 30 passed</p>
            </div>
          </div>
          <button 
            className="close-button" 
            onClick={onClose} 
            style={{ 
              color: '#ffffff', 
              background: 'rgba(255,255,255,0.1)', 
              border: 'none', 
              borderRadius: '50%', 
              width: '32px', 
              height: '32px', 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px'
            }}
          >
            ✕
          </button>
        </div>

        <div className="certificate-modal-content" style={{ padding: '24px', overflowY: 'auto', flex: 1, fontFamily: "'Roboto Serif', 'Georgia', serif" }}>
          {error && (
            <div className="error-message" style={{ background: '#fef2f2', color: '#991b1b', padding: '12px 16px', borderRadius: '8px', border: '1px solid #fecaca', marginBottom: '16px', fontSize: '13.5px', fontFamily: "'Roboto Serif', 'Georgia', serif" }}>
              {error}
            </div>
          )}

          {!certificate ? (
            /* First Time Fill Details Form */
            <div style={{ maxWidth: '540px', margin: '0 auto', textAlign: 'left', fontFamily: "'Roboto Serif', 'Georgia', serif" }}>
              <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '52px', height: '52px', borderRadius: '50%', background: '#eff6ff', color: '#1e3a8a', fontSize: '24px', marginBottom: '10px' }}>
                  <FontAwesomeIcon icon={faAward} />
                </div>
                <h3 style={{ color: '#0a192f', fontSize: '21px', margin: '0 0 6px 0', fontWeight: 800, fontFamily: "'Roboto Serif', 'Georgia', serif" }}>Congratulations on Graduating!</h3>
                <p style={{ color: '#64748b', fontSize: '13.5px', margin: 0, lineHeight: 1.5, fontFamily: "'Roboto Serif', 'Georgia', serif" }}>
                  Please confirm your details below to issue your verified, permanent Graduation Certificate.
                </p>
              </div>

              <form onSubmit={handleGenerate} style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontFamily: "'Roboto Serif', 'Georgia', serif" }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 700, fontSize: '13.5px', color: '#0a192f', marginBottom: '6px', fontFamily: "'Roboto Serif', 'Georgia', serif" }}>
                    Candidate Full Name <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    placeholder="e.g. Vijay Kumar"
                    style={{ width: '100%', padding: '11px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box', fontFamily: "'Roboto Serif', 'Georgia', serif" }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontWeight: 700, fontSize: '13.5px', color: '#0a192f', marginBottom: '6px', fontFamily: "'Roboto Serif', 'Georgia', serif" }}>
                    Relation & Guardian / Parent Name <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'stretch' }}>
                    <select
                      value={relationType}
                      onChange={(e) => setRelationType(e.target.value as any)}
                      style={{
                        padding: '11px 12px',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        background: '#f8fafc',
                        fontSize: '13.5px',
                        fontWeight: 700,
                        color: '#0a192f',
                        fontFamily: "'Roboto Serif', 'Georgia', serif",
                        cursor: 'pointer',
                        outline: 'none'
                      }}
                    >
                      <option value="S/o">S/o (Son of)</option>
                      <option value="D/o">D/o (Daughter of)</option>
                      <option value="W/o">W/o (Wife of)</option>
                      <option value="C/o">C/o (Care of / Guardian)</option>
                    </select>
                    <input
                      type="text"
                      required
                      value={fatherName}
                      onChange={(e) => setFatherName(e.target.value)}
                      placeholder="e.g. Shamsher Singh"
                      style={{ flex: 1, padding: '11px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box', fontFamily: "'Roboto Serif', 'Georgia', serif" }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontWeight: 600, fontSize: '13px', color: '#475569', marginBottom: '6px', fontFamily: "'Roboto Serif', 'Georgia', serif" }}>
                      Mobile Number (Optional)
                    </label>
                    <input
                      type="tel"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="e.g. 9876543210"
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13.5px', boxSizing: 'border-box', fontFamily: "'Roboto Serif', 'Georgia', serif" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontWeight: 600, fontSize: '13px', color: '#475569', marginBottom: '6px', fontFamily: "'Roboto Serif', 'Georgia', serif" }}>
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. vijay@example.com"
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13.5px', boxSizing: 'border-box', fontFamily: "'Roboto Serif', 'Georgia', serif" }}
                    />
                  </div>
                </div>

                {/* ── 3 Exact Luxury Stats Cards from Certificate ── */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  margin: '6px 0',
                  fontFamily: "'Roboto Serif', 'Georgia', serif",
                  flexWrap: 'nowrap'
                }}>
                  {/* Card 1: Modules Completed */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: '#ffffff',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    padding: '6px 10px',
                    flex: 1,
                    boxShadow: '0 2px 5px rgba(15, 23, 42, 0.04)',
                    boxSizing: 'border-box'
                  }}>
                    <svg style={{ width: '24px', height: '24px', color: '#0a192f', flexShrink: 0 }} viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
                      <path d="M16,4 L30,11 L16,18 L2,11 Z" fill="none" stroke="#0a192f" strokeWidth="2" strokeLinejoin="round" />
                      <path d="M7,14 L7,22 C7,25 11,28 16,28 C21,28 25,25 25,22 L25,14" fill="none" stroke="#0a192f" strokeWidth="2" />
                      <path d="M28,13 L28,24" stroke="#c5a059" strokeWidth="2.5" strokeLinecap="round" />
                      <circle cx="28" cy="25" r="1.5" fill="#c5a059" />
                    </svg>
                    <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
                      <span style={{ fontSize: '9px', fontWeight: 500, color: '#64748b' }}>Modules Completed:</span>
                      <span style={{ fontSize: '14px', fontWeight: 800, color: '#0a192f' }}>30 / 30</span>
                    </div>
                  </div>

                  {/* Gold Star Divider */}
                  <span style={{ color: '#c5a059', fontSize: '13px', flexShrink: 0 }}>✦</span>

                  {/* Card 2: Graduation Speed */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: '#ffffff',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    padding: '6px 10px',
                    flex: 1,
                    boxShadow: '0 2px 5px rgba(15, 23, 42, 0.04)',
                    boxSizing: 'border-box'
                  }}>
                    <svg style={{ width: '24px', height: '24px', color: '#0a192f', flexShrink: 0 }} viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
                      <path d="M6,22 A12,12 0 1,1 26,22" fill="none" stroke="#0a192f" strokeWidth="2.5" strokeLinecap="round" />
                      <line x1="16" y1="20" x2="22" y2="12" stroke="#0a192f" strokeWidth="2" strokeLinecap="round" />
                      <circle cx="16" cy="20" r="2" fill="#0a192f" />
                      <line x1="8" y1="22" x2="10" y2="20" stroke="#0a192f" strokeWidth="1.5" />
                      <line x1="16" y1="8" x2="16" y2="11" stroke="#0a192f" strokeWidth="1.5" />
                      <line x1="24" y1="22" x2="22" y2="20" stroke="#0a192f" strokeWidth="1.5" />
                    </svg>
                    <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
                      <span style={{ fontSize: '9px', fontWeight: 500, color: '#64748b' }}>Graduation Speed:</span>
                      <span style={{ fontSize: '14px', fontWeight: 800, color: '#0a192f' }}>{hasResult ? `${resultSpeed} WPM` : '—'}</span>
                    </div>
                  </div>

                  {/* Gold Star Divider */}
                  <span style={{ color: '#c5a059', fontSize: '13px', flexShrink: 0 }}>✦</span>

                  {/* Card 3: Overall Accuracy */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: '#ffffff',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    padding: '6px 10px',
                    flex: 1,
                    boxShadow: '0 2px 5px rgba(15, 23, 42, 0.04)',
                    boxSizing: 'border-box'
                  }}>
                    <svg style={{ width: '24px', height: '24px', color: '#0a192f', flexShrink: 0 }} viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="16" cy="16" r="12" fill="none" stroke="#0a192f" strokeWidth="2" />
                      <circle cx="16" cy="16" r="7.5" fill="none" stroke="#0a192f" strokeWidth="1.5" />
                      <circle cx="16" cy="16" r="3" fill="#0a192f" />
                      <line x1="16" y1="2" x2="16" y2="6" stroke="#0a192f" strokeWidth="1.5" strokeLinecap="round" />
                      <line x1="16" y1="26" x2="16" y2="30" stroke="#0a192f" strokeWidth="1.5" strokeLinecap="round" />
                      <line x1="2" y1="16" x2="6" y2="16" stroke="#0a192f" strokeWidth="1.5" strokeLinecap="round" />
                      <line x1="26" y1="16" x2="30" y2="16" stroke="#0a192f" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                    <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
                      <span style={{ fontSize: '9px', fontWeight: 500, color: '#64748b' }}>Overall Accuracy:</span>
                      <span style={{ fontSize: '14px', fontWeight: 800, color: '#0a192f' }}>{hasResult ? `${resultAccuracy}%` : '—'}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={generating}
                  style={{
                    width: '100%',
                    background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '13px 20px',
                    fontSize: '15px',
                    fontWeight: 700,
                    cursor: generating ? 'not-allowed' : 'pointer',
                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    fontFamily: "'Roboto Serif', 'Georgia', serif"
                  }}
                >
                  <FontAwesomeIcon icon={faAward} />
                  {generating ? 'Generating Certificate...' : 'Generate Course Certificate ➔'}
                </button>
              </form>
            </div>
          ) : (
            /* Live WYSIWYG Certificate Preview & Download Options */
            <div className="certificate-display" style={{ textAlign: 'center' }}>
              <div style={{ width: '100%', overflowX: 'auto', marginBottom: '20px', paddingBottom: '4px' }}>
                <OfficialCertificate
                  ref={certRef}
                  userName={certificate.userName}
                  fatherName={certificate.fatherName}
                  relationType={certificate.relationType || relationType}
                  typingSpeed={certificate.typingSpeed}
                  accuracy={certificate.accuracy}
                  testDate={certificate.testDate}
                  certificateId={certificate.certificateId || certificate.id}
                  verificationCode={certificate.verificationCode}
                  certificateType="course_completion"
                  courseName={certificate.courseName || 'Complete Typing Course'}
                  totalModules={certificate.totalModules || 30}
                />
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', marginTop: '16px', fontFamily: "'Roboto Serif', 'Georgia', serif" }}>
                <button
                  type="button"
                  disabled={downloading}
                  onClick={() => handleDownload('pdf')}
                  style={{
                    background: '#16a34a',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '11px 22px',
                    fontWeight: 700,
                    fontSize: '14px',
                    fontFamily: "'Roboto Serif', 'Georgia', serif",
                    cursor: downloading ? 'not-allowed' : 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 10px rgba(22, 163, 74, 0.25)'
                  }}
                >
                  <FontAwesomeIcon icon={faFilePdf} />
                  {downloading ? downloadStatus || 'Generating PDF...' : 'Download PDF Copy'}
                </button>

                <button
                  type="button"
                  disabled={downloading}
                  onClick={() => handleDownload('png')}
                  style={{
                    background: '#1e3a8a',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '11px 22px',
                    fontWeight: 700,
                    fontSize: '14px',
                    fontFamily: "'Roboto Serif', 'Georgia', serif",
                    cursor: downloading ? 'not-allowed' : 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 10px rgba(30, 58, 138, 0.25)'
                  }}
                >
                  <FontAwesomeIcon icon={faImage} />
                  Download Image (PNG)
                </button>

                <button
                  type="button"
                  onClick={copyCode}
                  style={{
                    background: '#ffffff',
                    color: '#0a192f',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    padding: '11px 18px',
                    fontWeight: 600,
                    fontSize: '13.5px',
                    fontFamily: "'Roboto Serif', 'Georgia', serif",
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <FontAwesomeIcon icon={copied ? faCheckCircle : faCopy} style={{ color: copied ? '#16a34a' : '#64748b' }} />
                  {copied ? 'Code Copied!' : `Code: ${certificate.verificationCode}`}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    navigate(`/certificate-verification?code=${encodeURIComponent(certificate.verificationCode)}&name=${encodeURIComponent(certificate.userName)}`);
                  }}
                  style={{
                    background: '#f8fafc',
                    color: '#1e3a8a',
                    border: '1px solid #93c5fd',
                    borderRadius: '6px',
                    padding: '11px 18px',
                    fontWeight: 600,
                    fontSize: '13.5px',
                    fontFamily: "'Roboto Serif', 'Georgia', serif",
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <FontAwesomeIcon icon={faExternalLinkAlt} />
                  Verify Online
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
