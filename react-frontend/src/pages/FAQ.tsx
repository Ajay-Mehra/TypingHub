import React, { useEffect, useState } from 'react';
import { isPhoneViewport } from '../utils/phoneLayout';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faQuestionCircle,
  faLightbulb,
  faInfoCircle,
  faKeyboard,
  faGraduationCap,
  faChevronDown,
  faChevronUp,
  faThumbsUp,
  faThumbsDown,
  faEnvelope,
  faExternalLinkAlt,
  faChevronRight,
  faArrowRight,
  faLayerGroup,
  faHeadset,
  faShieldAlt,
  faCertificate,
  faLaptopCode,
  faChartLine,
  faQrcode
} from '@fortawesome/free-solid-svg-icons';
import { faTelegram } from '@fortawesome/free-brands-svg-icons';
import '../styles/th-system.css';
import './FAQ.css';
import TrustExploreLinks from '../components/common/TrustExploreLinks';
import AdSlot from '../components/common/AdSlot';

interface FaqData {
  id: string;
  category: string;
  question: string;
  answer: React.ReactNode;
  tip?: { title: string; text: React.ReactNode };
}

const faqList: FaqData[] = [
  // General
  {
    id: 'gen-1',
    category: 'General',
    question: 'What is TypingHub.in and how does it help government exam candidates?',
    answer: (
      <>
        <p>TypingHub.in is an independent typing practice and exam simulation platform engineered specifically for government examination aspirants across India. We provide:</p>
        <ul className="faq-answer-list">
          <li><strong>Authentic Exam Layout Simulators:</strong> Timed practice interfaces mirroring SSC CGL DEST, CHSL LDC/JSA, RRB NTPC CBTST, High Courts, and State Police recruitment tests.</li>
          <li><strong>Practice Reports:</strong> Gross WPM, Net WPM, character accuracy and weighted practice errors. Recruiting authorities apply their own evaluation rules.</li>
          <li><strong>Bilingual Font Engines:</strong> Complete native typing support for Krutidev 010, Mangal Inscript, and Remington GAIL alongside standardized English QWERTY.</li>
          <li><strong>Verifiable Certification:</strong> QR-enabled records of your TypingHub assessment that can be checked online. These are not government qualifications.</li>
        </ul>
      </>
    )
  },
  {
    id: 'gen-2',
    category: 'General',
    question: 'Is TypingHub.in completely free to use?',
    answer: (
      <p>
        Core typing practice, custom tests and practice reports are free. Structured courses are optional paid products; their current price and access period appear on the course page. Check each competition announcement for its entry terms.
      </p>
    )
  },
  {
    id: 'gen-3',
    category: 'General',
    question: 'Do I need to register an account to take typing tests?',
    answer: (
      <p>
        You can take basic typing tests without an account. Sign in to access account-based course features and save certificate assessment progress. Competition registration and eligibility are described in each event announcement.
      </p>
    ),
    tip: {
      title: 'Candidate Tip',
      text: 'Use the same account when accessing your purchased courses and saved certificate progress on another device.'
    }
  },
  {
    id: 'gen-4',
    category: 'General',
    question: 'Can I practice on a mobile phone or tablet with a physical keyboard?',
    answer: (
      <p>
        A physical keyboard can work with a compatible phone or tablet. Connection methods, Hindi layouts and browser shortcuts depend on your device, keyboard and operating system. Try a short practice attempt to check that the intended characters are recorded correctly.
      </p>
    ),
    tip: {
      title: 'OTG Practice Setup',
      text: 'Check your device supports the keyboard and adapter before buying one. For exam preparation, also practise with the keyboard layout specified in your recruitment instructions.'
    }
  },

  // Typing Tests
  {
    id: 'test-1',
    category: 'Typing Tests',
    question: 'How are Gross WPM, Net WPM, and Accuracy calculated on TypingHub?',
    answer: (
      <>
        <p>TypingHub calculates practice statistics from your typed text and elapsed time:</p>
        <ul className="faq-answer-list">
          <li><strong>Gross WPM:</strong> (Total Keystrokes Typed / 5) / Elapsed Time in Minutes.</li>
          <li><strong>Character Accuracy:</strong> Correct characters as a percentage of the typed character count. Word accuracy is reported separately.</li>
          <li><strong>Net WPM:</strong> Gross WPM − (Weighted Practice Errors / Elapsed Time in Minutes).</li>
          <li><strong>Standard Word Metric:</strong> Five typed characters represent one standard word in the WPM calculation.</li>
        </ul>
      </>
    ),
    tip: {
      title: 'Exam Board Note',
      text: 'SSC CHSL LDC/JSA and CGL DEST have different requirements. Check your recruitment notice; there is no single accuracy cutoff for all SSC tests.'
    }
  },
  {
    id: 'test-2',
    category: 'Typing Tests',
    question: 'What is the difference between Full Mistakes and Half Mistakes?',
    answer: (
      <>
        <p>TypingHub groups detected practice errors by weight; this is not a universal exam-board marking scheme:</p>
        <ul className="faq-answer-list">
          <li><strong>Full Mistakes:</strong> Detected ordinary character mismatches and missing or extra text contribute full-weight errors. Inspect the detailed report to see how your attempt was aligned.</li>
          <li><strong>Half Mistakes:</strong> Detected capitalization, spacing and punctuation errors contribute half-weight errors. Use the report alongside your actual exam instructions.</li>
        </ul>
      </>
    )
  },
  {
    id: 'test-3',
    category: 'Typing Tests',
    question: 'Can I practise with Backspace restrictions?',
    answer: (
      <p>
        Use the Backspace setting provided by your selected practice test to practise with or without corrections. Availability and behaviour can differ between test modes. Choose the setting required by your own recruitment instructions.
      </p>
    ),
    tip: {
      title: 'Practice Recommendation',
      text: 'Do not assume every Railway or court test prohibits Backspace. Check the current examination instructions and any official mock test.'
    }
  },
  {
    id: 'test-4',
    category: 'Typing Tests',
    question: 'Why does TypingHub use the 5-keystroke rule instead of counting spaces?',
    answer: (
      <p>
        TypingHub divides the typed character count, including spaces and punctuation, by five before dividing by elapsed minutes. This gives a consistent practice speed measure across passages with different word lengths. Your recruitment authority defines its own qualifying and error rules.
      </p>
    )
  },
  {
    id: 'test-5',
    category: 'Typing Tests',
    question: 'What are Inter-Keystroke Intervals (IKI)?',
    answer: (
      <p>
        An inter-keystroke interval is the time between consecutive key events. Timing can help describe typing rhythm, but a regular or irregular rhythm alone does not prove cheating. Follow the selected test rules and enter your own text without macros or automation.
      </p>
    )
  },

  // Govt Exams
  {
    id: 'govt-1',
    category: 'Govt Exams',
    question: 'What are the typing speed requirements for SSC CGL, CHSL, and RRB NTPC?',
    answer: (
      <>
        <p>Requirements depend on the recruitment year and post. Useful starting points are:</p>
        <ul className="faq-answer-list">
          <li><strong>SSC CGL DEST:</strong> About 2,000 key depressions in 15 minutes. Check the current notice and result instructions for applicable qualifying standards; a practice score is not an official result.</li>
          <li><strong>SSC CHSL (LDC/JSA):</strong> 35 WPM in English (10,500 KDPH) or 30 WPM in Hindi (9,000 KDPH) for a 10-minute test.</li>
          <li><strong>RRB NTPC:</strong> Check the CBTST notice for your recruitment cycle and eligible post, including language, duration, speed and permitted controls.</li>
          <li><strong>Supreme &amp; High Courts:</strong> Each court and post has its own notice. There is no single court-wide speed or accuracy requirement.</li>
        </ul>
      </>
    )
  },
  {
    id: 'govt-2',
    category: 'Govt Exams',
    question: 'Can I practice Hindi typing on Krutidev 010 and Mangal Inscript layouts?',
    answer: (
      <p>
        Yes! Choose Hindi in the Language menu of any exam test that has a Hindi typing test, then pick Remington GAIL (the same keys Krutidev 010 and DevLys typists use) or Mangal Inscript. The site types the Hindi for you in Unicode, the Mangal font SSC requires from its 2026 notices, so you can practice directly in your web browser without downloading external font packs or modifying system language drivers. Start on the <Link to="/hindi-typing-test">Hindi typing test</Link>, which also lists the Hindi rules for each exam.
      </p>
    ),
    tip: {
      title: 'Font Selection Tip',
      text: 'Select the font and keyboard layout named in your own recruitment notice. A Hindi font name and a keyboard layout are different settings.'
    }
  },
  {
    id: 'govt-3',
    category: 'Govt Exams',
    question: 'What are the specific requirements for High Court & Judicial Assistant tests?',
    answer: (
      <p>
        Court typing requirements vary by court, post and recruitment cycle. Check the current notice for language, speed, duration, formatting and error limits. Use the matching practice page, and review punctuation and unfamiliar legal words in your result rather than assuming one rule applies to every court.
      </p>
    )
  },
  {
    id: 'govt-4',
    category: 'Govt Exams',
    question: 'How do State Police and CPCT exams differ from central tests?',
    answer: (
      <p>
        State Police recruitments and MP CPCT have separate requirements. A Computer Operator notice may specify different language tasks from an ASI or clerical notice. Check the exact post and current instructions for language, font, layout, duration and qualifying standards; practice accuracy targets are not official cutoffs.
      </p>
    )
  },
  {
    id: 'govt-5',
    category: 'Govt Exams',
    question: 'Does TypingHub provide the official examination software?',
    answer: (
      <p>
        No. TypingHub provides an independent timed practice interface, not official NIC, TCS or recruitment-board software. Fonts, controls and marking can differ on exam day. Follow your admit-card instructions and use an official mock test when the recruiting authority provides one.
      </p>
    )
  },

  // Certificates & Courses
  {
    id: 'cert-1',
    category: 'Certificates & Courses',
    question: 'How does the TypingHub QR-verified certificate system work?',
    answer: (
      <p>
        The TypingHub assessment requires three 10-minute stages, each with at least 20 WPM, 75% accuracy and 150 typed words. After qualifying, you can generate a certificate whose QR code links to its online verification record. It records your performance on TypingHub and does not replace a recruitment authority's skill test or qualification.
      </p>
    ),
    tip: {
      title: 'Certificate Verification',
      text: 'Share the verification link to show your TypingHub record. The organisation receiving it decides whether it accepts independent practice certificates.'
    }
  },
  {
    id: 'cert-2',
    category: 'Certificates & Courses',
    question: 'What is your refund policy if I purchase a typing course?',
    answer: (
      <p>
        Read the <Link to="/refund-policy">Refund &amp; Cancellation Policy</Link> before purchasing for the applicable eligibility and processing terms. If you need help with a payment or course access, use <Link to="/support">Support</Link> with your order details. This FAQ does not create an additional refund guarantee.
      </p>
    )
  },
  {
    id: 'cert-3',
    category: 'Certificates & Courses',
    question: 'What touch-typing curriculum is covered in TypingHub courses?',
    answer: (
      <p>
        The complete typing course progresses from the home row through other letter rows, numbers, punctuation and longer passages. Individual exam courses provide their own practice material. Check the selected course page for its language, lesson plan, price and access period before purchasing.
      </p>
    )
  },
  {
    id: 'cert-4',
    category: 'Certificates & Courses',
    question: 'How do typing competitions work and what prizes are offered?',
    answer: (
      <p>
        When a weekly competition is announced, registration opens from the banner on the home page, which shows the entry fee (if any), seats and prizes before you register. The full rules are in our Terms of Service. Results are published after the event is reviewed. The Live Typing Test page is different: it hosts free daily tests for upcoming exams, with no prizes or rankings.
      </p>
    )
  }
];

