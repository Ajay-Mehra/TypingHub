import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faQuestionCircle,
  faCheckCircle,
  faLightbulb,
  faInfoCircle,
  faKeyboard,
  faGraduationCap,
  faCertificate,
  faCreditCard,
  faHeadset,
  faChevronDown,
  faChevronUp,
  faThumbsUp,
  faThumbsDown,
  faEnvelope,
  faExternalLinkAlt,
  faClock
} from '@fortawesome/free-solid-svg-icons';
import { faTelegram } from '@fortawesome/free-brands-svg-icons';
import '../styles/th-system.css';
import '../styles/th-doc.css';

interface FaqData {
  id: string;
  category: string;
  question: string;
  answer: React.ReactNode;
  tip?: { title: string; text: React.ReactNode };
}



const helpCategories = [
  { icon: faKeyboard, title: 'Speed & WPM Rules', desc: 'SSC, RRB, and Net WPM evaluation algorithms.', family: 'blue' },
  { icon: faGraduationCap, title: 'Govt Exam Formats', desc: 'TCS iON and NIC software layout specifications.', family: 'green' },
  { icon: faCertificate, title: 'Verified Certificates', desc: 'QR code verification & official skill certificates.', family: 'orange' },
  { icon: faCreditCard, title: 'Payments & Access', desc: 'Course access, refund rules, & billing help.', family: 'purple' },
];

const faqList: FaqData[] = [
  // General
  {
    id: 'gen-1',
    category: 'General',
    question: 'What is TypingHub.in and how does it help government exam candidates?',
    answer: (
      <>
        <p>TypingHub.in is India's leading online typing test platform specifically engineered to help candidates prepare for government typing examinations. We provide:</p>
        <ul className="faq-answer-list">
          <li><strong>Exam Layout Simulators:</strong> Exact interface replicas of SSC CGL/CHSL, RRB NTPC, High Court, and State Police typing tests.</li>
          <li><strong>Standardized Formulas:</strong> Keystroke evaluation matching official TCS iON and NIC testing software standards.</li>
          <li><strong>Hindi &amp; English Support:</strong> Full practice support for Krutidev 010, Mangal Inscript, and Remington Hindi layouts alongside QWERTY English.</li>
          <li><strong>Verifiable Certification:</strong> QR-enabled typing skill certificates for job applications and resume validation.</li>
        </ul>
      </>
    )
  },
  {
    id: 'gen-2',
    category: 'General',
    question: 'Is TypingHub.in completely free to use?',
    answer: <p>Yes! Core typing tests, daily practice passages, custom speed tests, WPM analytics, and leaderboard participation are 100% free for all candidates. We also offer optional structured courses and premium certificates for candidates seeking advanced guidance.</p>
  },
  {
    id: 'gen-3',
    category: 'General',
    question: 'Do I need to register an account to take typing tests?',
    answer: <p>You can take basic typing tests without an account. However, registering a free account allows you to save your practice history, track long-term speed charts, participate in weekly prize competitions, and issue verified skill certificates.</p>,
    tip: { title: 'Candidate Tip', text: 'Creating an account takes under 30 seconds and keeps your performance history saved across mobile, laptop, and desktop devices!' }
  },

  // Typing Tests
  {
    id: 'test-1',
    category: 'Typing Tests',
    question: 'How are Gross WPM, Net WPM, and Accuracy calculated on TypingHub?',
    answer: (
      <>
        <p>Our evaluation engine follows official government examination formulas:</p>
        <ul className="faq-answer-list">
          <li><strong>Gross WPM:</strong> (Total Keystrokes Typed / 5) / Time in Minutes</li>
          <li><strong>Accuracy Percentage:</strong> (Correct Words / Total Words Typed) × 100</li>
          <li><strong>Net WPM (SSC Formula):</strong> Gross WPM − (Total Mistakes / Time in Minutes)</li>
          <li><strong>5 Keystrokes Rule:</strong> Following official SSC standards, 5 key depressions (including spaces and punctuation) count as 1 word.</li>
        </ul>
      </>
    ),
    tip: { title: 'SSC Exam Note', text: 'In SSC exams, aim for 35 WPM in English (1750 key depressions in 10 mins) or 30 WPM in Hindi (1500 key depressions in 10 mins) with 95%+ accuracy.' }
  },
  {
    id: 'test-2',
    category: 'Typing Tests',
    question: 'What is the difference between Full Mistakes and Half Mistakes?',
    answer: (
      <>
        <p>In exams like SSC CHSL and CGL, errors are categorized into two types:</p>
        <ul className="faq-answer-list">
          <li><strong>Full Mistakes:</strong> Omission of a word, substitution of an incorrect word, or addition of an extra word not in the passage. Each full mistake deducts 1 word from your total.</li>
          <li><strong>Half Mistakes:</strong> Capitalization errors, spacing errors, or minor punctuation mistakes. Each half mistake deducts 0.5 words from your total.</li>
        </ul>
      </>
    )
  },
  {
    id: 'test-3',
    category: 'Typing Tests',
    question: 'Can I disable or lock the Backspace key to simulate strict exam rules?',
    answer: <p>Yes! TypingHub allows you to toggle Backspace restrictions. In exams like UP Police or High Court tests where backspace is disabled, enabling the "Backspace Lock" mode in our test setup ensures authentic practice under strict exam conditions.</p>
  },

  // Hindi Typing
  {
    id: 'hindi-1',
    category: 'Typing Tests',
    question: 'Which Hindi typing layouts and fonts are supported?',
    answer: (
      <>
        <p>TypingHub fully supports all major Hindi typing exam specifications:</p>
        <ul className="faq-answer-list">
          <li><strong>Krutidev 010:</strong> Non-Unicode font used in State Police and High Court examinations.</li>
          <li><strong>Mangal Inscript:</strong> Official Unicode layout mandated by SSC and Central Government exams.</li>
          <li><strong>Mangal Remington (Gail):</strong> Popular layout used in Rajasthan, UP, and MP government exams.</li>
        </ul>
      </>
    )
  },

  // Certificates
  {
    id: 'cert-1',
    category: 'Certificates',
    question: 'How does QR Code certificate verification work?',
    answer: <p>Every typing certificate issued by TypingHub contains a unique cryptographic QR code and Certificate ID. Employers, coaching institutes, or verification officers can scan the QR code to instantly verify your tested WPM speed, accuracy percentage, and test completion timestamp on TypingHub.in.</p>
  },

  // Billing
  {
    id: 'bill-1',
    category: 'Payment & Billing',
    question: 'What is your refund policy for paid courses or certificates?',
    answer: <p>We offer a 7-day money-back guarantee on eligible course purchases. If you encounter any technical issues or duplicate charges, email <strong>payments@typinghub.in</strong> within 7 days for a 100% refund processed within 3–5 working days.</p>
  }
];

