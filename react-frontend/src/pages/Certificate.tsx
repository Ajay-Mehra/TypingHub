import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faCertificate,
  faTrophy,
  faDownload,
  faPlay,
  faShieldAlt,
  faQrcode,
  faAward,
  faBuildingColumns,
  faQuestionCircle,
  faLock,
  faPenToSquare,
  faBullseye,
  faRepeat
} from '@fortawesome/free-solid-svg-icons';
import SectionHead from '../components/common/SectionHead';
import FaqList from '../components/common/FaqList';
import CertProgressPanel from '../components/Certificate/CertProgressPanel';
import '../styles/th-system.css';
import './Certificate.css';


// FAQ content — one source for the visible cards and the FAQPage schema.
const certFaqs = [
  {
    topic: 'Cost',
    q: 'Is the certificate free?',
    a: 'Yes. TypingHub certificates are free once you pass three qualifying sessions. There is no fee at any stage.'
  },
  {
    topic: 'Validity',
    q: 'How long is the certificate valid?',
    a: 'It does not expire. Anyone can verify it online at any time using the unique code printed on it.'
  },
  {
    topic: 'Retakes',
    q: 'Can I retake the test to improve my score?',
    a: 'Yes, as many times as you like. Your latest qualifying result is the one the certificate shows.'
  },
  {
    topic: 'Backspace',
    q: 'Is backspace allowed during the certificate test?',
    a: 'Yes. Backspace stays enabled so you can correct mistakes, the same as SSC CGL and RRB NTPC skill tests.'
  },
  {
    topic: 'Recognition',
    q: 'Will employers accept this certificate?',
    a: 'It records the speed and accuracy you actually achieved here and is verifiable online, which makes it useful for resumes and skill checks. It is not a government-issued credential and does not replace the official skill test conducted by the exam authority.'
  },
  {
    topic: 'Sessions',
    q: 'Why three sessions instead of one?',
    a: 'One good run can be luck. Three separate 10-minute sessions show the speed is repeatable, which is what the certificate is claiming.'
  }
];

const CARD_COLORS = ['blue', 'green', 'orange', 'purple'];