const categories = ['All', 'General', 'Typing Tests', 'Govt Exams', 'Certificates & Courses'];

const FAQ: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    // Desktop (and crawler snapshots) open every answer. Phones open only the
    // first so the list is scannable; closed answers stay in the DOM.
    const compact = isPhoneViewport();
    faqList.forEach((item, index) => {
      initial[item.id] = !compact || index === 0;
    });
    return initial;
  });
  const [feedbackState, setFeedbackState] = useState<Record<string, 'yes' | 'no'>>({});

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleAccordion = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: prev[id] === false ? true : false }));
  };

  const toggleAll = (expand: boolean) => {
    const updated: Record<string, boolean> = {};
    faqList.forEach((item) => {
      updated[item.id] = expand;
    });
    setOpenIds(updated);
  };

  const handleFeedback = (id: string, value: 'yes' | 'no') => {
    setFeedbackState((prev) => ({ ...prev, [id]: value }));
  };

  const filteredFaqs = activeCategory === 'All'
    ? faqList
    : faqList.filter((item) => item.category === activeCategory);

  const kpis = [
    {
      icon: faLaptopCode,
      tone: 'kpi-blue',
      value: '20+ Mocks',
      label: 'Exam Formats',
      sub: 'SSC, RRB, Courts, Police & PSCs'
    },
    {
      icon: faChartLine,
      tone: 'kpi-green',
      value: 'WPM & Accuracy',
      label: 'Practice Reports',
      sub: 'Gross speed and weighted practice errors'
    },
    {
      icon: faKeyboard,
      tone: 'kpi-orange',
      value: '3 Layouts',
      label: 'Hindi Font Engines',
      sub: 'Krutidev 010, Mangal & Remington'
    },
    {
      icon: faQrcode,
      tone: 'kpi-purple',
      value: 'Instant QR',
      label: 'Verified Certificates',
      sub: 'Check the TypingHub record online'
    }
  ];

  return (
    <div id="faq-page" className="about-page">
      <Helmet>
        <title>Frequently Asked Questions (FAQ) — TypingHub.in</title>
        <meta
          name="description"
          content="Find answers to common questions about typing speeds, backspace rules, government exams, certificates, and mock tests on TypingHub.in."
        />
        <meta
          name="keywords"
          content="typing faq, ssc typing questions, rrb typing rules, net wpm calculation, krutidev hindi typing, typing certificate verification, New Delhi India"
        />
        <link rel="canonical" href="https://typinghub.in/faq" />
        <meta property="og:title" content="Frequently Asked Questions (FAQ) — TypingHub.in" />
        <meta
          property="og:description"
          content="Comprehensive FAQ repository for government typing exam aspirants on TypingHub."
        />
        <meta property="og:url" content="https://typinghub.in/faq" />
      </Helmet>

      {/* 0. Top Navy Strip */}
      <div className="au-strip">
        <div className="au-strip-top">
          <div className="au-strip-inner">
            <div className="au-strip-badge">
              <FontAwesomeIcon icon={faQuestionCircle} className="au-strip-badge-icon" />
              <div>
                <span>Candidate Knowledge Base</span>
                <strong>Frequently Asked Questions</strong>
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
        {/* 1. Hero Section */}
        <section className="about-section about-hero-section">
          <div className="about-hero-top-row">
            <nav className="about-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <FontAwesomeIcon icon={faChevronRight} className="bc-sep" />
              <span>Help Center</span>
              <FontAwesomeIcon icon={faChevronRight} className="bc-sep" />
              <span className="bc-current">Frequently Asked Questions</span>
            </nav>
            <div className="about-hero-status-pill">
              <span className="live-pulse-dot" aria-hidden="true"></span>
              <span>INDEPENDENT PRACTICE PLATFORM · SINCE 2023 · NEW DELHI, INDIA</span>
            </div>
          </div>

          <div className="about-hero-main">
            <div className="about-hero-left">
              <h1 className="about-hero-title">
                Frequently Asked <span className="hero-title-highlight">Questions</span>
              </h1>
              <p className="about-hero-lead">
                Find answers about TypingHub practice settings, speed reports, courses and certificates. Check your recruitment notice for official exam rules.
              </p>

              <div className="about-hero-trust-row">
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faShieldAlt} aria-hidden="true" /> Instant Verification Answers
                </span>
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /> SSC &amp; RRB Pattern Rules
                </span>
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faGraduationCap} aria-hidden="true" /> Hindi &amp; English Guidelines
                </span>
                <span className="trust-chip trust-chip--free">
                  100% Free Core Access
                </span>
              </div>

              {/* Compact Action Buttons */}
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
                <Link to="/declaration" className="about-btn about-btn-ghost">
                  <FontAwesomeIcon icon={faShieldAlt} />
                  <span>Platform Declaration</span>
                </Link>
                <Link to="/contact-us" className="about-btn about-btn-outline">
                  <FontAwesomeIcon icon={faHeadset} />
                  <span>Candidate Support Desk</span>
                </Link>
              </div>
            </div>

            {/* Direct Large Logo */}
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

        {/* 2. Quick Guide KPI Grid */}
        <section className="about-section about-kpi-section">
          <div className="master-kpi-grid">
            {kpis.map((k, i) => (
              <div className={`kpi-card ${k.tone}`} key={i}>
                <div className="kpi-icon-tile">
                  <FontAwesomeIcon icon={k.icon} />
                </div>
                <div className="kpi-body">
                  <span className="kpi-label">{k.label}</span>
                  <span className="kpi-value">{k.value}</span>
                  <span className="kpi-sub">{k.sub}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
        <AdSlot kind="display" />

        {/* 3. Category Filter Tabs & Accordion */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faQuestionCircle} className="about-head-icon" />
                Knowledge Base Topics
              </h2>
              <p>Filter questions by testing module, evaluation algorithms, or candidate policies</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                className="faq-tab-btn"
                style={{ fontSize: '12px', padding: '4px 12px', margin: 0 }}
                onClick={() => toggleAll(true)}
              >
                Expand All
              </button>
              <button
                type="button"
                className="faq-tab-btn"
                style={{ fontSize: '12px', padding: '4px 12px', margin: 0 }}
                onClick={() => toggleAll(false)}
              >
                Collapse All
              </button>
              <span className="about-count-badge">{filteredFaqs.length} Questions</span>
            </div>
          </div>

          <div className="faq-tabs-row" role="tablist">
            {categories.map((cat) => {
              const count = cat === 'All' ? faqList.length : faqList.filter((f) => f.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat}
                  className={`faq-tab-btn ${activeCategory === cat ? 'is-active' : ''}`}
                  onClick={() => setActiveCategory(cat)}
                >
                  <span>{cat}</span>
                  <span className="faq-tab-count">{count}</span>
                </button>
              );
            })}
          </div>

          {/* Interactive Accordion Stack */}
          <div className="faq-accordion-stack">
            {filteredFaqs.map((item) => {
              const isOpen = openIds[item.id] !== false;
              const feedback = feedbackState[item.id];

              return (
                <div className={`faq-item-card ${isOpen ? 'is-open' : ''}`} key={item.id}>
                  <button
                    type="button"
                    className="faq-item-header"
                    onClick={() => toggleAccordion(item.id)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${item.id}`}
                  >
                    <div className="faq-header-left">
                      <span className="faq-category-tag">{item.category}</span>
                      <span>{item.question}</span>
                    </div>
                    <FontAwesomeIcon
                      icon={isOpen ? faChevronUp : faChevronDown}
                      className="faq-item-chevron"
                    />
                  </button>

                  {(
                    <div className="faq-item-body" id={`faq-answer-${item.id}`} hidden={!isOpen}>
                      <div className="faq-answer-prose">{item.answer}</div>

                      {item.tip && (
                        <div className="faq-tip-callout">
                          <div className="faq-tip-head">
                            <FontAwesomeIcon icon={faLightbulb} />
                            <span>{item.tip.title}</span>
                          </div>
                          <p>{item.tip.text}</p>
                        </div>
                      )}

                      <div className="faq-feedback-row">
                        <span className="faq-feedback-label">Was this answer helpful?</span>
                        <div className="faq-feedback-btns">
                          <button
                            type="button"
                            className={`faq-fb-btn ${feedback === 'yes' ? 'is-yes' : ''}`}
                            onClick={() => handleFeedback(item.id, 'yes')}
                          >
                            <FontAwesomeIcon icon={faThumbsUp} /> Yes
                          </button>
                          <button
                            type="button"
                            className={`faq-fb-btn ${feedback === 'no' ? 'is-no' : ''}`}
                            onClick={() => handleFeedback(item.id, 'no')}
                          >
                            <FontAwesomeIcon icon={faThumbsDown} /> No
                          </button>
                        </div>
                        {feedback && (
                          <span className="faq-fb-thanks">
                            Thank you for your feedback!
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
        <AdSlot kind="multiplex" />

        {/* 4. Support Hand-off Strip */}
        <div className="home-support-strip">
          <div className="home-support-icon" aria-hidden="true">
            <FontAwesomeIcon icon={faHeadset} />
          </div>
          <div className="home-support-copy">
            <span className="home-support-eyebrow">Candidate Support Desk</span>
            <h2>Still have questions or need personal test assistance?</h2>
            <p>
              Contact support with questions about practice settings, course access or certificate verification. Include the relevant page and a description of the problem.
            </p>
          </div>
          <div className="home-support-actions">
            <Link to="/contact-us" className="th-btn th-btn--primary">
              <FontAwesomeIcon icon={faEnvelope} />
              <span>Contact Support Desk</span>
            </Link>
            <a
              href="https://t.me/TypingHubOfficial"
              target="_blank"
              rel="noopener noreferrer"
              className="th-btn th-btn--secondary"
            >
              <FontAwesomeIcon icon={faTelegram} />
              <span>Telegram Channel</span>
              <FontAwesomeIcon icon={faExternalLinkAlt} style={{ fontSize: '11px' }} />
            </a>
          </div>
        </div>

        <TrustExploreLinks id="faq-explore-heading" />


        {/* Review Footer Note */}
        <div className="about-review-footer">
          Frequently Asked Questions reviewed on 1 October 2026 · New Delhi, India
        </div>
      </div>
    </div>
  );
};

export default FAQ;
