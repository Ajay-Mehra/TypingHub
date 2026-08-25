import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faCertificate, 
  faCheckCircle, 
  faTrophy,
  faDownload,
  faPlay,
  faShieldAlt,
  faQrcode,
  faAward,
  faBuildingColumns,
  faQuestionCircle,
  faLock
} from '@fortawesome/free-solid-svg-icons';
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

const Certificate: React.FC = () => {
  const [testsCompleted, setTestsCompleted] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
    try {
      const completed = parseInt(localStorage.getItem('testsCompleted') || '0');
      setTestsCompleted(completed);
    } catch (e) {
      console.error('Error reading testsCompleted from localStorage:', e);
    }
  }, []);

  const handleDownloadClick = () => {
    const lastCertVerCode = localStorage.getItem('lastCertVerCode');
    const lastCertUserName = localStorage.getItem('lastCertUserName');
    if (lastCertVerCode && lastCertUserName && testsCompleted >= 3) {
      navigate(`/certificate-verification?code=${encodeURIComponent(lastCertVerCode)}&name=${encodeURIComponent(lastCertUserName)}`);
    } else {
      // No certificate generated yet — go to the test page to generate one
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
      title: "Official Skill Certificate",
      description: "Professional PDF certificate featuring your name, Net WPM speed, and accuracy score."
    },
    {
      icon: faBuildingColumns,
      color: '#2e7d32',
      title: "Government Exam Aligned",
      description: "Designed following speed standards for SSC CGL, CHSL, RRB NTPC, CPCT, and Police typing tests."
    },
    {
      icon: faQrcode,
      color: '#e65100',
      title: "QR & Unique VC Code",
      description: "Each certificate includes a tamper-proof verification code for instant employer verification."
    },
    {
      icon: faDownload,
      color: '#8e24aa',
      title: "Instant PDF Download",
      description: "Directly download your verified certificate after completing 3 qualified test sessions."
    }
  ];

  const steps = [
    {
      step: "01",
      title: "Attempt Certificate Test",
      desc: "Complete a 10-minute timed typing test designed to measure speed stability and precision."
    },
    {
      step: "02",
      title: "Qualify Benchmark",
      desc: "Achieve at least 20 WPM speed, 75% accuracy, and minimum 150 typed words to pass each 10-minute session."
    },
    {
      step: "03",
      title: "Complete 3 Assessments",
      desc: "Finish 3 successful test attempts to demonstrate consistent typing performance."
    },
    {
      step: "04",
      title: "Download & Verify",
      desc: "Unlock your personalized PDF certificate with unique QR code and online verification lookup."
    }
  ];

  const benchmarks = [
    { level: "Beginner Certificate", wpm: "20 – 30 WPM", accuracy: "75%+ Accuracy", target: "Basic Computer Operators & Clerk Posts" },
    { level: "Intermediate Certificate", wpm: "30 – 45 WPM", accuracy: "85%+ Accuracy", target: "SSC CGL / CHSL DEST & Court Assistants" },
    { level: "Advanced Expert Certificate", wpm: "45+ WPM", accuracy: "95%+ Accuracy", target: "High Court Steno & Professional Typists" }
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
        <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
      </Helmet>

      {/* 1. Page header + qualification status — the two things a returning
             candidate needs first */}
      <section className="cert-section cert-status-section">
        <div className="cert-page-head">
          <div className="cert-page-heading">
            <h1>Earn Your Verifiable Typing Certificate</h1>
            <p>
              Complete 3 qualified test sessions to generate a digitally signed PDF
              certificate showing your Net WPM, accuracy and a unique QR verification code.
            </p>
          </div>
          <span className={`cert-status-pill${testsCompleted >= 3 ? ' is-ready' : ''}`}>
            {testsCompleted >= 3
              ? 'Certificate unlocked'
              : `${testsCompleted} of 3 sessions cleared`}
          </span>
        </div>

        <div className="cert-tracker">
          <div className="cert-tracker-steps">
            {[1, 2, 3].map(num => (
              <div
                key={num}
                className={`cert-tracker-step${testsCompleted >= num ? ' done' : ''}`}
              >
                <span className="cert-tracker-circle">
                  {testsCompleted >= num
                    ? <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
                    : <span className="cert-num">{num}</span>}
                </span>
                <span className="cert-tracker-label">Session {num}</span>
              </div>
            ))}
          </div>

          <div className="cert-tracker-track">
            <div
              className={`cert-tracker-fill${testsCompleted >= 3 ? ' done' : ''}`}
              style={{ '--fill': Math.min(testsCompleted, 3) / 3 } as React.CSSProperties}
            />
          </div>

          <p className="cert-tracker-note">
            {testsCompleted >= 3
              ? 'All three sessions cleared. Your certificate is ready to download.'
              : `Each session is 10 minutes and needs 20+ WPM, 75% accuracy and 150 typed words. ${3 - testsCompleted} to go.`}
          </p>
        </div>

        <div className="cert-actions">
          <button type="button" className="th-btn th-btn--primary" onClick={handleTakeTest}>
            <FontAwesomeIcon icon={faPlay} aria-hidden="true" />
            {testsCompleted === 0 ? 'Start First Session' : testsCompleted >= 3 ? 'Retake Test' : 'Continue Next Session'}
          </button>
          <button
            type="button"
            className="th-btn th-btn--secondary"
            onClick={handleDownloadClick}
            disabled={testsCompleted < 3}
          >
            <FontAwesomeIcon icon={testsCompleted >= 3 ? faDownload : faLock} aria-hidden="true" />
            {testsCompleted >= 3 ? 'Download Certificate' : `Locked — ${testsCompleted}/3 sessions`}
          </button>
        </div>
      </section>

      {/* 2. What the certificate carries */}
      <section className="cert-section" aria-labelledby="cert-features-heading">
        <h2 className="home-section-heading" id="cert-features-heading">
          <FontAwesomeIcon icon={faCertificate} className="home-section-icon" aria-hidden="true" />
          What Your Certificate Includes
        </h2>
        <p className="home-section-subtext">
          Every certificate carries the same verifiable record, whatever your score.
        </p>

        <div className="th-grid cert-features-grid">
          {features.map((feature, index) => (
            <div className="th-card" key={index}>
              <div className="th-icon">
                <FontAwesomeIcon icon={feature.icon} aria-hidden="true" />
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. How to get it */}
      <section className="cert-section" aria-labelledby="cert-steps-heading">
        <h2 className="home-section-heading" id="cert-steps-heading">
          <FontAwesomeIcon icon={faTrophy} className="home-section-icon" aria-hidden="true" />
          How to Get Certified
        </h2>
        <p className="home-section-subtext">
          Four steps from your first session to a downloadable certificate.
        </p>

        <div className="th-grid cert-steps-grid">
          {steps.map((s2, i) => (
            <div className="th-card th-card--accent" key={i}>
              <span className="th-pill">Step {s2.step}</span>
              <h3>{s2.title}</h3>
              <p>{s2.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Benchmarks */}
      <section className="cert-section" aria-labelledby="cert-benchmarks-heading">
        <h2 className="home-section-heading" id="cert-benchmarks-heading">
          <FontAwesomeIcon icon={faAward} className="home-section-icon" aria-hidden="true" />
          Certification Speed Benchmarks
        </h2>
        <p className="home-section-subtext">
          Which band your result falls into, and the posts it lines up with.
        </p>

        <div className="th-grid cert-benchmarks-grid">
          {benchmarks.map((b, i) => (
            <div className="th-card th-card--accent" key={i}>
              <div className="th-icon">
                <FontAwesomeIcon icon={faAward} aria-hidden="true" />
              </div>
              <h3>{b.level}</h3>
              <div className="cert-benchmark-stats">
                <span className="cert-benchmark-stat">{b.wpm}</span>
                <span className="cert-benchmark-stat">{b.accuracy}</span>
              </div>
              <p>{b.target}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. FAQ */}
      <section className="cert-section" aria-labelledby="cert-faq-heading">
        <h2 className="home-section-heading" id="cert-faq-heading">
          <FontAwesomeIcon icon={faQuestionCircle} className="home-section-icon" aria-hidden="true" />
          Certificate Questions
        </h2>
        <p className="home-section-subtext">
          What candidates ask before starting the certificate track.
        </p>

        <div className="th-grid cert-faq-grid">
          {certFaqs.map(faq => (
            <div className="faq-item" key={faq.q}>
              <div className="faq-item-body">
                <span className="faq-item-topic">{faq.topic}</span>
                <h3>{faq.q}</h3>
                <p className="faq-item-answer">{faq.a}</p>
              </div>
            </div>
          ))}
        </div>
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
