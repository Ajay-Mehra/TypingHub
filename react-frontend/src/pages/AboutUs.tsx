import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faBook,
  faCalendarAlt,
  faChartLine,
  faChevronRight,
  faClock,
  faGraduationCap,
  faHeadset,
  faInfoCircle,
  faKeyboard,
  faLaptopCode,
  faLayerGroup,
  faMapMarkerAlt,
  faQrcode,
  faRupeeSign,
  faShieldAlt
} from '@fortawesome/free-solid-svg-icons';
import '../styles/th-system.css';
import './AboutUs.css';
import TrustExploreLinks from '../components/common/TrustExploreLinks';
import AdSlot from '../components/common/AdSlot';

const REVIEWED_ON = '1 October 2026';
const REVIEWED_ISO = '2026-10-01';

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'AboutPage',
      '@id': 'https://typinghub.in/about-us#page',
      url: 'https://typinghub.in/about-us',
      name: 'About TypingHub',
      description: 'Independent typing practice site for SSC CGL, CHSL, RRB NTPC, police and court exams, with exam-pattern mocks and QR-verified certificates.',
      inLanguage: 'en-IN',
      dateModified: REVIEWED_ISO,
      isPartOf: { '@id': 'https://typinghub.in/#website' },
      about: { '@id': 'https://typinghub.in/#organization' },
      mainEntity: { '@id': 'https://typinghub.in/#organization' }
    },
    {
      '@type': 'Organization',
      '@id': 'https://typinghub.in/#organization',
      name: 'TypingHub',
      url: 'https://typinghub.in',
      foundingDate: '2023',
      description: 'Independent typing practice website for SSC, RRB, court, police and state government typing skill tests.',
      address: { '@type': 'PostalAddress', addressLocality: 'New Delhi', addressRegion: 'Delhi', addressCountry: 'IN' },
      email: 'support@typinghub.in',
      contactPoint: [
        { '@type': 'ContactPoint', contactType: 'customer support', email: 'support@typinghub.in', availableLanguage: ['en', 'hi'] },
        { '@type': 'ContactPoint', contactType: 'billing support', email: 'payments@typinghub.in', availableLanguage: ['en', 'hi'] }
      ],
      sameAs: ['https://t.me/TypingHubOfficial']
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://typinghub.in/' },
        { '@type': 'ListItem', position: 2, name: 'About Us', item: 'https://typinghub.in/about-us' }
      ]
    }
  ]
};

