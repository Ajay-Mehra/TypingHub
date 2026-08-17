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
  faUser,
  faDesktop,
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
import './FAQ.css';

interface FaqData {
  id: string;
  category: string;
  question: string;
  answer: React.ReactNode;
  tip?: { title: string; text: React.ReactNode };
}

const categoryIcons: Record<string, any> = {
  'General': faInfoCircle,
  'Typing Tests': faKeyboard,
  'Typing Courses': faGraduationCap,
  'Certificates': faCertificate,
  'Account & Profile': faUser,
  'Technical Issues': faDesktop,
  'Payment & Billing': faCreditCard,
  'Support & Help': faHeadset,
};

const categoryColors: Record<string, string> = {
  'General': '#1976d2',
  'Typing Tests': '#2e7d32',
  'Typing Courses': '#e65100',
  'Certificates': '#8e24aa',
  'Account & Profile': '#1976d2',
  'Technical Issues': '#2e7d32',
  'Payment & Billing': '#e65100',
  'Support & Help': '#8e24aa',
};

const helpCategories = [
  { icon: faKeyboard, title: 'Speed & WPM Rules', desc: 'SSC, RRB, and Net WPM evaluation algorithms.', color: '#1976d2' },
  { icon: faGraduationCap, title: 'Govt Exam Formats', desc: 'TCS iON and NIC software layout specifications.', color: '#2e7d32' },
  { icon: faCertificate, title: 'Verified Certificates', desc: 'QR code verification & official skill certificates.', color: '#e65100' },
  { icon: faCreditCard, title: 'Payments & Access', desc: 'Course access, refund rules, & billing help.', color: '#8e24aa' },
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
    <div id="faq-page">
      <Helmet>
        <title>FAQs — Typing Test &amp; Course Help | TypingHub</title>
        <meta name="description" content="Find answers to all questions about TypingHub's typing tests, courses, certificates, WPM calculation, and government exam preparation." />
        <meta name="keywords" content="TypingHub FAQs, typing test help, SSC typing questions, RRB typing FAQ, typing certificate FAQ, typing course help" />
        <link rel="canonical" href="https://typinghub.in/faq/" />
        <meta property="og:title" content="FAQs — Typing Test &amp; Course Help | TypingHub" />
        <meta property="og:description" content="Answers to all questions about TypingHub typing tests, courses, certificates and government exam preparation." />
        <meta property="og:url" content="https://typinghub.in/faq/" />
      </Helmet>

      {/* ── Hero Banner ── */}
      <section className="faq-hero-banner">
        <div className="faq-hero-container">
          <h1>Frequently Asked Questions</h1>
          <p>Instant answers to all candidate queries regarding typing tests, WPM formulas, government exam software layouts, certificates, and account help.</p>
          <div className="faq-meta-row">
            <span className="faq-meta-tag"><FontAwesomeIcon icon={faClock} /> Updated: July 20, 2026</span>
            <span className="faq-meta-tag faq-meta-tag--green"><FontAwesomeIcon icon={faCheckCircle} /> Verified Exam Guidelines</span>
          </div>
        </div>
      </section>

      {/* ── Main Container ── */}
      <div className="faq-wrapper">

        {/* Category Cards Grid */}
        <div className="faq-grid-4">
          {helpCategories.map((c, i) => (
            <div key={i} className="faq-category-card" style={{ borderTopColor: c.color }}>
              <div className="faq-cat-icon" style={{ background: `${c.color}15`, color: c.color }}>
                <FontAwesomeIcon icon={c.icon} />
              </div>
              <div className="faq-cat-info">
                <h3>{c.title}</h3>
                <p>{c.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* FAQ Accordion Stack */}
        <div className="faq-accordion-stack">
          {faqList.map((item) => {
            const isOpen = !!openItems[item.id];
            const color = categoryColors[item.category] || '#1976d2';
            const feedback = helpfulFeedback[item.id];

            return (
              <article key={item.id} className={`faq-accordion-card ${isOpen ? 'open' : ''}`}>
                <header className="faq-card-head" onClick={() => toggleItem(item.id)}>
                  <div className="faq-head-left">
                    <span className="faq-bullet-icon" style={{ color: color }}>•</span>
                    <h3>{item.question}</h3>
                  </div>
                  <div className="faq-head-right">
                    <span className="faq-tag" style={{ background: `${color}15`, color: color, borderColor: `${color}40` }}>
                      {item.category}
                    </span>
                    <button className="faq-toggle-btn" aria-label="Toggle answer">
                      <FontAwesomeIcon icon={isOpen ? faChevronUp : faChevronDown} />
                    </button>
                  </div>
                </header>

                {isOpen && (
                  <div className="faq-card-body">
                    <div className="faq-answer-content">{item.answer}</div>

                    {item.tip && (
                      <div className="faq-tip-box">
                        <div className="faq-tip-header">
                          <FontAwesomeIcon icon={faLightbulb} className="faq-tip-icon" />
                          <h4>{item.tip.title}</h4>
                        </div>
                        <div className="faq-tip-text">{item.tip.text}</div>
                      </div>
                    )}

                    {/* Feedback Rating Widget */}
                    <div className="faq-feedback-widget">
                      <span className="feedback-label">Was this answer helpful?</span>
                      <div className="feedback-buttons">
                        <button
                          className={`feedback-btn ${feedback === 'yes' ? 'selected-yes' : ''}`}
                          onClick={() => handleFeedback(item.id, 'yes')}
                        >
                          <FontAwesomeIcon icon={faThumbsUp} /> Yes
                        </button>
                        <button
                          className={`feedback-btn ${feedback === 'no' ? 'selected-no' : ''}`}
                          onClick={() => handleFeedback(item.id, 'no')}
                        >
                          <FontAwesomeIcon icon={faThumbsDown} /> No
                        </button>
                      </div>
                      {feedback && (
                        <span className="feedback-thanks">Thank you for your feedback!</span>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {/* Support Help Banner */}
        <div className="faq-support-banner">
          <div className="faq-banner-left">
            <div className="faq-banner-icon">
              <FontAwesomeIcon icon={faHeadset} />
            </div>
            <div className="faq-banner-text">
              <h3>Still Have Questions or Need Personal Help?</h3>
              <p>Our candidate support team is online to assist you with exam patterns, custom test setup, certificate queries, or account support.</p>
            </div>
          </div>
          <div className="faq-banner-actions">
            <Link to="/contact-us" className="faq-btn faq-btn-primary">
              <FontAwesomeIcon icon={faEnvelope} /> Contact Support Desk
            </Link>
            <a href="https://t.me/TypingHubOfficial" target="_blank" rel="noopener noreferrer" className="faq-btn faq-btn-telegram">
              <FontAwesomeIcon icon={faTelegram} /> Telegram Help <FontAwesomeIcon icon={faExternalLinkAlt} style={{ fontSize: 11 }} />
            </a>
          </div>
        </div>

      </div>
    </div>
  );
};

export default FAQ;
