import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { API_CONFIG } from '../config/api';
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
import './Certificate.css';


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
    <div className="certificate-page">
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

      {/* 1. Hero Section (Government Portal Light Theme) */}
      <section className="cert-hero-section">
        <div className="cert-hero-inner">
          <div className="cert-hero-badge">
            <FontAwesomeIcon icon={faAward} className="hero-badge-icon" /> Official Typing Certification Portal
          </div>
          <h1>Earn Your Verifiable Typing Certificate</h1>
          <p>
            Demonstrate your typing proficiency with an official TypingHub Skill Certificate. 
            Complete 3 qualified test sessions to generate a digitally signed PDF certificate featuring 
            your Net WPM speed, accuracy, and a unique QR verification code.
          </p>
        </div>
      </section>

      {/* 2. Main Content Container */}
      <div className="certificate-content">
        
        {/* Progress Card (Premium Government Card) */}
        <div className="cert-progress-card">
          <div className="progress-header">
            <h2><FontAwesomeIcon icon={faTrophy} style={{ color: '#d97706' }} /> Qualification Tracker</h2>
            <span className="progress-status-badge">
              {testsCompleted >= 3 ? '🎉 Ready to Download!' : `Progress: ${testsCompleted}/3 Tests`}
            </span>
          </div>

          <div className="progress-bar-container">
            <div className="progress-steps-row">
              {[1, 2, 3].map((num) => (
                <div 
                  key={num} 
                  className={`progress-step-item ${num <= testsCompleted ? 'completed' : num === testsCompleted + 1 ? 'current' : ''}`}
                >
                  <div className="step-circle">
                    {num <= testsCompleted ? <FontAwesomeIcon icon={faCheckCircle} /> : num}
                  </div>
                  <span className="step-label">Test {num}</span>
                </div>
              ))}
            </div>

            <div className="progress-track">
              <div 
                className="progress-fill" 
                style={{ width: `${Math.min(100, (testsCompleted / 3) * 100)}%` }} 
              />
            </div>
          </div>

          <p className="progress-instruction">
            {testsCompleted >= 3 
              ? "Congratulations! You have completed all 3 qualifying tests. Click 'Download Certificate' below to receive your PDF."
              : `You have completed ${testsCompleted} out of 3 tests. Complete ${3 - testsCompleted} more test(s) to unlock your certificate.`}
          </p>

          <div className="certificate-buttons">
            <button 
              className="btn btn-primary"
              onClick={handleTakeTest}
            >
              <FontAwesomeIcon icon={faPlay} />
              <span>{testsCompleted === 0 ? "Start First Test" : testsCompleted >= 3 ? "Retake Test" : "Continue Next Test"}</span>
            </button>
            <button 
              className={`btn ${testsCompleted >= 3 ? 'btn-success' : 'btn-disabled'}`}
              onClick={handleDownloadClick}
              disabled={testsCompleted < 3}
            >
              {testsCompleted >= 3 ? (
                <>
                  <FontAwesomeIcon icon={faDownload} /> <span>Download Certificate</span>
                </>
              ) : (
                <>
                  <FontAwesomeIcon icon={faLock} /> <span>Locked ({testsCompleted}/3 Tests)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 4 Key Features */}
        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              <div className="feature-icon-wrapper" style={{ background: `${feature.color}15`, color: feature.color, border: `1px solid ${feature.color}30` }}>
                <FontAwesomeIcon icon={feature.icon} />
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Step-by-Step Process */}
        <section className="cert-section">
          <h2 className="cert-section-title">How to Get Certified</h2>
          <div className="steps-grid">
            {steps.map((s, i) => (
              <div key={i} className="step-card">
                <span className="step-number">{s.step}</span>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Speed Benchmarks Even Cards Grid */}
        <section className="cert-section">
          <h2 className="cert-section-title">Certification Speed Benchmarks</h2>
          <p className="cert-section-subtitle">
            Certificates are awarded based on standardized typing speed and accuracy qualification tiers:
          </p>
          <div className="benchmarks-cards-grid">
            {benchmarks.map((b, i) => (
              <div key={i} className="benchmark-card">
                <div className="benchmark-card-header">
                  <FontAwesomeIcon icon={faAward} className="benchmark-card-icon" />
                  <h3>{b.level}</h3>
                </div>
                <div className="benchmark-badges">
                  <span className="badge-wpm">{b.wpm}</span>
                  <span className="badge-accuracy">{b.accuracy}</span>
                </div>
                <p className="benchmark-target">
                  <strong>Target Exams:</strong> {b.target}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Verification & Credibility Info Box */}
        <section className="cert-info-box">
          <div className="info-box-header">
            <FontAwesomeIcon icon={faShieldAlt} className="info-box-icon" />
            <div>
              <h3>Tamper-Proof Verification System</h3>
              <p>Every certificate issued by TypingHub includes a unique Verification Code (e.g., VC-789X2K) and QR code.</p>
            </div>
          </div>
          <p className="info-box-body">
            Employers, government coaching institutes, and recruitment bodies can verify the validity of your certificate at any time via our public <Link to="/certificate-verification" className="cert-link">Certificate Verification Portal</Link>. The verification portal displays the exact candidate name, test date, WPM speed, and accuracy recorded during the assessment session.
          </p>
        </section>

        {/* FAQs */}
        <section className="cert-section cert-faq-section">
          <h2 className="cert-section-title">Frequently Asked Questions</h2>
          <div className="cert-faq-grid">
            <div className="cert-faq-card">
              <h4><FontAwesomeIcon icon={faQuestionCircle} style={{ color: '#1976d2', marginRight: '8px' }} /> Is the certificate free?</h4>
              <p>Yes! TypingHub certificates are 100% free of charge after passing 3 qualifying test sessions.</p>
            </div>
            <div className="cert-faq-card">
              <h4><FontAwesomeIcon icon={faQuestionCircle} style={{ color: '#1976d2', marginRight: '8px' }} /> How long is the certificate valid?</h4>
              <p>TypingHub certificates have lifetime validity and can be verified online 24/7 using the unique code.</p>
            </div>
            <div className="cert-faq-card">
              <h4><FontAwesomeIcon icon={faQuestionCircle} style={{ color: '#1976d2', marginRight: '8px' }} /> Can I retake the test to improve my score?</h4>
              <p>Yes, you can retake the certificate test anytime. Your latest qualified score will be reflected on your certificate.</p>
            </div>
            <div className="cert-faq-card">
              <h4><FontAwesomeIcon icon={faQuestionCircle} style={{ color: '#1976d2', marginRight: '8px' }} /> Is backspace allowed during the test?</h4>
              <p>Yes, backspace is enabled so you can correct errors, just like standard government typing exams (SSC CGL, RRB NTPC).</p>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};

export default Certificate;