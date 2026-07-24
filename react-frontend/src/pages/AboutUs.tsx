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
  faAward,
  faBook,
  faKeyboard,
  faPenToSquare,
  faChalkboardTeacher,
  faUserGraduate,
  faStar,
  faCalendarAlt,
  faInfoCircle,
  faLightbulb,
  faRocket,
  faHandshake,
  faGlobe,
  faShieldHalved,
  faHeadset,
  faBolt,
  faLayerGroup,
  faDisplay,
  faTrain,
  faGavel,
  faShieldAlt
} from '@fortawesome/free-solid-svg-icons';
import './AboutUs.css';

const AboutUs: React.FC = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const topAnnouncements = [
    { icon: faGlobe, text: 'Serving Aspirants Across All 28 States & UTs' },
    { icon: faDisplay, text: '100% Real TCS iON & NTA Exam Layout Simulators' },
    { icon: faCertificate, text: 'Official ISO-Compliant QR Verified Certificates' },
    { icon: faHeadset, text: '24/7 Dedicated Mentorship & Support' }
  ];

  const stats = [
    { icon: faUserGraduate,     number: '50,000+', label: 'Active Aspirants',    color: '#1976d2' },
    { icon: faAward,            number: '95%',     label: 'Qualification Rate',  color: '#2e7d32' },
    { icon: faBook,             number: '1,000+',  label: 'Practice Passages',   color: '#e65100' },
    { icon: faChalkboardTeacher, number: '100+',    label: 'Exam Layout Formats', color: '#8e24aa' },
  ];

  const features = [
    { icon: faGraduationCap, title: 'Expert-Led Learning', desc: 'Courses designed by typing experts with years of government exam preparation experience.', color: '#1976d2' },
    { icon: faLaptopCode,    title: 'Comprehensive Practice', desc: 'Vast library of typing tests, practice materials, and exam-specific resources.', color: '#2e7d32' },
    { icon: faChartLine,     title: 'Track Your Progress', desc: 'Monitor improvement with detailed analytics and real-time performance tracking.', color: '#e65100' },
    { icon: faUsers,         title: 'Community Support', desc: 'Join thousands of learners and get guidance from experienced mentors.', color: '#8e24aa' },
    { icon: faCertificate,   title: 'Earn Certificates', desc: 'Get recognized certificates to showcase your typing proficiency to employers.', color: '#1976d2' },
    { icon: faClock,         title: '24/7 Access', desc: 'Practice anytime, anywhere on our fast, mobile-friendly platform.', color: '#2e7d32' },
  ];

  const learningPillars = [
    {
      icon: faKeyboard,
      title: 'English Touch Typing Masterclass',
      tag: 'Foundation Speed',
      desc: 'Master home-row muscle memory, key reach formulas, and zero-look typing to achieve 40+ WPM easily.',
      color: '#1976d2'
    },
    {
      icon: faPenToSquare,
      title: 'Hindi Krutidev & Mangal Remington',
      tag: 'Font Specialization',
      desc: 'Comprehensive coverage of Krutidev 010 and Mangal Inscript/Remington layouts used in state exams.',
      color: '#e65100'
    },
    {
      icon: faBolt,
      title: 'SSC DEST & CHSL 2000-Depression Drills',
      tag: 'Exam Engine Replica',
      desc: 'Timed 15-minute exam tests matching TCS iON backspace rules, key depression counters, and mistake scoring.',
      color: '#2e7d32'
    },
    {
      icon: faCertificate,
      title: 'Government Certificate Validation',
      tag: 'QR Credentials',
      desc: 'Earn shareable typing certificates with unique verification IDs valid for job applications.',
      color: '#8e24aa'
    }
  ];

  const examBenchmarks = [
    {
      icon: faGraduationCap,
      title: 'SSC CGL DEST & CHSL Standards',
      tag: 'SSC Benchmark',
      desc: 'Simulates exact 2000 key depressions in 15 minutes with TCS iON backspace rules and Net WPM evaluation.',
      color: '#1976d2'
    },
    {
      icon: faTrain,
      title: 'RRB NTPC & Railway Typing Rules',
      tag: 'Railway Standard',
      desc: '30 WPM (English) & 25 WPM (Hindi) timed 10-minute tests matching Railway Recruitment Board guidelines.',
      color: '#2e7d32'
    },
    {
      icon: faGavel,
      title: 'High Court & Judicial Typing',
      tag: 'Legal Benchmark',
      desc: 'Specialized passages containing real legal terminology, court judgements, and strict accuracy evaluation.',
      color: '#8e24aa'
    },
    {
      icon: faShieldAlt,
      title: 'State Police & CPCT Exam Standards',
      tag: 'State Benchmark',
      desc: 'Krutidev 010 & Mangal Remington font coverage for UP Police, MP CPCT, Bihar Clerical, and State PSC tests.',
      color: '#e65100'
    }
  ];

  const timeline = [
    { year: '2022', title: 'Founded', desc: 'TypingHub was launched with a vision to make government exam typing preparation accessible to all.', color: '#1976d2' },
    { year: '2023', title: 'Grew Fast', desc: 'Launched comprehensive exam-specific typing courses covering SSC, RRB and state exams.', color: '#2e7d32' },
    { year: '2024', title: '50K Milestone', desc: 'Crossed 50,000 active students and introduced real-time exam layout simulators.', color: '#e65100' },
    { year: '2025', title: 'Pan-India Platform', desc: 'Expanded to cover all major government exams and introduced weekly typing competitions.', color: '#8e24aa' },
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
        <title>About Us — TypingHub | India's #1 Typing Test Platform for Govt Exams</title>
        <meta name="description" content="Discover TypingHub — India's premier typing learning and exam practice portal. Trusted by 50,000+ aspirants for SSC CGL, CHSL, RRB NTPC, State Police and High Court typing tests." />
        <meta name="keywords" content="TypingHub about us, government typing exam platform, SSC DEST practice, RRB NTPC typing, Hindi Krutidev Mangal typing" />
        <link rel="canonical" href="https://typinghub.in/about-us" />
      </Helmet>

      {/* ── TypeGear-Style Pan-India Announcement Bar ── */}
      <div className="au-top-bar">
        <div className="au-top-bar-inner">
          {topAnnouncements.map((ann, i) => (
            <div key={i} className="au-top-ann-item">
              <FontAwesomeIcon icon={ann.icon} className="au-top-ann-icon" />
              <span>{ann.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Hero Section ── */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="au-hero-badge">
            <FontAwesomeIcon icon={faShieldHalved} /> India's Premier Govt Exam Typing Portal
          </div>
          <h1>Empowering India's Government Exam Aspirants</h1>
          <p>India's most trusted typing practice &amp; learning ecosystem designed specifically for SSC CGL, CHSL, RRB NTPC, State Police, and High Court typing tests.</p>
        </div>
      </section>

      {/* ── Quick Stats Grid ── */}
      <section className="au-stats-section">
        <div className="au-stats-grid">
          {stats.map((s, i) => (
            <div key={i} className="au-stat-card">
              <div className="au-stat-icon" style={{ background: s.color }}>
                <FontAwesomeIcon icon={s.icon} />
              </div>
              <div className="au-stat-info">
                <span className="au-stat-num">{s.number}</span>
                <span className="au-stat-lbl">{s.label}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Mission & Vision ── */}
      <section className="au-section">
        <h2 className="section-title">
          <FontAwesomeIcon icon={faBullseye} className="title-icon" style={{ color: '#1e3a8a' }} />
          Our Mission &amp; Vision
        </h2>
        <div className="au-two-col mv-section-grid">
          <div className="au-card au-mv-card mission">
            <div className="au-card-icon" style={{ background: '#1976d2' }}>
              <FontAwesomeIcon icon={faBullseye} />
            </div>
            <h3>Our Mission</h3>
            <p className="mv-main-desc">To provide high-quality, accessible typing education and practice that helps students excel in government exams and professional careers.</p>
            <ul className="mv-highlights">
              <li>
                <span className="mv-dot" style={{ background: '#1976d2' }}></span>
                <span><strong>Aspirant-Centric Practice:</strong> Tailoring drills to actual exam board rules.</span>
              </li>
              <li>
                <span className="mv-dot" style={{ background: '#1976d2' }}></span>
                <span><strong>Speed &amp; Accuracy Focus:</strong> Building correct muscle memory.</span>
              </li>
              <li>
                <span className="mv-dot" style={{ background: '#1976d2' }}></span>
                <span><strong>Empowering Careers:</strong> Helping students secure their dream postings.</span>
              </li>
            </ul>
          </div>
          <div className="au-card au-mv-card vision">
            <div className="au-card-icon" style={{ background: '#8e24aa' }}>
              <FontAwesomeIcon icon={faEye} />
            </div>
            <h3>Our Vision</h3>
            <p className="mv-main-desc">To become India's leading platform for typing education and exam preparation — known for our commitment to student success and comprehensive resources.</p>
            <ul className="mv-highlights">
              <li>
                <span className="mv-dot" style={{ background: '#8e24aa' }}></span>
                <span><strong>Pan-India Standard:</strong> Creating the benchmark for typing simulators.</span>
              </li>
              <li>
                <span className="mv-dot" style={{ background: '#8e24aa' }}></span>
                <span><strong>Advanced Evaluation:</strong> Developing automated real-time diagnostics.</span>
              </li>
              <li>
                <span className="mv-dot" style={{ background: '#8e24aa' }}></span>
                <span><strong>Merit Enabler:</strong> Turning a typing hurdle into a confident advantage.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ── Behind TypingHub: Our Story ── */}
      <section className="au-section">
        <h2 className="section-title">
          <FontAwesomeIcon icon={faInfoCircle} className="title-icon" style={{ color: '#1e3a8a' }} />
          Behind TypingHub: Our Story
        </h2>
        <div className="au-story-body">
          <p>
            TypingHub was born out of first-hand experience with the challenges Indian government exam aspirants face. During preparations for exams like SSC CGL, CHSL, and state police enrollments, we realized that while written exams have excellent online platforms, typing test preparation remained neglected. Aspirants were forced to practice on basic text editors or outdated offline software that failed to simulate real-world exam conditions, such as exact keystroke requirements (e.g., 2000 key depressions), backspace locks, and strict time penalties.
          </p>
          <p>
            Seeing students miss their dream jobs simply because they were surprised by the interface on exam day sparked our mission. We set out to build a platform that matches the exact exam layouts of leading testing boards (SSC, Railways, High Courts). Today, TypingHub stands as a dedicated platform helping students across India overcome hand fatigue, track accuracy metrics, and build the precision required to crack their exams with zero stress.
          </p>
          
          <div className="au-story-pillars">
            <div className="au-pillar-item">
              <strong>Exact Exam Simulators</strong>
              <span>100% replica of TCS iON &amp; NTA exam screens with actual timer rules.</span>
            </div>
            <div className="au-pillar-item">
              <strong>Precision Metrics Engine</strong>
              <span>Net WPM, Gross WPM, Accuracy %, &amp; Backspace Error Breakdown.</span>
            </div>
            <div className="au-pillar-item">
              <strong>Verified Credentials</strong>
              <span>ISO-compliant QR-verifiable certificates for private &amp; govt jobs.</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Typing Learning & Practice Ecosystem ── */}
      <section className="au-section">
        <h2 className="section-title">
          <FontAwesomeIcon icon={faLayerGroup} className="title-icon" style={{ color: '#1e3a8a' }} />
          Comprehensive Typing &amp; Exam Ecosystem
        </h2>
        <div className="au-four-col">
          {learningPillars.map((lp, i) => (
            <div className="au-card au-ecosystem-card" key={i}>
              <div className="au-card-top-row">
                <div className="au-card-icon" style={{ background: lp.color }}>
                  <FontAwesomeIcon icon={lp.icon} />
                </div>
                <span className="au-eco-tag" style={{ color: lp.color, background: `${lp.color}15`, borderColor: `${lp.color}35` }}>
                  {lp.tag}
                </span>
              </div>
              <h3>{lp.title}</h3>
              <p>{lp.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Exam-Wise Target Benchmarks & Rules (Derived from ExamWiseTest) ── */}
      <section className="au-section">
        <h2 className="section-title">
          <FontAwesomeIcon icon={faShieldAlt} className="title-icon" style={{ color: '#1e3a8a' }} />
          Supported Exam Typing Standards
        </h2>
        <div className="au-four-col">
          {examBenchmarks.map((eb, i) => (
            <div className="au-card au-ecosystem-card" key={i}>
              <div className="au-card-top-row">
                <div className="au-card-icon" style={{ background: eb.color }}>
                  <FontAwesomeIcon icon={eb.icon} />
                </div>
                <span className="au-eco-tag" style={{ color: eb.color, background: `${eb.color}15`, borderColor: `${eb.color}35` }}>
                  {eb.tag}
                </span>
              </div>
              <h3>{eb.title}</h3>
              <p>{eb.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── PRESERVED SECTION 1: WHY CHOOSE TYPINGHUB? ── */}
      <section className="au-section">
        <h2 className="section-title">
          <FontAwesomeIcon icon={faLightbulb} className="title-icon" style={{ color: '#1e3a8a' }} />
          Why Choose TypingHub?
        </h2>
        <div className="au-three-col">
          {features.map((f, i) => (
            <div className="au-card au-feature-card" key={i}>
              <div className="au-card-icon" style={{ background: f.color }}>
                <FontAwesomeIcon icon={f.icon} />
              </div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── PRESERVED SECTION 2: OUR JOURNEY ── */}
      <section className="au-section">
        <h2 className="section-title">
          <FontAwesomeIcon icon={faRocket} className="title-icon" style={{ color: '#1e3a8a' }} />
          Our Journey
        </h2>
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

      {/* ── PRESERVED SECTION 3: RECOGNITION & PARTNERSHIPS ── */}
      <section className="au-section">
        <h2 className="section-title">
          <FontAwesomeIcon icon={faAward} className="title-icon" style={{ color: '#1e3a8a' }} />
          Recognition &amp; Partnerships
        </h2>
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

      {/* ── PRESERVED SECTION 4: READY TO START YOUR GOVT EXAM PREPARATION? ── */}
      <section className="au-section au-cta-section">
        <div className="au-cta-inner">
          <h2 className="section-title" style={{ justifyContent: 'center', margin: '0 0 6px' }}>Ready to Start Your Govt Exam Preparation?</h2>
          <p className="au-cta-desc">Join over 50,000 students achieving high speed, zero errors, and verified typing certificates on TypingHub.</p>
          <div className="au-cta-btns">
            <Link to="/live-typing-test" className="au-cta-btn-primary">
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
