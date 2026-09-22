import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBullseye,
  faCheckCircle,
  faEye,
  faGraduationCap,
  faChartLine,
  faCertificate,
  faClock,
  faAward,
  faBook,
  faKeyboard,
  faInfoCircle,
  faRocket,
  faGlobe,
  faHeadset,
  faShieldAlt,
  faTrain,
  faGavel
} from '@fortawesome/free-solid-svg-icons';
import '../styles/th-system.css';
import '../styles/th-doc.css';

const AboutUs: React.FC = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const topAnnouncements = [
    { icon: faGlobe, text: 'SSC, Railway, Police & Courts', tone: 'is-blue' },
    { icon: faKeyboard, text: 'Exam-pattern mock layouts', tone: 'is-green' },
    { icon: faCertificate, text: 'QR verified certificates', tone: 'is-orange' },
    { icon: faHeadset, text: 'Practice any time', tone: 'is-purple' }
  ];

  const examCards = [
    {
      to: '/ssc-cgl-test',
      icon: faGraduationCap,
      accent: 'blue',
      title: 'SSC CGL DEST',
      desc: '15-minute Data Entry Speed Test with key-depression scoring for Tax Assistant and similar posts.',
      cta: 'Start CGL mock'
    },
    {
      to: '/ssc-chsl-test',
      icon: faKeyboard,
      accent: 'green',
      title: 'SSC CHSL Typing',
      desc: '10-minute LDC/JSA skill test at 35 WPM English or 30 WPM Hindi.',
      cta: 'Start CHSL mock'
    },
    {
      to: '/rrb-ntpc-test',
      icon: faTrain,
      accent: 'orange',
      title: 'RRB NTPC CBTST',
      desc: '10-minute railway skill test. English 30 WPM or Hindi 25 WPM; Backspace is typically locked in the hall.',
      cta: 'Start NTPC mock'
    },
    {
      to: '/junior-court-assistant-test',
      icon: faGavel,
      accent: 'purple',
      title: 'Court DEST',
      desc: 'High-accuracy legal passages for High Court and District Court clerk tests.',
      cta: 'Start court mock'
    }
  ];

  const facts = [
    { icon: faAward, family: 'blue', title: 'Exam-pattern scoring', desc: 'Time limits, fonts and error rules follow the exam page you open — not a generic typing game.' },
    { icon: faGlobe, family: 'green', title: 'Hindi and English', desc: 'English QWERTY plus Hindi Krutidev 010 and Mangal Inscript / Remington.' },
    { icon: faChartLine, family: 'orange', title: 'Instant metrics', desc: 'Gross WPM, Net WPM, accuracy and backspace count after every attempt.' },
    { icon: faCertificate, family: 'purple', title: 'QR certificates', desc: 'The free certificate test issues a PDF with a unique ID you can verify on this site.' },
    { icon: faBook, family: 'blue', title: '30-level course', desc: 'Optional paid lessons from home row to exam speed. Core mocks stay free.' },
    { icon: faClock, family: 'green', title: 'Unlimited free mocks', desc: 'Sit SSC, Railway, police and court tests in the browser with no attempt cap.' }
  ];

  const timeline = [
    { year: '2023', title: 'Founded', desc: 'TypingHub started so government-exam typing practice would match the hall, not a blank notepad.', family: 'blue' },
    { year: '2024', title: 'Exam courses', desc: 'Added structured paths for SSC, RRB and related papers alongside the free mocks.', family: 'green' },
    { year: '2025', title: 'Exam layout simulators', desc: 'Timers, fonts and scoring were aligned to SSC, RRB and court rules.', family: 'orange' },
    { year: '2026', title: 'Guides and live sessions', desc: 'Published exam guides, TypeGear and scheduled live tests on the same practice engines.', family: 'purple' }
  ];

  return (
    <div id="about-us-page" className="th-scope th-doc">
      <Helmet>
        <title>About Us — TypingHub | Govt exam typing practice</title>
        <meta name="description" content="TypingHub is an independent typing practice site for SSC CGL, CHSL, RRB NTPC, police and court exams, with exam-pattern mocks and QR-verified certificates." />
        <meta name="keywords" content="TypingHub about us, government typing exam platform, SSC DEST practice, RRB NTPC typing, Hindi Krutidev Mangal typing" />
        <link rel="canonical" href="https://typinghub.in/about-us" />
      </Helmet>

      <section className="doc-section doc-head is-centered">
        <h1>Empowering India&apos;s Government Exam Aspirants</h1>
        <p className="doc-head-lead">
          Independent typing practice for SSC CGL, CHSL, RRB NTPC, police and court exams —
          exam-pattern mocks, Hindi and English layouts, and QR-verified certificates.
        </p>
        <div className="doc-meta is-compact">
          {topAnnouncements.map((ann) => (
            <span className={`doc-meta-pill ${ann.tone}`} key={ann.text}>
              <FontAwesomeIcon icon={ann.icon} aria-hidden="true" /> {ann.text}
            </span>
          ))}
        </div>
      </section>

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
              High-quality, accessible typing practice that follows published exam rules — so students
              are not surprised by the interface on test day.
            </p>
            <ul className="doc-statement-points">
              <li>
                <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
                <span>Drills tailored to each exam board&apos;s speed, duration and error rules.</span>
              </li>
              <li>
                <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
                <span>Accuracy first, then speed — the same order most qualifying papers use.</span>
              </li>
              <li>
                <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
                <span>Free mocks stay free. Courses are optional.</span>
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
                <h3>Stay a useful, honest practice site for Indian typing exams</h3>
              </div>
            </div>
            <p className="doc-statement-lead">
              Keep exam-pattern mocks, Hindi and English layouts, and QR-verified certificates
              accurate and free of unverifiable claims.
            </p>
            <ul className="doc-statement-points">
              <li>
                <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
                <span>Not affiliated with SSC, RRB or any government body.</span>
              </li>
              <li>
                <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
                <span>This is practice software, not official NIC or TCS exam software.</span>
              </li>
              <li>
                <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
                <span>Helpdesk replies within one working day.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="doc-section" aria-labelledby="au-story-heading">
        <h2 className="home-section-heading" id="au-story-heading">
          <FontAwesomeIcon icon={faInfoCircle} className="home-section-icon" aria-hidden="true" />
          Why TypingHub exists
        </h2>
        <p className="home-section-subtext">
          Written exams had online platforms. Typing tests often did not.
        </p>

        <div className="doc-story">
          <p>
            Government exam aspirants could practise GS and maths online, but typing still meant a
            notepad or an outdated desktop tool. Those setups missed DEST key-depression counts,
            Backspace locks, and the fonts used in SSC, Railway and court halls.
          </p>
          <p>
            TypingHub is an independent practice site for that gap: exam-pattern mocks, Hindi and
            English layouts, instant evaluation, and a QR-verified certificate if you clear the free
            certificate test. We are not a recruitment board.
          </p>
        </div>
      </section>

      <section className="doc-section" aria-labelledby="au-exams-heading">
        <h2 className="home-section-heading" id="au-exams-heading">
          <FontAwesomeIcon icon={faKeyboard} className="home-section-icon" aria-hidden="true" />
          Practice the same exams as on Home
        </h2>
        <p className="home-section-subtext">
          Open a mock built to that exam&apos;s own pattern. More papers sit under Exam Wise Test.
        </p>

        <div className="th-grid doc-grid-4">
          {examCards.map((exam) => (
            <Link key={exam.to} to={exam.to} className={`th-card th-card--accent ${exam.accent}`}>
              <div className={`th-icon ${exam.accent}`}>
                <FontAwesomeIcon icon={exam.icon} aria-hidden="true" />
              </div>
              <h3>{exam.title}</h3>
              <p>{exam.desc}</p>
              <span className={`th-btn th-btn--sm th-btn--soft th-btn--block ${exam.accent}`}>
                {exam.cta}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="doc-section" aria-labelledby="au-facts-heading">
        <h2 className="home-section-heading" id="au-facts-heading">
          <FontAwesomeIcon icon={faShieldAlt} className="home-section-icon" aria-hidden="true" />
          What the platform actually offers
        </h2>
        <p className="home-section-subtext">
          Counts and features you can check on the site today — not unverifiable user totals.
        </p>

        <div className="th-grid doc-grid-3">
          {facts.map((item) => (
            <div className={`th-card th-card--accent ${item.family}`} key={item.title}>
              <div className={`th-icon ${item.family}`}>
                <FontAwesomeIcon icon={item.icon} aria-hidden="true" />
              </div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="doc-section" aria-labelledby="au-journey-heading">
        <h2 className="home-section-heading" id="au-journey-heading">
          <FontAwesomeIcon icon={faRocket} className="home-section-icon" aria-hidden="true" />
          Our Journey
        </h2>
        <p className="home-section-subtext">
          From a single practice idea to the exams and tools on this site.
        </p>

        <ol className="doc-tree">
          {timeline.map((t) => (
            <li className={`doc-tree-item ${t.family}`} key={t.year}>
              <span className="doc-tree-year">{t.year}</span>
              <h3>{t.title}</h3>
              <p>{t.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="doc-section doc-strip" aria-labelledby="au-cta-heading">
        <div className="doc-strip-icon" aria-hidden="true">
          <FontAwesomeIcon icon={faHeadset} />
        </div>
        <div className="doc-strip-copy">
          <span className="doc-strip-eyebrow">Get started</span>
          <h2 id="au-cta-heading">Ready to sit an exam-pattern mock?</h2>
          <p>
            Free tests stay free. Optional courses and support are separate. Helpdesk replies within
            one working day.
          </p>
        </div>
        <div className="doc-strip-actions">
          <Link to="/exam-wise-test" className="th-btn th-btn--sm th-btn--primary">
            Exam Wise Test
          </Link>
          <Link to="/contact-us" className="th-btn th-btn--sm th-btn--secondary">
            Contact Us
          </Link>
        </div>
      </section>
    </div>
  );
};

export default AboutUs;