const Certificate: React.FC = () => {
  // Stages passed in the current sitting (the test page writes this after
  // every passed stage and clears it once the certificate is issued).
  const [sessionsPassed, setSessionsPassed] = useState(0);
  const [hasIssuedCert, setHasIssuedCert] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
    try {
      const completed = parseInt(localStorage.getItem('testsCompleted') || '0', 10);
      setSessionsPassed(Number.isFinite(completed) ? Math.max(0, Math.min(3, completed)) : 0);
      setHasIssuedCert(!!(localStorage.getItem('lastCertVerCode') && localStorage.getItem('lastCertUserName')));
    } catch (e) {
      console.error('Error reading testsCompleted from localStorage:', e);
    }
  }, []);

  // An issued certificate reads as all three cleared until a new sitting
  // records progress of its own.
  const testsCompleted = sessionsPassed > 0 ? sessionsPassed : hasIssuedCert ? 3 : 0;
  const canDownload = hasIssuedCert || testsCompleted >= 3;

  const handleDownloadClick = () => {
    const lastCertVerCode = localStorage.getItem('lastCertVerCode');
    const lastCertUserName = localStorage.getItem('lastCertUserName');
    if (lastCertVerCode && lastCertUserName) {
      navigate(`/certificate-verification?code=${encodeURIComponent(lastCertVerCode)}&name=${encodeURIComponent(lastCertUserName)}`);
    } else {
      // No certificate generated yet — go to the test page to generate one,
      // where the details form opens for a sitting with all three stages.
      try { sessionStorage.removeItem('certModalDismissed'); } catch { /* private mode */ }
      navigate('/typing-certificate-test');
    }
  };

  const handleTakeTest = () => {
    navigate('/typing-certificate-test');
  };

  const features = [
    {
      icon: faCertificate,
      color: '#1976d2',
      pill: "Certificate",
      title: "TypingHub Skill Certificate",
      description: "Professional PDF certificate featuring your name, Net WPM speed, and accuracy score."
    },
    {
      icon: faBuildingColumns,
      color: '#2e7d32',
      pill: "Exam Aligned",
      title: "Government Exam Aligned",
      description: "Designed following speed standards for SSC CGL, CHSL, RRB NTPC, CPCT, and Police typing tests."
    },
    {
      icon: faQrcode,
      color: '#e65100',
      pill: "QR Code",
      title: "QR & Unique VC Code",
      description: "Each certificate includes a unique code to check its recorded details on TypingHub."
    },
    {
      icon: faDownload,
      color: '#8e24aa',
      pill: "PDF",
      title: "Instant PDF Download",
      description: "Directly download your verified certificate after completing 3 qualified test sessions."
    }
  ];

  const steps = [
    {
      step: "01",
      icon: faPenToSquare,
      title: "Attempt Certificate Test",
      desc: "Complete a 10-minute timed typing test designed to measure speed stability and precision."
    },
    {
      step: "02",
      icon: faBullseye,
      title: "Qualify Benchmark",
      desc: "Achieve at least 30 net WPM speed, 95% character accuracy, and minimum 150 typed words to pass each 10-minute session."
    },
    {
      step: "03",
      icon: faRepeat,
      title: "Complete 3 Assessments",
      desc: "Finish 3 successful test attempts to demonstrate consistent typing performance."
    },
    {
      step: "04",
      icon: faDownload,
      title: "Download & Verify",
      desc: "Unlock your personalized PDF certificate with unique QR code and online verification lookup."
    }
  ];

  const benchmarks = [
    { level: "Foundation", wpm: "30+ net WPM", accuracy: "95%+", target: "The TypingHub certificate baseline. Government recruitment tests have their own speed and scoring rules." },
    { level: "Intermediate", wpm: "30 – 45 WPM", accuracy: "85%+", target: "Around the speed asked in SSC CHSL (35 WPM English) and many court assistant tests." },
    { level: "Advanced", wpm: "45+ WPM", accuracy: "95%+", target: "A safe margin over most clerk and assistant tests, including 40 WPM court posts." }
  ];

  return (
    <div className="certificate-page th-scope">
      <Helmet>
        <title>Free Typing Certificate — Earn &amp; Download Verified Certificate | TypingHub</title>
        <meta name="description" content="Earn a free, verifiable typing speed certificate on TypingHub. Complete 3 tests to unlock your personalized PDF certificate with QR verification code. Accepted for CPCT, SSC, RRB, and Police exam preparation." />
        <meta name="keywords" content="free typing certificate, typing speed certificate, download typing certificate, CPCT typing certificate, SSC typing certificate, verified typing certificate" />
        <link rel="canonical" href="https://typinghub.in/certificate" />
        <meta property="og:title" content="Free Typing Certificate — Earn &amp; Download Verified Certificate | TypingHub" />
        <meta property="og:description" content="Earn a free, verifiable typing certificate on TypingHub. Complete 3 tests and download your personalized certificate." />
        <meta property="og:url" content="https://typinghub.in/certificate" />
        <meta property="og:image" content="https://typinghub.in/images/og/certificate.jpg" />
      </Helmet>

      {/* 1. Page header + qualification status — the two things a returning
             candidate needs first */}
      <section className="cert-section cert-status-section">
        <SectionHead
          as="h1"
          id="cert-page-title"
          icon={faCertificate}
          title="Earn Your Verifiable Typing Certificate"
          sub="Complete 3 qualified test sessions to unlock a PDF certificate showing your Net WPM, accuracy and a unique QR verification code."
          badge={testsCompleted >= 3 ? 'Certificate unlocked' : `${testsCompleted} of 3 sessions cleared`}
        />

        <CertProgressPanel
          label="Session"
          done={[1, 2, 3].map(num => testsCompleted >= num)}
          current={testsCompleted + 1}
          note={testsCompleted >= 3
            ? 'All three sessions cleared. Your certificate is ready to download.'
            : `${3 - testsCompleted} ${3 - testsCompleted === 1 ? 'session' : 'sessions'} to go. The certificate is free and is not a government qualification.`}
        />

        <div className="cert-actions">
          <button type="button" className="th-btn th-btn--primary" onClick={handleTakeTest}>
            <FontAwesomeIcon icon={faPlay} aria-hidden="true" />
            {testsCompleted === 0 ? 'Start First Session' : testsCompleted >= 3 ? 'Retake Test' : 'Continue Next Session'}
          </button>
          <button
            type="button"
            className="th-btn th-btn--secondary"
            onClick={handleDownloadClick}
            disabled={!canDownload}
          >
            <FontAwesomeIcon icon={canDownload ? faDownload : faLock} aria-hidden="true" />
            {canDownload ? 'Download Certificate' : `Locked — ${testsCompleted}/3 sessions`}
          </button>
        </div>
      </section>

      {/* 2. What the certificate carries */}
      <section className="cert-section" aria-labelledby="cert-features-heading">
        <SectionHead id="cert-features-heading" icon={faCertificate} title={"What Your Certificate Includes"} sub={"Every certificate carries the same verifiable record, whatever your score."} badge={'4 Inclusions'} />

        <div className="th-grid cert-features-grid">
          {features.map((feature, index) => (
            <div className={`th-card th-feature-card ${CARD_COLORS[index % 4]}`} key={index}>
              <div className={`th-icon ${CARD_COLORS[index % 4]}`}><FontAwesomeIcon icon={feature.icon} aria-hidden="true" /></div>
              <span className="th-pill">{feature.pill}</span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. How to get it */}
      <section className="cert-section" aria-labelledby="cert-steps-heading">
        <SectionHead id="cert-steps-heading" icon={faTrophy} title={"How to Get Certified"} sub={"Four steps from your first session to a downloadable certificate."} badge={'4 Steps'} />

        <div className="th-grid cert-steps-grid">
          {steps.map((s2, i) => (
            <div className={`th-card th-feature-card ${CARD_COLORS[i % 4]}`} key={i}>
              <div className={`th-icon ${CARD_COLORS[i % 4]}`}><FontAwesomeIcon icon={s2.icon} aria-hidden="true" /></div>
              <span className="th-pill">Step {s2.step}</span>
              <h3>{s2.title}</h3>
              <p>{s2.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Benchmarks */}
      <section className="cert-section" aria-labelledby="cert-benchmarks-heading">
        <SectionHead id="cert-benchmarks-heading" icon={faAward} title={"Certification Speed Benchmarks"} sub={"Which band your result falls into. The speed your exam needs comes from its own notice."} badge={'3 Levels'} />

        <div className="th-grid cert-benchmarks-grid">
          {benchmarks.map((b, i) => (
            <div className={`th-card th-feature-card ${CARD_COLORS[i % 4]}`} key={i}>
              <div className={`th-icon ${CARD_COLORS[i % 4]}`}><FontAwesomeIcon icon={faAward} aria-hidden="true" /></div>
              <span className="th-pill">Level {i + 1}</span>
              <h3>{b.level}</h3>
              <dl className="cert-benchmark-specs">
                <div><dt>Net speed</dt><dd>{b.wpm}</dd></div>
                <div><dt>Accuracy</dt><dd>{b.accuracy}</dd></div>
              </dl>
              <p>{b.target}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. FAQ */}
      <section className="cert-section" aria-labelledby="cert-faq-heading">
        <SectionHead id="cert-faq-heading" icon={faQuestionCircle} title={"Certificate Questions"} sub={"What candidates ask before starting the certificate track."} badge={`${certFaqs.length} Questions`} />

        <FaqList items={certFaqs} />
      </section>

      {/* 6. Verification note */}
      <section className="cert-section cert-support-strip" aria-labelledby="cert-verify-heading">
        <div className="cert-support-icon" aria-hidden="true">
          <FontAwesomeIcon icon={faShieldAlt} />
        </div>
        <div className="cert-support-copy">
          <span className="cert-support-eyebrow">Verification</span>
          <h2 id="cert-verify-heading">Anyone can check a certificate is genuine</h2>
          <p>
            Employers and institutes can confirm the candidate name, test date, WPM and
            accuracy recorded during the session, using the code printed on the certificate.
          </p>
        </div>
        <div className="cert-support-actions">
          <Link to="/certificate-verification" className="th-btn th-btn--sm th-btn--secondary">
            Verify a Certificate
          </Link>
          <Link to="/typing-test" className="th-btn th-btn--sm th-btn--secondary">
            Free Practice Test
          </Link>
        </div>
      </section>

    </div>
  );
};
export default Certificate;
