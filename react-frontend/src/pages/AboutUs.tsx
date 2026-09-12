import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBullseye,
  faCheckCircle,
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
  faInfoCircle,
  faLightbulb,
  faRocket,
  faHandshake,
  faGlobe,
  faHeadset,
  faBolt,
  faLayerGroup,
  faDisplay,
  faTrain,
  faGavel,
  faShieldAlt
} from '@fortawesome/free-solid-svg-icons';
import '../styles/th-system.css';
import '../styles/th-doc.css';

const AboutUs: React.FC = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  // Short enough to sit on one line; each carries its own colour.
  const topAnnouncements = [
    { icon: faGlobe, text: 'SSC, Railway, Police & Courts', tone: 'is-blue' },
    { icon: faDisplay, text: 'Exam-pattern mock layouts', tone: 'is-green' },
    { icon: faCertificate, text: 'QR verified certificates', tone: 'is-orange' },
    { icon: faHeadset, text: 'Practice any time', tone: 'is-purple' }
  ];

  const stats = [
    { icon: faUserGraduate, number: '20+', label: 'Exam patterns covered', family: 'blue' },
    { icon: faAward, number: '95%+', label: 'Exam accuracy target', family: 'green' },
    { icon: faBook, number: '30', label: 'Typing course levels', family: 'orange' },
    { icon: faChalkboardTeacher, number: 'Free', label: 'Unlimited mock practice', family: 'purple' },
  ];

  const features = [
    { icon: faGraduationCap, title: 'Expert-Led Learning', desc: 'Courses designed by typing experts with years of government exam preparation experience.', family: 'blue' },
    { icon: faLaptopCode, title: 'Comprehensive Practice', desc: 'Vast library of typing tests, practice materials, and exam-specific resources.', family: 'green' },
    { icon: faChartLine, title: 'Track Your Progress', desc: 'Monitor improvement with detailed analytics and real-time performance tracking.', family: 'orange' },
    { icon: faUsers, title: 'Candidate Support', desc: 'Email, Telegram and WhatsApp support for test, course and certificate questions.', family: 'purple' },
    { icon: faCertificate, title: 'Earn Certificates', desc: 'Get recognized certificates to showcase your typing proficiency to employers.', family: 'blue' },
    { icon: faClock, title: '24/7 Access', desc: 'Practice anytime, anywhere on our fast, mobile-friendly platform.', family: 'green' },
  ];

  const learningPillars = [
    {
      icon: faKeyboard,
      title: 'English Touch Typing Masterclass',
      tag: 'Foundation Speed',
      desc: 'Master home-row muscle memory, key reach formulas, and zero-look typing to achieve 40+ WPM easily.',
      family: 'blue'
    },
    {
      icon: faPenToSquare,
      title: 'Hindi Krutidev & Mangal Remington',
      tag: 'Font Specialization',
      desc: 'Comprehensive coverage of Krutidev 010 and Mangal Inscript/Remington layouts used in state exams.',
      family: 'orange'
    },
    {
      icon: faBolt,
      title: 'SSC DEST & CHSL 2000-Depression Drills',
      tag: 'Exam Engine Replica',
      desc: 'Timed 15-minute exam tests matching TCS iON backspace rules, key depression counters, and mistake scoring.',
      family: 'green'
    },
    {
      icon: faCertificate,
      title: 'Government Certificate Validation',
      tag: 'QR Credentials',
      desc: 'Earn shareable typing certificates with unique verification IDs valid for job applications.',
      family: 'purple'
    }
  ];

  const examBenchmarks = [
    {
      icon: faGraduationCap,
      title: 'SSC CGL DEST & CHSL Standards',
      tag: 'SSC Benchmark',
      desc: 'Simulates exact 2000 key depressions in 15 minutes with TCS iON backspace rules and Net WPM evaluation.',
      family: 'blue'
    },
    {
      icon: faTrain,
      title: 'RRB NTPC & Railway Typing Rules',
      tag: 'Railway Standard',
      desc: '30 WPM (English) & 25 WPM (Hindi) timed 10-minute tests matching Railway Recruitment Board guidelines.',
      family: 'green'
    },
    {
      icon: faGavel,
      title: 'High Court & Judicial Typing',
      tag: 'Legal Benchmark',
      desc: 'Specialized passages containing real legal terminology, court judgements, and strict accuracy evaluation.',
      family: 'purple'
    },
    {
      icon: faShieldAlt,
      title: 'State Police & CPCT Exam Standards',
      tag: 'State Benchmark',
      desc: 'Krutidev 010 & Mangal Remington font coverage for UP Police, MP CPCT, Bihar Clerical, and State PSC tests.',
      family: 'orange'
    }
  ];

  const timeline = [
    { year: '2023', title: 'Founded', desc: 'TypingHub was launched with a vision to make government exam typing preparation accessible to all.', family: 'blue' },
    { year: '2024', title: 'Grew Fast', desc: 'Launched comprehensive exam-specific typing courses covering SSC, RRB and state exams.', family: 'green' },
    { year: '2025', title: 'Exam layout simulators', desc: 'Added exam-pattern timers, fonts and scoring so mocks follow SSC, RRB and court rules.', family: 'orange' },
    { year: '2026', title: 'Pan-India Platform', desc: 'Expanded to cover all major government exams and introduced weekly typing competitions.', family: 'purple' },
  ];

  const recognitions = [
    { icon: faAward, title: 'Exam-pattern scoring', desc: 'Mocks follow published speed, duration and error rules for each exam we cover.', family: 'blue' },
    { icon: faHandshake, title: 'Independent practice site', desc: 'TypingHub is not affiliated with SSC, RRB or any government body. We only provide practice.', family: 'green' },
    { icon: faGlobe, title: 'Hindi and English', desc: 'English QWERTY plus Hindi Krutidev 010 and Mangal Inscript / Remington layouts.', family: 'orange' },
    { icon: faStar, title: 'QR certificates', desc: 'Speed certificates include a unique ID that anyone can verify on this website.', family: 'purple' },
  ];

  return (
    <div id="about-us-page" className="th-scope th-doc">
      <Helmet>
        <title>About Us — TypingHub | Govt exam typing practice</title>
        <meta name="description" content="TypingHub is an independent typing practice site for SSC CGL, CHSL, RRB NTPC, police and court exams, with exam-pattern mocks and QR-verified certificates." />
        <meta name="keywords" content="TypingHub about us, government typing exam platform, SSC DEST practice, RRB NTPC typing, Hindi Krutidev Mangal typing" />
        <link rel="canonical" href="https://typinghub.in/about-us" />
      </Helmet>

      {/* 1. Page header */}
      <section className="doc-section doc-head is-centered">
        <h1>Empowering India&apos;s Government Exam Aspirants</h1>
        <p className="doc-head-lead">
          Typing practice built for SSC CGL, CHSL, RRB NTPC, police and court exams —
          exam-pattern mocks, Hindi and English layouts, and QR-verified certificates.
        </p>
        <div className="doc-meta is-compact">
          {topAnnouncements.map((ann, i) => (
            <span className={`doc-meta-pill ${ann.tone}`} key={i}>
              <FontAwesomeIcon icon={ann.icon} aria-hidden="true" /> {ann.text}
            </span>
          ))}
        </div>
      </section>

      {/* 2. Mission & vision — the purpose comes first on an About page */}
      <section className="doc-section" aria-labelledby="au-mv-heading">
        <h2 className="home-section-heading" id="au-mv-heading">
          <FontAwesomeIcon icon={faBullseye} className="home-section-icon" aria-hidden="true" />
          Our Mission &amp; Vision
        </h2>
        <p className="home-section-subtext">
          What we are building, and where it is going.
        </p>

        <div className="th-grid doc-grid-2">
          <div className="doc-statement blue">
            <div className="doc-statement-head">
              <span className="th-icon" aria-hidden="true">
                <FontAwesomeIcon icon={faBullseye} />
              </span>
              <div>
                <span className="doc-statement-eyebrow">Mission</span>
                <h3>Make exam-grade typing practice available to everyone</h3>
              </div>
            </div>
            <p className="doc-statement-lead">
              To provide high-quality, accessible typing education and practice that helps students
              excel in government exams and professional careers.
            </p>
            <ul className="doc-statement-points">
              <li>
                <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
                <span><strong>Aspirant-Centric Practice:</strong> Tailoring drills to actual exam board rules.</span>
              </li>
              <li>
                <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
                <span><strong>Speed &amp; Accuracy Focus:</strong> Building correct muscle memory.</span>
              </li>
              <li>
                <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
                <span><strong>Empowering Careers:</strong> Helping students secure their dream postings.</span>
              </li>
            </ul>
          </div>

          <div className="doc-statement purple">
            <div className="doc-statement-head">
              <span className="th-icon" aria-hidden="true">
                <FontAwesomeIcon icon={faEye} />
              </span>
              <div>
                <span className="doc-statement-eyebrow">Vision</span>
                <h3>Become the benchmark for typing preparation in India</h3>
              </div>
            </div>
            <p className="doc-statement-lead">
              To become India&apos;s leading platform for typing education and exam preparation —
              known for our commitment to student success and comprehensive resources.
            </p>
            <ul className="doc-statement-points">
              <li>
                <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
                <span><strong>Pan-India Standard:</strong> Creating the benchmark for typing simulators.</span>
              </li>
              <li>
                <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
                <span><strong>Advanced Evaluation:</strong> Developing automated real-time diagnostics.</span>
              </li>
              <li>
                <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
                <span><strong>Merit Enabler:</strong> Turning a typing hurdle into a confident advantage.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 3. Origin story — the prose now sits in its own panel, not loose text */}
      <section className="doc-section" aria-labelledby="au-story-heading">
        <h2 className="home-section-heading" id="au-story-heading">
          <FontAwesomeIcon icon={faInfoCircle} className="home-section-icon" aria-hidden="true" />
          Behind TypingHub: Our Story
        </h2>
        <p className="home-section-subtext">
          Why the platform was built, in our own words.
        </p>

        <div className="doc-story">
          <p>
            TypingHub was born out of first-hand experience with the challenges Indian government
            exam aspirants face. During preparations for exams like SSC CGL, CHSL, and state police
            enrollments, we realized that while written exams have excellent online platforms, typing
            test preparation remained neglected. Aspirants were forced to practice on basic text
            editors or outdated offline software that failed to simulate real-world exam conditions,
            such as exact keystroke requirements (e.g., 2000 key depressions), backspace locks, and
            strict time penalties.
          </p>
          <p>
            Seeing students miss their dream jobs simply because they were surprised by the interface
            on exam day sparked our mission. We set out to build a platform that matches the exact
            exam layouts of leading testing boards (SSC, Railways, High Courts). Today, TypingHub
            stands as a dedicated platform helping students across India overcome hand fatigue, track
            accuracy metrics, and build the precision required to crack their exams with zero stress.
          </p>
        </div>

        <div className="th-grid doc-grid-3">
          <div className="th-card th-card--accent blue">
            <h3>Exact Exam Simulators</h3>
            <p>100% replica of TCS iON &amp; NTA exam screens with actual timer rules.</p>
          </div>
          <div className="th-card th-card--accent green">
            <h3>Precision Metrics Engine</h3>
            <p>Net WPM, Gross WPM, Accuracy %, &amp; Backspace Error Breakdown.</p>
          </div>
          <div className="th-card th-card--accent orange">
            <h3>Verified Credentials</h3>
            <p>ISO-compliant QR-verifiable certificates for private &amp; govt jobs.</p>
          </div>
        </div>
      </section>

      {/* 4. Journey — the story continued, as a year tree */}
      <section className="doc-section" aria-labelledby="au-journey-heading">
        <h2 className="home-section-heading" id="au-journey-heading">
          <FontAwesomeIcon icon={faRocket} className="home-section-icon" aria-hidden="true" />
          Our Journey
        </h2>
        <p className="home-section-subtext">
          From a single idea to a pan-India typing platform.
        </p>

        <ol className="doc-tree">
          {timeline.map((t, i) => (
            <li className={`doc-tree-item ${t.family}`} key={i}>
              <span className="doc-tree-year">{t.year}</span>
              <h3>{t.title}</h3>
              <p>{t.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 5. Where the platform stands today */}
      <section className="doc-section" aria-labelledby="au-stats-heading">
        <h2 className="home-section-heading" id="au-stats-heading">
          <FontAwesomeIcon icon={faChartLine} className="home-section-icon" aria-hidden="true" />
          TypingHub in Numbers
        </h2>
        <p className="home-section-subtext">
          Where the platform stands today across India.
        </p>

        <div className="th-grid doc-grid-4">
          {stats.map((st, i) => (
            <div className={`th-card th-card--accent ${st.family}`} key={i}>
              <div className="th-icon">
                <FontAwesomeIcon icon={st.icon} aria-hidden="true" />
              </div>
              <span className="doc-stat-num">{st.number}</span>
              <h3>{st.label}</h3>
            </div>
          ))}
        </div>
      </section>

      {/* 6. What the platform offers */}
      <section className="doc-section" aria-labelledby="au-eco-heading">
        <h2 className="home-section-heading" id="au-eco-heading">
          <FontAwesomeIcon icon={faLayerGroup} className="home-section-icon" aria-hidden="true" />
          Comprehensive Typing &amp; Exam Ecosystem
        </h2>
        <p className="home-section-subtext">
          The four tracks the platform is built around.
        </p>

        <div className="th-grid doc-grid-4">
          {learningPillars.map((lp, i) => (
            <div className={`th-card th-card--accent ${lp.family}`} key={i}>
              <div className="th-icon">
                <FontAwesomeIcon icon={lp.icon} aria-hidden="true" />
              </div>
              <h3>{lp.title}</h3>
              <p>{lp.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Coverage */}
      <section className="doc-section" aria-labelledby="au-bench-heading">
        <h2 className="home-section-heading" id="au-bench-heading">
          <FontAwesomeIcon icon={faShieldAlt} className="home-section-icon" aria-hidden="true" />
          Supported Exam Typing Standards
        </h2>
        <p className="home-section-subtext">
          Every simulator matches the rules of the board it is built for.
        </p>

        <div className="th-grid doc-grid-4">
          {examBenchmarks.map((eb, i) => (
            <div className={`th-card th-card--accent ${eb.family}`} key={i}>
              <div className="th-icon">
                <FontAwesomeIcon icon={eb.icon} aria-hidden="true" />
              </div>
              <h3>{eb.title}</h3>
              <p>{eb.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Differentiators */}
      <section className="doc-section" aria-labelledby="au-why-heading">
        <h2 className="home-section-heading" id="au-why-heading">
          <FontAwesomeIcon icon={faLightbulb} className="home-section-icon" aria-hidden="true" />
          Why Choose TypingHub?
        </h2>
        <p className="home-section-subtext">
          Six reasons aspirants keep coming back.
        </p>

        <div className="th-grid doc-grid-3">
          {features.map((f, i) => (
            <div className={`th-card th-card--accent ${f.family}`} key={i}>
              <div className="th-icon">
                <FontAwesomeIcon icon={f.icon} aria-hidden="true" />
              </div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 9. Credibility */}
      <section className="doc-section" aria-labelledby="au-reco-heading">
        <h2 className="home-section-heading" id="au-reco-heading">
          <FontAwesomeIcon icon={faAward} className="home-section-icon" aria-hidden="true" />
          Recognition &amp; Partnerships
        </h2>
        <p className="home-section-subtext">
          Where the platform has been recognised.
        </p>

        <div className="th-grid doc-grid-4">
          {recognitions.map((r, i) => (
            <div className={`th-card th-card--accent ${r.family}`} key={i}>
              <div className="th-icon">
                <FontAwesomeIcon icon={r.icon} aria-hidden="true" />
              </div>
              <h3>{r.title}</h3>
              <p>{r.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 10. Hand-off */}
      <section className="doc-section doc-strip" aria-labelledby="au-cta-heading">
        <div className="doc-strip-icon" aria-hidden="true">
          <FontAwesomeIcon icon={faGraduationCap} />
        </div>
        <div className="doc-strip-copy">
          <span className="doc-strip-eyebrow">Get started</span>
          <h2 id="au-cta-heading">Ready to start your govt exam preparation?</h2>
          <p>
            Practice exam-pattern mocks, build speed and accuracy, and download a QR-verified
            typing certificate when you qualify the free certificate test.
          </p>
        </div>
        <div className="doc-strip-actions">
          <Link to="/live-typing-test" className="th-btn th-btn--sm th-btn--primary">
            Start Free Practice
            <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
          </Link>
          <Link to="/typing-course" className="th-btn th-btn--sm th-btn--secondary">
            Explore Courses
            <FontAwesomeIcon icon={faGraduationCap} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default AboutUs;
