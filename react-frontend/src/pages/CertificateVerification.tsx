import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation, Link } from 'react-router-dom';
import SectionHead from '../components/common/SectionHead';
import FaqList from '../components/common/FaqList';
import '../styles/th-system.css';
import './CertificateVerification.css';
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
  faKeyboard,
  faFilePdf,
  faImage,
  faAward,
  faMagnifyingGlass
} from '@fortawesome/free-solid-svg-icons';
import AdSlot from '../components/common/AdSlot';

/** '9 October 2026' from the stored ISO timestamp (it used to show the raw string). */
const formatTestDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone:'Asia/Kolkata' });
};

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
  criteria?: {version?:number;minWpm?:number;minAccuracy?:number;minWords?:number;stageSeconds?:number};
}

// Verification-specific FAQ. Deliberately different from the certificate page's
// list — these are the questions an employer checking a code actually asks.
const verifyFaqs = [
  {
    topic: 'Code',
    q: 'Where is the verification code printed?',
    a: 'On the bottom-left of the certificate, next to the QR code. Typing test codes begin with VC- and course completion codes begin with CC-.'
  },
  {
    topic: 'Two fields',
    q: 'Why is the candidate name required as well?',
    a: 'The lookup matches the verification code with the candidate name printed on the certificate. The QR code supplies both details so a recipient can check the corresponding record.'
  },
  {
    topic: 'No match',
    q: 'The code does not return a certificate. What now?',
    a: 'Check spaces, the candidate name and the full code prefix. If the service is temporarily unavailable, retry later. For a persistent mismatch, contact TypingHub support with the printed details; a failed lookup alone does not establish that a document is forged.'
  },
  {
    topic: 'Tampering',
    q: 'Can a candidate edit their speed or accuracy after issue?',
    a: 'No. Speed, accuracy, test date and candidate name are written into the registry at the moment the certificate is generated. This page reads that stored record, not the PDF, so an edited file will not match.'
  },
  {
    topic: 'Status',
    q: 'Is this a government-issued certificate?',
    a: 'No. It is a verifiable record of the speed and accuracy achieved in a TypingHub test. It is useful for resumes and shortlisting, but it does not replace the official skill test conducted by the recruiting authority.'
  },
  {
    topic: 'Copy',
    q: 'Can I keep a copy for my records?',
    a: 'Yes. Once a record is verified you can download the same A4 PDF or a PNG image from this page \u2014 identical to the candidate\u2019s copy, generated from the registry data.'
  }
];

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
    <div className="certificate-verification-page th-scope">
      <Helmet>
        <title>Verify Typing Certificate — Public Lookup | TypingHub</title>
        <meta name="description" content="Verify the authenticity of any TypingHub typing certificate instantly using its unique verification code. Check the recorded test date, typing speed and accuracy. Issued by TypingHub, not a government authority." />
        <link rel="canonical" href="https://typinghub.in/certificate-verification" />
        <meta property="og:title" content="Verify Typing Certificate — Public Lookup | TypingHub" />
        <meta property="og:description" content="Verify the authenticity of any TypingHub typing certificate instantly using its unique verification code." />
        <meta property="og:url" content="https://typinghub.in/certificate-verification" />
        <meta name="twitter:card" content="summary" />
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: verifyFaqs.map(f => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a }
            }))
          })}
        </script>
      </Helmet>

      {/* 1. Page header + the lookup itself — this page's instrument */}
      <section className="cv-section cv-lookup-section">
        <div className="cv-page-head">
          <SectionHead
            as="h1"
            id="cv-page-title"
            icon={faShieldAlt}
            title="TypingHub Certificate Verification"
            sub="Authenticate a digital typing skill certificate issued by TypingHub. Enter the verification code printed on the certificate along with the candidate name, or scan the QR code, to check the recorded speed and accuracy against the registry."
            badge="Public Verification Portal"
          />
        </div>

        <form onSubmit={handleVerification} className="cv-form">
          <div className="cv-field">
            <label htmlFor="verificationCode">Verification Code</label>
            <input
              type="text"
              id="verificationCode"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              placeholder="e.g. VC-ABC123DEF"
              className="cv-input"
              disabled={loading}
              autoFocus
            />
          </div>

          <div className="cv-field">
            <label htmlFor="candidateName">Candidate Name</label>
            <input
              type="text"
              id="candidateName"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              placeholder="As printed on the certificate"
              className="cv-input"
              disabled={loading}
            />
          </div>

          <div className="cv-form-actions">
            <button
              type="submit"
              className="th-btn th-btn--primary"
              disabled={loading || !verificationCode.trim() || !candidateName.trim()}
            >
              <FontAwesomeIcon icon={faSearch} aria-hidden="true" />
              {loading ? 'Verifying…' : 'Verify Certificate'}
            </button>
            {verified && (
              <button type="button" className="th-btn th-btn--secondary" onClick={resetForm}>
                Reset
              </button>
            )}
          </div>
        </form>

        {error && (
          <div className="cv-error" role="alert">
            <FontAwesomeIcon icon={faTimesCircle} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {verified && certificate && (
          <div className="cv-result">
            <div className="cv-result-head">
              <span className="cv-result-icon" aria-hidden="true">
                <FontAwesomeIcon icon={faCheckCircle} />
              </span>
              <div className="cv-result-copy">
                <span className="cv-result-eyebrow">Authenticated</span>
                <h2>Certificate found in the TypingHub registry</h2>
                <p>The record below matches the code and candidate name you entered.</p>
              </div>
            </div>

            {/* The fetched record in plain text — readable without opening the image */}
            <dl className="cv-facts">
              <div className="cv-fact">
                <dt><FontAwesomeIcon icon={faUser} aria-hidden="true" /> Candidate</dt>
                <dd>{certificate.userName}</dd>
              </div>
              <div className="cv-fact">
                <dt><FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /> Net Speed</dt>
                <dd>{certificate.typingSpeed} WPM</dd>
              </div>
              <div className="cv-fact">
                <dt><FontAwesomeIcon icon={faAward} aria-hidden="true" /> Accuracy</dt>
                <dd>{certificate.accuracy}%</dd>
              </div>
              <div className="cv-fact">
                <dt><FontAwesomeIcon icon={faCalendarAlt} aria-hidden="true" /> Test Date</dt>
                <dd>{formatTestDate(certificate.testDate)}</dd>
              </div>
              <div className="cv-fact">
                <dt><FontAwesomeIcon icon={faIdCard} aria-hidden="true" /> Certificate ID</dt>
                <dd className="cv-fact-code">{certificate.certificateId}</dd>
              </div>
            </dl>

            {/* Single source of truth — the same certificate details used by the PDF */}
            <div className="cv-cert-stage">
              <OfficialCertificate
                ref={certRef}
                userName={certificate.userName}
                fatherName={certificate.fatherName}
                relationType={certificate.relationType}
                typingSpeed={certificate.typingSpeed}
                accuracy={certificate.accuracy}
                testDate={certificate.testDate}
                criteria={certificate.criteria}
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
                courseName={certificate.courseName || (certificate.certificateType === 'course_completion' ? 'Complete Typing Course' : undefined)}
                totalModules={certificate.totalModules || (certificate.certificateType === 'course_completion' ? 30 : undefined)}
              />
            </div>

            <div className="cv-download-actions">
              <button
                type="button"
                className="th-btn th-btn--primary"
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
                    alert(e instanceof Error ? e.message : 'PDF download failed. Please retry.');
                  } finally {
                    setDownloading(false);
                    setDownloadStatus('');
                  }
                }}
              >
                <FontAwesomeIcon icon={faFilePdf} aria-hidden="true" />
                {downloading ? (downloadStatus || 'Generating A4 PDF…') : 'Download Certificate PDF'}
              </button>

              <button
                type="button"
                className="th-btn th-btn--secondary"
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
                    alert(e instanceof Error ? e.message : 'PNG download failed. Please retry.');
                  } finally {
                    setDownloading(false);
                    setDownloadStatus('');
                  }
                }}
              >
                <FontAwesomeIcon icon={faImage} aria-hidden="true" />
                Download Image (PNG)
              </button>
            </div>
          </div>
        )}
      </section>
      <AdSlot kind="display" />

      {/* 2. What the record actually guarantees */}
      <section className="cv-section" aria-labelledby="cv-trust-heading">
        <SectionHead id="cv-trust-heading" icon={faCertificate} title={"What a Verified Record Confirms"} sub={"Three things a recruiter can rely on once a code returns a match."} badge={'3 Checks'} />

        <div className="th-grid cv-trust-grid">
          <div className="th-card th-feature-card blue">
            <div className="th-icon blue"><FontAwesomeIcon icon={faCertificate} aria-hidden="true" /></div>
            <span className="th-pill">Stored Record</span>
            <h3>Result Recorded at Issue</h3>
            <p>
              Net WPM, accuracy, test date and candidate name are stored when the certificate is
              generated. This page reads that stored record, not the uploaded file.
            </p>
          </div>
          <div className="th-card th-feature-card green">
            <div className="th-icon green"><FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /></div>
            <span className="th-pill">Always On</span>
            <h3>Available Around the Clock</h3>
            <p>
              No email, no login and no waiting on a support reply. A code can be checked at any
              time, including during a walk-in shortlisting round.
            </p>
          </div>
          <div className="th-card th-feature-card orange">
            <div className="th-icon orange"><FontAwesomeIcon icon={faShieldAlt} aria-hidden="true" /></div>
            <span className="th-pill">Name + Code</span>
            <h3>Code and Name Must Both Match</h3>
            <p>
              A forwarded code alone will not open a record, and an edited PDF will not match the
              stored figures, so altered documents fail the lookup.
            </p>
          </div>
        </div>
      </section>

      {/* 3. How to verify */}
      <section className="cv-section" aria-labelledby="cv-steps-heading">
        <SectionHead id="cv-steps-heading" icon={faQrcode} title={"How to Verify a Certificate"} sub={"For employers, institutes and recruitment agencies."} badge={'3 Steps'} />

        <div className="th-grid cv-steps-grid">
          <div className="th-card th-feature-card blue">
            <div className="th-icon blue"><FontAwesomeIcon icon={faQrcode} aria-hidden="true" /></div>
            <span className="th-pill">Step 1</span>
            <h3>Locate the Verification Code</h3>
            <p>
              Read the code from the bottom-left of the candidate&apos;s certificate, beside the QR
              box. Typing test codes start with VC-, course codes with CC-.
            </p>
          </div>
          <div className="th-card th-feature-card green">
            <div className="th-icon green"><FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden="true" /></div>
            <span className="th-pill">Step 2</span>
            <h3>Run the Lookup</h3>
            <p>
              Enter the code and the candidate name into the form above, or scan the QR code with a
              phone camera — it opens this page with both fields already filled.
            </p>
          </div>
          <div className="th-card th-feature-card orange">
            <div className="th-icon orange"><FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /></div>
            <span className="th-pill">Step 3</span>
            <h3>Compare Against the Document</h3>
            <p>
              Check the Net WPM, accuracy percentage and test date shown here against the copy in
              front of you. Any difference means the document has been altered.
            </p>
          </div>
        </div>
      </section>

      {/* 4. FAQ */}
      <section className="cv-section" aria-labelledby="cv-faq-heading">
        <SectionHead id="cv-faq-heading" icon={faSearch} title={"Verification Questions"} sub={"What employers ask most often when checking a TypingHub code."} badge={`${verifyFaqs.length} Questions`} />

        <FaqList items={verifyFaqs} />
      </section>
      <AdSlot kind="multiplex" />

      {/* 5. Hand-off for candidates who landed here by mistake */}
      <section className="cv-section cv-support-strip" aria-labelledby="cv-support-heading">
        <div className="cv-support-icon" aria-hidden="true">
          <FontAwesomeIcon icon={faKeyboard} />
        </div>
        <div className="cv-support-copy">
          <span className="cv-support-eyebrow">Looking for your own certificate?</span>
          <h2 id="cv-support-heading">This page checks a code — it does not issue one</h2>
          <p>
            Candidates who have not been certified yet should start the certificate test instead.
            Three qualified sessions unlock a downloadable certificate with its own code.
          </p>
        </div>
        <div className="cv-support-actions">
          <Link to="/typing-certificate-test" className="th-btn th-btn--sm th-btn--primary">
            Start Certificate Test
          </Link>
          <Link to="/certificate" className="th-btn th-btn--sm th-btn--secondary">
            Certificate Details
          </Link>
        </div>
      </section>
    </div>
  );
};

export default CertificateVerification;
