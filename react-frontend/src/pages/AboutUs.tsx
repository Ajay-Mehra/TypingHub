import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBullseye,
  faEye,
  faGraduationCap,
  faLaptopCode,
  faChartLine,
  faUsers,
  faCertificate,
  faClock,
  faArrowRight,
  faCheckCircle,
  faGlobe,
  faHandshake,
  faAward,
  faBook,
  faLanguage,
  faKeyboard,
  faFileAlt,
  faPenToSquare,
  faChalkboardTeacher,
  faUserGraduate,
  faRocket,
  faShieldAlt,
  faStar,
  faCalendarAlt
} from '@fortawesome/free-solid-svg-icons';
import './AboutUs.css';

const AboutUs: React.FC = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const stats = [
    { icon: faUserGraduate, number: '50,000+', label: 'Active Students', color: '#1976d2' },
    { icon: faAward,        number: '95%',     label: 'Success Rate',    color: '#2e7d32' },
    { icon: faBook,         number: '1,000+',  label: 'Practice Tests',  color: '#e65100' },
    { icon: faChalkboardTeacher, number: '100+', label: 'Expert Instructors', color: '#8e24aa' },
  ];

  const features = [
    { icon: faGraduationCap, title: 'Expert-Led Learning',      desc: 'Courses designed by typing experts with years of government exam preparation experience.', color: '#1976d2' },
    { icon: faLaptopCode,    title: 'Comprehensive Practice',   desc: 'Vast library of typing tests, practice materials, and exam-specific resources.', color: '#2e7d32' },
    { icon: faChartLine,     title: 'Track Your Progress',      desc: 'Monitor improvement with detailed analytics and real-time performance tracking.', color: '#e65100' },
    { icon: faUsers,         title: 'Community Support',        desc: 'Join thousands of learners and get guidance from experienced mentors.', color: '#8e24aa' },
    { icon: faCertificate,   title: 'Earn Certificates',        desc: 'Get recognized certificates to showcase your typing proficiency to employers.', color: '#1976d2' },
    { icon: faClock,         title: '24/7 Access',              desc: 'Practice anytime, anywhere on our fast, mobile-friendly platform.', color: '#2e7d32' },
  ];

  const exams = [
    { icon: faKeyboard,       title: 'SSC Exams',      items: ['SSC CGL', 'SSC CHSL', 'SSC MTS'],              color: '#1976d2' },
    { icon: faFileAlt,        title: 'Railway Exams',  items: ['RRB NTPC', 'RRB Group D', 'RRB JE'],           color: '#2e7d32' },
    { icon: faPenToSquare,    title: 'State Exams',    items: ['Police Recruitment', 'Teacher Eligibility', 'Clerical Grade'], color: '#e65100' },
    { icon: faChalkboardTeacher, title: 'Other Exams', items: ['Bank PO / Clerk', 'Insurance Sector', 'CPCT'], color: '#8e24aa' },
  ];

  const timeline = [
    { year: '2022', title: 'Founded', desc: 'TypingHub was launched with a vision to make government exam typing preparation accessible to all.', color: '#1976d2' },
    { year: '2023', title: 'Grew Fast', desc: 'Launched comprehensive exam-specific typing courses covering SSC, RRB and state exams.', color: '#2e7d32' },
    { year: '2024', title: '50K Milestone', desc: 'Crossed 50,000 active students and introduced AI-powered passage generation.', color: '#e65100' },
    { year: '2025', title: 'Pan-India', desc: 'Expanded to cover all major government exams and introduced weekly typing competitions.', color: '#8e24aa' },
  ];

  const recognitions = [
    { icon: faAward,     title: 'Best Ed-Tech Platform', desc: 'Awarded for excellence in online typing education — 2023.', color: '#1976d2' },
    { icon: faHandshake, title: 'Government Partner',    desc: 'Official partner for state-level typing certification programs.', color: '#2e7d32' },
    { icon: faGlobe,     title: 'Pan-India Presence',    desc: 'Trusted by institutes and coaching centres across 20+ states.', color: '#e65100' },
    { icon: faStar,      title: '4.8★ Rated',            desc: 'Rated 4.8 out of 5 by over 10,000 students on various platforms.', color: '#8e24aa' },
  ];

  return (
    <div id="about-us-page">
      <Helmet>
        <title>About Us — TypingHub | India's Typing Test Platform for Govt Exams</title>
        <meta name="description" content="Learn about TypingHub — India's trusted typing practice platform for SSC, RRB, Police and government exams. 50,000+ students, 95% success rate. Our mission is to make typing mastery accessible to all." />
        <meta name="keywords" content="TypingHub about us, typing test platform India, SSC typing platform, RRB typing practice, government exam typing preparation, TypingHub mission" />
        <link rel="canonical" href="https://typinghub.in/about-us" />
        <meta property="og:title" content="About Us — TypingHub | India's Typing Test Platform for Govt Exams" />
        <meta property="og:description" content="50,000+ students trust TypingHub for SSC, RRB, Police and government typing exam preparation." />
        <meta property="og:url" content="https://typinghub.in/about-us" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          "name": "TypingHub",
          "alternateName": "TypingHub.in",
          "url": "https://typinghub.in",
          "logo": {
            "@type": "ImageObject",
            "url": "https://typinghub.in/images/Main_LOGO.webp",
            "width": 300,
            "height": 300
          },
          "description": "India's leading typing practice platform for government exam aspirants. Free SSC, RRB, Police and other government typing tests.",
          "foundingDate": "2022",
          "areaServed": "IN",
          "knowsAbout": ["Typing Tests", "SSC CGL", "SSC CHSL", "RRB NTPC", "Government Exams", "Hindi Typing", "English Typing"],
          "sameAs": ["https://www.instagram.com/typinghub.in/?hl=en"],
          "contactPoint": {
            "@type": "ContactPoint",
            "url": "https://typinghub.in/contact-us",
            "contactType": "customer service",
            "areaServed": "IN",
            "availableLanguage": ["English", "Hindi"]
          },
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": "4.8",
            "ratingCount": "10000",
            "bestRating": "5"
          }
        })}</script>
      </Helmet>

      {/* ── Hero ── */}
      <section className="au-hero">
        <div className="au-hero-inner">
          <h1>About Us</h1>
          <p>Empowering students across India to master typing and crack government exams with confidence.</p>
        </div>
      </section>

      {/* ── Mission & Vision ── */}
      <section className="au-section">
        <h2 className="au-section-title">Our Mission &amp; Vision</h2>
        <div className="au-two-col">
          <div className="au-card au-mv-card">
            <div className="au-card-icon" style={{ background: '#1976d2' }}>
              <FontAwesomeIcon icon={faBullseye} />
            </div>
            <h3>Our Mission</h3>
            <p>To provide high-quality, accessible typing education and practice that helps students excel in government exams and professional careers. We are committed to making typing mastery achievable for everyone through innovative learning methods and comprehensive practice materials.</p>
          </div>
          <div className="au-card au-mv-card">
            <div className="au-card-icon" style={{ background: '#8e24aa' }}>
              <FontAwesomeIcon icon={faEye} />
            </div>
            <h3>Our Vision</h3>
            <p>To become India's leading platform for typing education and exam preparation — known for our commitment to student success, innovative learning methods, and comprehensive resources. We aim to help millions of students achieve their career goals.</p>
          </div>
        </div>
      </section>

      {/* ── Our Story ── */}
      <section className="au-section">
        <h2 className="au-section-title">Behind TypingHub: Our Story</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', textAlign: 'left', padding: '4px 0' }}>
          <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.6', color: 'var(--gov-subtext, #475569)' }}>
            TypingHub was born out of first-hand experience with the challenges Indian government exam aspirants face. During preparations for exams like SSC CGL, CHSL, and state police enrollments, we realized that while written exams have excellent online platforms, typing test preparation remained neglected. Aspirants were forced to practice on basic text editors or outdated offline software that failed to simulate real-world exam conditions, such as exact keystroke requirements (e.g., 2000 key depressions), backspace locks, and strict time penalties.
          </p>
          <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.6', color: 'var(--gov-subtext, #475569)' }}>
            Seeing students miss their dream jobs simply because they were surprised by the interface on exam day sparked our mission. We set out to build a platform that matches the exact exam layouts of leading testing boards (SSC, Railways, High Courts). Today, TypingHub stands as a dedicated platform helping students across India overcome hand fatigue, track accuracy metrics, and build the precision required to crack their exams with zero stress.
          </p>
        </div>
      </section>

      {/* ── Why Choose ── */}
      <section className="au-section">
        <h2 className="au-section-title">Why Choose TypingHub?</h2>
        <div className="au-three-col">
          {features.map((f, i) => (
            <div className="au-card au-feature-card" key={i} style={{ borderLeftColor: f.color }}>
              <div className="au-card-icon" style={{ background: f.color }}>
                <FontAwesomeIcon icon={f.icon} />
              </div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Exam Coverage ── */}
      <section className="au-section">
        <h2 className="au-section-title">Exam Coverage</h2>
        <div className="au-four-col">
          {exams.map((e, i) => (
            <div className="au-card au-exam-card" key={i} style={{ borderTopColor: e.color }}>
              <div className="au-exam-card-header">
                <div className="au-card-icon" style={{ background: e.color }}>
                  <FontAwesomeIcon icon={e.icon} />
                </div>
                <h3>{e.title}</h3>
              </div>
              <ol className="au-numbered-list">
                {e.items.map((item, j) => <li key={j}>{item}</li>)}
              </ol>
            </div>
          ))}
        </div>
      </section>

      {/* ── Our Journey ── */}
      <section className="au-section">
        <h2 className="au-section-title">Our Journey</h2>
        <div className="au-timeline">
          {timeline.map((t, i) => (
            <div className={`au-tl-item ${i % 2 === 0 ? 'au-tl-left' : 'au-tl-right'}`} key={i}>
              <div className="au-tl-dot" style={{ background: t.color }}></div>
              <div className="au-tl-card">
                <div className="au-tl-year" style={{ color: t.color }}>
                  <FontAwesomeIcon icon={faCalendarAlt} /> {t.year}
                </div>
                <h3>{t.title}</h3>
                <p>{t.desc}</p>
              </div>
            </div>
          ))}
          <div className="au-tl-line"></div>
        </div>
      </section>

      {/* ── Recognition ── */}
      <section className="au-section">
        <h2 className="au-section-title">Recognition &amp; Partnerships</h2>
        <div className="au-four-col">
          {recognitions.map((r, i) => (
            <div className="au-card" key={i}>
              <div className="au-card-icon" style={{ background: r.color }}>
                <FontAwesomeIcon icon={r.icon} />
              </div>
              <h3>{r.title}</h3>
              <p>{r.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="au-section au-cta-section">
        <div className="au-cta-inner">
          <h2 className="au-section-title">Ready to Start Your Journey?</h2>
          <p className="au-cta-desc">Join thousands of successful students who have achieved their goals with TypingHub.</p>
          <div className="au-cta-btns">
            <Link to="/typing-test" className="au-cta-btn-primary">
              Start Free Practice <FontAwesomeIcon icon={faArrowRight} />
            </Link>
            <Link to="/typing-course" className="au-cta-btn-secondary">
              Explore Courses <FontAwesomeIcon icon={faGraduationCap} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutUs;