const FAQ: React.FC = () => {
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});
  const [helpfulFeedback, setHelpfulFeedback] = useState<Record<string, 'yes' | 'no'>>({});

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const toggleItem = (id: string) => {
    setOpenItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleFeedback = (id: string, choice: 'yes' | 'no') => {
    setHelpfulFeedback(prev => ({ ...prev, [id]: choice }));
  };

  return (
    <div id="faq-page" className="th-scope th-doc th-doc--centered">
      <Helmet>
        <title>FAQs — Typing Test &amp; Course Help | TypingHub</title>
        <meta name="description" content="Find answers to all questions about TypingHub's typing tests, courses, certificates, WPM calculation, and government exam preparation." />
        <meta name="keywords" content="TypingHub FAQs, typing test help, SSC typing questions, RRB typing FAQ, typing certificate FAQ, typing course help" />
        <link rel="canonical" href="https://typinghub.in/faq/" />
        <meta property="og:title" content="FAQs — Typing Test &amp; Course Help | TypingHub" />
        <meta property="og:description" content="Answers to all questions about TypingHub typing tests, courses, certificates and government exam preparation." />
        <meta property="og:url" content="https://typinghub.in/faq/" />
      </Helmet>

      {/* 1. Page header */}
      <section className="doc-section doc-head">
        <h1>Frequently Asked Questions</h1>
        <p className="doc-head-lead">
          Instant answers to all candidate queries regarding typing tests, WPM formulas, government
          exam software layouts, certificates, and account help.
        </p>
        <div className="doc-meta">
          <span className="doc-meta-pill">
            <FontAwesomeIcon icon={faClock} aria-hidden="true" /> Updated: July 20, 2026
          </span>
          <span className="doc-meta-pill is-green">
            <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /> Verified Exam Guidelines
          </span>
        </div>
      </section>

      {/* 2. What people ask about */}
      <section className="doc-section" aria-labelledby="faq-topics-heading">
        <h2 className="home-section-heading" id="faq-topics-heading">
          <FontAwesomeIcon icon={faInfoCircle} className="home-section-icon" aria-hidden="true" />
          Browse by Topic
        </h2>
        <p className="home-section-subtext">
          The four areas most candidate questions fall into.
        </p>

        <div className="th-grid doc-grid-4">
          {helpCategories.map((c, i) => (
            <div className={`th-card th-card--accent ${c.family}`} key={i}>
              <div className="th-icon">
                <FontAwesomeIcon icon={c.icon} aria-hidden="true" />
              </div>
              <h3>{c.title}</h3>
              <p>{c.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. The questions */}
      <section className="doc-section" aria-labelledby="faq-list-heading">
        <h2 className="home-section-heading" id="faq-list-heading">
          <FontAwesomeIcon icon={faQuestionCircle} className="home-section-icon" aria-hidden="true" />
          All Questions
        </h2>
        <p className="home-section-subtext">
          Select a question to open its answer.
        </p>

        <div className="doc-accordion">
          {faqList.map((item) => {
            const isOpen = !!openItems[item.id];
            const feedback = helpfulFeedback[item.id];

            return (
              <div className={`doc-acc-item${isOpen ? ' is-open' : ''}`} key={item.id}>
                <h3 className="doc-acc-q">
                  <button
                    type="button"
                    className="doc-acc-trigger"
                    id={`faq-btn-${item.id}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${item.id}`}
                    onClick={() => toggleItem(item.id)}
                  >
                    <span className="doc-acc-text">{item.question}</span>
                    <span className="doc-acc-chevron" aria-hidden="true">
                      <FontAwesomeIcon icon={isOpen ? faChevronUp : faChevronDown} />
                    </span>
                  </button>
                </h3>

                {isOpen && (
                  <div
                    className="doc-acc-body"
                    id={`faq-panel-${item.id}`}
                    role="region"
                    aria-labelledby={`faq-btn-${item.id}`}
                  >
                    <div className="doc-acc-answer">{item.answer}</div>

                    {item.tip && (
                      <div className="doc-tip">
                        <div className="doc-tip-head">
                          <FontAwesomeIcon icon={faLightbulb} aria-hidden="true" />
                          <h4>{item.tip.title}</h4>
                        </div>
                        <div className="doc-tip-text">{item.tip.text}</div>
                      </div>
                    )}

                    <div className="doc-feedback">
                      <span className="doc-feedback-label" id={`faq-fb-${item.id}`}>
                        Was this answer helpful?
                      </span>
                      <div className="doc-feedback-btns" role="group" aria-labelledby={`faq-fb-${item.id}`}>
                        <button
                          type="button"
                          className={`doc-feedback-btn${feedback === 'yes' ? ' is-yes' : ''}`}
                          aria-pressed={feedback === 'yes'}
                          onClick={() => handleFeedback(item.id, 'yes')}
                        >
                          <FontAwesomeIcon icon={faThumbsUp} aria-hidden="true" /> Yes
                        </button>
                        <button
                          type="button"
                          className={`doc-feedback-btn${feedback === 'no' ? ' is-no' : ''}`}
                          aria-pressed={feedback === 'no'}
                          onClick={() => handleFeedback(item.id, 'no')}
                        >
                          <FontAwesomeIcon icon={faThumbsDown} aria-hidden="true" /> No
                        </button>
                      </div>
                      {feedback && (
                        <span className="doc-feedback-thanks" role="status">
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

      {/* 4. Support hand-off */}
      <section className="doc-section doc-strip" aria-labelledby="faq-support-heading">
        <div className="doc-strip-icon" aria-hidden="true">
          <FontAwesomeIcon icon={faHeadset} />
        </div>
        <div className="doc-strip-copy">
          <span className="doc-strip-eyebrow">Support Desk</span>
          <h2 id="faq-support-heading">Still have questions or need personal help?</h2>
          <p>
            Our candidate support team is online to assist you with exam patterns, custom test setup,
            certificate queries, or account support.
          </p>
        </div>
        <div className="doc-strip-actions">
          <Link to="/contact-us" className="th-btn th-btn--sm th-btn--primary">
            <FontAwesomeIcon icon={faEnvelope} aria-hidden="true" />
            Contact Support Desk
          </Link>
          <a
            href="https://t.me/TypingHubOfficial"
            target="_blank"
            rel="noopener noreferrer"
            className="th-btn th-btn--sm th-btn--secondary"
          >
            <FontAwesomeIcon icon={faTelegram} aria-hidden="true" />
            Telegram Help
            <FontAwesomeIcon icon={faExternalLinkAlt} aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
};

export default FAQ;