const AboutUs: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // 4 Master KPI metrics (DepartmentHome style)
  const masterKpis = [
    {
      icon: faCalendarAlt,
      value: '2023',
      label: 'Platform Established',
      sub: 'Founded in New Delhi, India',
      tone: 'blue'
    },
    {
      icon: faLaptopCode,
      value: '20+',
      label: 'Active Exam Mocks',
      sub: 'SSC, RRB, Courts & Police',
      tone: 'green'
    },
    {
      icon: faKeyboard,
      value: '3 Engines',
      label: 'Hindi Font Layouts',
      sub: 'Krutidev 010, Inscript, Remington',
      tone: 'orange'
    },
    {
      icon: faRupeeSign,
      value: '100% Free',
      label: 'Universal Core Access',
      sub: 'Unlimited mocks & certificate PDFs',
      tone: 'purple'
    }
  ];


  // Technical Registry Specifications (clean icon + label + value)
  const registrySpecs = [
    { label: 'Platform Entity', val: 'Independent typing exam simulator & practice portal', icon: faLaptopCode },
    { label: 'Location', val: 'Based in New Delhi, India', icon: faMapMarkerAlt },
    { label: 'Supported Layouts', val: 'English QWERTY · Krutidev 010 · Mangal Inscript · Remington GAIL', icon: faKeyboard },
    { label: 'Target Exam Boards', val: 'Staff Selection (SSC), Railways (RRB), High Courts, Police & State PSCs', icon: faLayerGroup },
    { label: 'Affiliation Status', val: 'None. 100% Independent (Not linked to SSC, RRB or any govt body)', icon: faShieldAlt },
    { label: 'Certificate System', val: 'Free QR-verifiable typing certificates with tamper-proof verification hashes', icon: faQrcode },
    { label: 'Evaluation Engine', val: 'Gross WPM, Net WPM, KDPH and mistake deductions using published SSC/RRB rules where available; recruiting authorities apply their own evaluation', icon: faChartLine },
    { label: 'Candidate Support', val: 'We usually reply within one working day (support@typinghub.in & Telegram)', icon: faClock }
  ];

  // Evolution Roadmap Milestones
  const roadmap = [
    {
      year: '2023',
      phase: 'Phase 01 · Origin',
      title: 'Founded in New Delhi',
      desc: 'Created to provide government-exam typing practice that matches real CBT exam conditions rather than basic text notepads. Built our first authentic Krutidev 010 typing engine.'
    },
    {
      year: '2024',
      phase: 'Phase 02 · Expansion',
      title: 'Courses & Certificate Registry',
      desc: 'Introduced guided touch-typing courses, launched 20+ specialized exam mock patterns, and established the public QR-verifiable certificate registry for student qualifications.'
    },
    {
      year: '2025',
      phase: 'Phase 03 · Precision',
      title: 'Exam-Style Practice Interface',
      desc: 'Added timers, backspace rules and a multi-page text view to a practice interface modelled on common computer-based typing tests; it is not official exam software.'
    },
    {
      year: '2026',
      phase: 'Phase 04 · Scale',
      title: 'Pan-India Practice Infrastructure',
      desc: 'Expanded coverage to High Courts, State Police, and CPCT exams. Introduced TypeGear student equipment and occasional live competitions with leaderboards.'
    }
  ];

  return (
    <div id="about-us-page" className="about-page">
      <Helmet>
        <title>About Us | Independent Typing Practice for Government Exams | TypingHub</title>
        <meta
          name="description"
          content="Learn about TypingHub, an independent typing practice platform founded in New Delhi in 2023. We provide exam-pattern mocks for SSC, RRB NTPC, Court & Police tests with free QR-verified certificates."
        />
        <meta name="keywords" content="about typinghub, typing practice new delhi, ssc cgl typing test, rrb ntpc typing test, hindi typing practice, krutidev typing, mangal inscript typing, free typing certificate" />
        <link rel="canonical" href="https://typinghub.in/about-us" />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>

      {/* 0. Preserved Top Navy Strip */}
      <div className="au-strip">
        <div className="au-strip-top">
          <div className="au-strip-inner">
            <div className="au-strip-badge">
              <FontAwesomeIcon icon={faShieldAlt} className="au-strip-badge-icon" />
              <div>
                <span>Independent practice platform</span>
                <strong>About TypingHub</strong>
              </div>
            </div>
            <div className="au-strip-note">
              <FontAwesomeIcon icon={faInfoCircle} />
              <span>Not affiliated with SSC, RRB or any government body</span>
            </div>
          </div>
        </div>
      </div>

      <div className="about-content-wrapper">
        {/* 1. Hero Section (Home Hero Visual Polish + Compact Proportioned Action Buttons) */}
        <section className="about-section about-hero-section">
          <div className="about-hero-top-row">
            <nav className="about-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <FontAwesomeIcon icon={faChevronRight} className="bc-sep" />
              <span>About Us</span>
              <FontAwesomeIcon icon={faChevronRight} className="bc-sep" />
              <span className="bc-current">Platform Architecture</span>
            </nav>
            <div className="about-hero-status-pill">
              <span className="live-pulse-dot" aria-hidden="true"></span>
              <span>INDEPENDENT PRACTICE PLATFORM · SINCE 2023 · NEW DELHI, INDIA</span>
            </div>
          </div>

          <div className="about-hero-main">
            <div className="about-hero-left">
              <h1 id="au-title" className="about-hero-title">
                Independent Typing Practice for <span className="hero-title-highlight">Government Exams</span>
              </h1>
              <p className="about-hero-lead">
                TypingHub is an independent typing practice website with <strong className="hero-strong">exam-pattern mocks</strong>, detailed mistake reports, and Hindi and English layouts for SSC, Railways, High Courts, and State recruitment boards.
              </p>

              <div className="about-hero-trust-row">
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faShieldAlt} aria-hidden="true" /> Real Exam Pattern &amp; Timers
                </span>
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /> Hindi (Krutidev &amp; Mangal) &amp; English
                </span>
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faQrcode} aria-hidden="true" /> Free QR-Verified Certificates
                </span>
                <span className="trust-chip trust-chip--free">
                  100% Free Core Access
                </span>
              </div>

              {/* Proportioned Compact Action Buttons */}
              <div className="about-hero-actions">
                <Link to="/typing-test" className="about-btn about-btn-primary">
                  <FontAwesomeIcon icon={faKeyboard} />
                  <span>Start Free Mock Test</span>
                  <FontAwesomeIcon icon={faArrowRight} className="btn-arrow" />
                </Link>
                <Link to="/exam-wise-test" className="about-btn about-btn-secondary">
                  <FontAwesomeIcon icon={faLayerGroup} />
                  <span>Browse Exam Mocks</span>
                </Link>
                <Link to="/typing-course" className="about-btn about-btn-ghost">
                  <FontAwesomeIcon icon={faGraduationCap} />
                  <span>Typing Courses</span>
                </Link>
                <Link to="/contact-us" className="about-btn about-btn-outline">
                  <FontAwesomeIcon icon={faHeadset} />
                  <span>Candidate Desk</span>
                </Link>
              </div>
            </div>

            {/* Direct Large Logo without separate section box */}
            <div className="about-hero-logo-pane" aria-hidden="true">
              <img
                src="/images/Main_LOGO.webp"
                alt="TypingHub Official Logo"
                className="about-hero-large-logo"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = target.src.replace('.webp', '.png');
                }}
              />
            </div>
          </div>
        </section>

        {/* 2. Admin 4-Pillar KPI Metrics Grid */}
        <section className="about-section about-kpi-section">
          <div className="master-kpi-grid">
            {masterKpis.map((kpi, idx) => (
              <div key={idx} className={`kpi-card kpi-${kpi.tone}`}>
                <div className="kpi-icon-tile">
                  <FontAwesomeIcon icon={kpi.icon} />
                </div>
                <div className="kpi-body">
                  <span className="kpi-label">{kpi.label}</span>
                  <div className="kpi-value">{kpi.value}</div>
                  <span className="kpi-sub">{kpi.sub}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
        <AdSlot kind="display" />

        {/* 3. Origin & Operating Principles (Sleek 2-Column Institutional Layout matching Registry) */}
        <section className="about-section about-story-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faBook} className="about-head-icon" aria-hidden="true" />
                Our Origin &amp; Operating Commitments
              </h2>
              <p>Why we started TypingHub in New Delhi and what we commit to candidates.</p>
            </div>
            <span className="about-count-badge">Based in New Delhi · Since 2023</span>
          </div>

          <div className="origin-layout-grid">
            {/* Left Column: Founding Mission Story */}
            <div className="origin-story-card">
              <span className="origin-story-pill">FOUNDING MISSION · NEW DELHI</span>
              <h3 className="origin-story-title">Why We Built TypingHub</h3>
              <p className="origin-story-lead">
                Aspirants spend months studying for written examinations, only to face unexpected disqualification on typing test day because generic text apps do not simulate real CBT exam conditions.
              </p>
              <p className="origin-story-text">
                Seeing hardworking candidates struggle because the live examination interface surprised them on test day sparked our journey. In 2023, we set out from New Delhi to build a practice interface modelled on common computer-based typing tests used by recruiting boards (SSC, Railways, Courts, Police); it is not official exam software. Today, TypingHub serves as a reliable practice ground across India, empowering students to build muscle memory, master bilingual layout ergonomics, and conquer typing examinations with absolute confidence.
              </p>
            </div>

            {/* Right Column: 3 Core Principles matching Platform Registry cards */}
            <div className="origin-principles-stack">
              <div className="origin-principle-card">
                <div className="origin-principle-top">
                  <FontAwesomeIcon icon={faShieldAlt} className="origin-principle-icon" />
                  <span className="origin-principle-label">100% Independent &amp; Free Core Access</span>
                </div>
                <p className="origin-principle-desc">
                  TypingHub is completely independent and not linked to SSC, RRB or any govt body. Core typing mock tests, custom tests, and QR certificates remain 100% free with unlimited attempts.
                </p>
              </div>

              <div className="origin-principle-card">
                <div className="origin-principle-top">
                  <FontAwesomeIcon icon={faChartLine} className="origin-principle-icon" />
                  <span className="origin-principle-label">Transparent Scoring</span>
                </div>
                <p className="origin-principle-desc">
                  Our scoring uses published SSC/RRB rules where available to calculate Gross WPM, Net WPM, KDPH, and full/half mistake deductions. Recruiting authorities apply their own evaluation.
                </p>
              </div>

              <div className="origin-principle-card">
                <div className="origin-principle-top">
                  <FontAwesomeIcon icon={faHeadset} className="origin-principle-icon" />
                  <span className="origin-principle-label">Human Support (1 working day)</span>
                </div>
                <p className="origin-principle-desc">
                  Questions about fonts, layouts, scoring or certificate verification are answered by a person. We usually reply within one working day.
                </p>
              </div>
            </div>
          </div>
        </section>
        <AdSlot kind="in-article" />

        {/* 4. Technical Registry & Compliance Console (8 Verified Specifications) */}
        <section className="about-section about-registry-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faLayerGroup} className="about-head-icon" aria-hidden="true" />
                Platform Registry &amp; Verified Specifications
              </h2>
              <p>Official operational data and technical compliance standards of the TypingHub platform.</p>
            </div>
            <span className="about-count-badge">8 Verified Specifications</span>
          </div>

          <div className="registry-specs-grid">
            {registrySpecs.map((spec, idx) => (
              <div key={idx} className="registry-spec-card">
                <div className="reg-spec-top">
                  <FontAwesomeIcon icon={spec.icon} className="reg-spec-icon" />
                  <span className="reg-spec-label">{spec.label}</span>
                </div>
                <div className="reg-spec-value">{spec.val}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Evolution Journey & Milestones (Interactive Connected Timeline) */}
        <section className="about-section about-timeline-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faClock} className="about-head-icon" aria-hidden="true" />
                Evolution Journey &amp; Milestones
              </h2>
              <p>From an independent idea in New Delhi to an all-India exam preparation platform.</p>
            </div>
            <span className="about-count-badge">2023 — Present</span>
          </div>

          <div className="timeline-track-container">
            <div className="timeline-spine" aria-hidden="true"></div>
            <div className="timeline-items-grid">
              {roadmap.map((item, idx) => (
                <div key={idx} className="timeline-item-card">
                  <div className="timeline-year-badge">
                    <span>{item.year}</span>
                  </div>
                  <div className="timeline-card-content">
                    <span className="timeline-phase-pill">{item.phase}</span>
                    <h3 className="timeline-card-title">{item.title}</h3>
                    <p className="timeline-card-desc">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        <AdSlot kind="multiplex" />

        {/* 6. Support Strip (Matching Home page .home-support-strip layout exactly) */}
        <section className="about-section home-support-strip" aria-labelledby="about-support-heading">
          <div className="home-support-icon" aria-hidden="true">
            <FontAwesomeIcon icon={faHeadset} />
          </div>
          <div className="home-support-copy">
            <span className="home-support-eyebrow">Candidate Desk · New Delhi</span>
            <h2 id="about-support-heading">Ready to conquer your typing exam with zero stress?</h2>
            <p>
              Practice exam-pattern mocks, build muscle memory, and earn your free QR-verified typing certificate. We usually reply within one working day.
            </p>
          </div>
          <div className="home-support-actions">
            <Link to="/typing-test" className="th-btn th-btn--primary th-btn--sm">
              <span>Start Free Practice</span>
              <FontAwesomeIcon icon={faArrowRight} />
            </Link>
            <Link to="/typing-course" className="th-btn th-btn--secondary th-btn--sm">
              <FontAwesomeIcon icon={faGraduationCap} />
              <span>Explore Courses</span>
            </Link>
          </div>
        </section>

        <TrustExploreLinks id="au-explore-heading" />


        {/* Review Footer Note */}
        <div className="about-review-footer">
          <span>Last reviewed {REVIEWED_ON} · New Delhi, India</span>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
