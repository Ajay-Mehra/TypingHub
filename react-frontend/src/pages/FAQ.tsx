import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faQuestionCircle, faCheckCircle, faLightbulb } from '@fortawesome/free-solid-svg-icons';
import './FAQ.css';

const sidebarLinks = [
  { id: 'general',      label: 'General Questions' },
  { id: 'tests',        label: 'Typing Tests' },
  { id: 'courses',      label: 'Typing Courses' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'account',      label: 'Account & Profile' },
  { id: 'technical',    label: 'Technical Issues' },
  { id: 'payment',      label: 'Payment & Billing' },
  { id: 'support',      label: 'Support & Help' },
];

const FAQ: React.FC = () => {
  const [activeSection, setActiveSection] = useState('general');

  useEffect(() => {
    window.scrollTo(0, 0);
    const handleScroll = () => {
      let found = 'general';
      for (const link of sidebarLinks) {
        const el = document.getElementById(link.id);
        if (el && el.getBoundingClientRect().top <= 120) found = link.id;
      }
      setActiveSection(found);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div id="faq-page">
      <Helmet>
        <title>FAQs — Typing Test & Course Help | TypingHub</title>
        <meta name="description" content="Find answers to all questions about TypingHub's typing tests, courses, certificates, and government exam preparation. Get help with SSC, RRB, Police exam typing queries." />
        <meta name="keywords" content="TypingHub FAQs, typing test help, SSC typing questions, RRB typing FAQ, typing certificate FAQ, typing course help" />
        <link rel="canonical" href="https://typinghub.in/faq" />
        <meta property="og:title" content="FAQs — Typing Test & Course Help | TypingHub" />
        <meta property="og:description" content="Answers to all questions about TypingHub typing tests, courses, certificates and government exam preparation." />
        <meta property="og:url" content="https://typinghub.in/faq" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": [
            {
              "@type": "Question",
              "name": "What is TypingHub.in?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "TypingHub.in is a comprehensive online platform to help users improve their typing skills. We offer free typing tests and practice sessions, exam-specific tests (SSC, CHSL, RRB-NTPC etc.), structured typing courses, performance tracking and analytics, and typing certificates."
              }
            },
            {
              "@type": "Question",
              "name": "Is TypingHub.in free to use?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Yes, most features are free including basic typing tests, practice sessions, and performance tracking. We also offer premium features for advanced users."
              }
            },
            {
              "@type": "Question",
              "name": "How are typing speed and accuracy calculated?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "WPM = (Total Characters / 5) / Time in Minutes. Accuracy = (Correct Characters / Total Characters) × 100. Net WPM = WPM × (Accuracy / 100). Our calculations follow international standards accepted by most examination boards."
              }
            },
            {
              "@type": "Question",
              "name": "Which typing tests are available?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "We offer general typing tests, SSC CGL typing test, SSC CHSL typing test, RRB NTPC typing test, CPCT typing test, UP Police, Bihar Police, AIIMS CRC, Allahabad High Court, and custom duration tests."
              }
            },
            {
              "@type": "Question",
              "name": "How do I get a typing certificate?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Complete a certificate test on TypingHub, achieve the minimum required speed and accuracy, verify your account details, then download your certificate. Certificates include a unique verification code and QR code for authenticity."
              }
            },
            {
              "@type": "Question",
              "name": "Can I practice with exam-specific content?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Yes, TypingHub provides exam-specific practice materials matching the format and difficulty of various government exams including SSC CGL, SSC CHSL, RRB NTPC, UP Police, Bihar Police, and court exams."
              }
            },
            {
              "@type": "Question",
              "name": "What browsers are supported?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "TypingHub supports Google Chrome (recommended), Mozilla Firefox, Microsoft Edge, and Safari. Use the latest version of Chrome or Firefox for best performance."
              }
            },
            {
              "@type": "Question",
              "name": "How do refunds work?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "There is a 7-day refund window for courses. Refund must be requested in writing and is processed within 5–7 business days to the original payment method."
              }
            }
          ]
        })}</script>
      </Helmet>

      {/* Hero */}
      <div className="faq-hero">
        <div className="faq-hero-inner">
          <h1>Frequently Asked Questions</h1>
          <p>Find answers to common questions about TypingHub's typing tests, courses, and features.</p>
        </div>
      </div>

      {/* Body */}
      <div className="faq-body">

        {/* Sidebar */}
        <aside className="faq-sidebar">
          <div className="faq-sidebar-card">
            <h2 className="faq-sidebar-title">Contents</h2>
            <ul className="faq-sidebar-list">
              {sidebarLinks.map(link => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    className={`faq-sidebar-link ${activeSection === link.id ? 'active' : ''}`}
                    onClick={e => { e.preventDefault(); scrollToSection(link.id); }}
                  >
                    <FontAwesomeIcon icon={faCheckCircle} className="faq-sidebar-icon" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Sections */}
        <div className="faq-sections">

          {/* General */}
          <section id="general" className="faq-section">
            <h2 className="faq-section-title">General Questions</h2>
            <FaqItem q="What is TypingHub.in?">
              <p>TypingHub.in is a comprehensive online platform to help users improve their typing skills. We offer:</p>
              <ul><li>Free typing tests and practice sessions</li><li>Exam-specific tests (SSC, CHSL, RRB-NTPC etc.)</li><li>Structured typing courses</li><li>Performance tracking and analytics</li><li>Typing certificates</li></ul>
            </FaqItem>
            <FaqItem q="Is TypingHub.in free to use?">
              <p>Yes, most features are free including basic typing tests, practice sessions, and performance tracking. We also offer premium features for advanced users.</p>
            </FaqItem>
            <FaqItem q="Do I need to create an account?">
              <p>You can access basic tests without an account, but we recommend creating one to track progress, save results, and generate certificates.</p>
              <Tip title="Pro Tip">Creating an account is free and takes less than a minute!</Tip>
            </FaqItem>
          </section>

          {/* Tests */}
          <section id="tests" className="faq-section">
            <h2 className="faq-section-title">Typing Tests</h2>
            <FaqItem q="How are typing speed and accuracy calculated?">
              <ul><li>WPM = (Total Characters / 5) / Time in Minutes</li><li>Accuracy = (Correct Characters / Total Characters) × 100</li><li>Net WPM = WPM × (Accuracy / 100)</li></ul>
              <Tip title="Important Note">Our calculations follow international standards accepted by most examination boards.</Tip>
            </FaqItem>
            <FaqItem q="Which typing tests are available?">
              <ul><li>General typing tests</li><li>SSC CGL typing test</li><li>SSC CHSL typing test</li><li>RRB NTPC typing test</li><li>CPCT typing test</li><li>Custom duration tests</li></ul>
            </FaqItem>
            <FaqItem q="Can I practice with exam-specific content?">
              <p>Yes, we provide exam-specific practice materials matching the format and difficulty of various government exams.</p>
              <Tip title="Pro Tip">Use our exam-wise practice tests to familiarize yourself with your target examination format.</Tip>
            </FaqItem>
          </section>

          {/* Courses */}
          <section id="courses" className="faq-section">
            <h2 className="faq-section-title">Typing Courses</h2>
            <FaqItem q="What typing courses do you offer?">
              <ul><li>Beginner's Touch Typing Course</li><li>Advanced Speed Building Course</li><li>Exam Preparation Courses</li><li>Professional Typing Course</li></ul>
              <Tip title="Course Selection Tip">Take our free typing assessment to determine the best course for your skill level.</Tip>
            </FaqItem>
            <FaqItem q="How long does it take to complete a course?">
              <p>Duration varies based on your current speed, practice frequency, and target goals. Most users see significant improvement within 4–6 weeks of regular practice.</p>
            </FaqItem>
          </section>

          {/* Certificates */}
          <section id="certificates" className="faq-section">
            <h2 className="faq-section-title">Certificates</h2>
            <FaqItem q="How do I get a typing certificate?">
              <ol><li>Complete a certificate test</li><li>Achieve minimum required speed and accuracy</li><li>Verify your account details</li><li>Download your certificate</li></ol>
              <Tip title="Certificate Validity">Our certificates include a unique verification code and QR code for authenticity verification.</Tip>
            </FaqItem>
            <FaqItem q="Are your certificates recognized?">
              <p>Our certificates are designed for personal achievement and skill verification. Please check with your target organization about their specific requirements.</p>
            </FaqItem>
          </section>

          {/* Account */}
          <section id="account" className="faq-section">
            <h2 className="faq-section-title">Account &amp; Profile</h2>
            <FaqItem q="How do I update my profile information?">
              <ol><li>Log in to your account</li><li>Click on your profile picture/name</li><li>Select "Edit Profile"</li><li>Update your information</li><li>Save changes</li></ol>
            </FaqItem>
            <FaqItem q="Can I delete my account?">
              <ol><li>Go to Account Settings</li><li>Select "Delete Account"</li><li>Confirm your decision</li></ol>
              <Tip title="Important">Account deletion is permanent. Please download any certificates or results before deleting.</Tip>
            </FaqItem>
          </section>

          {/* Technical */}
          <section id="technical" className="faq-section">
            <h2 className="faq-section-title">Technical Issues</h2>
            <FaqItem q="What browsers are supported?">
              <ul><li>Google Chrome (recommended)</li><li>Mozilla Firefox</li><li>Microsoft Edge</li><li>Safari</li></ul>
              <Tip title="Best Performance">Use the latest version of Google Chrome or Firefox for best results.</Tip>
            </FaqItem>
            <FaqItem q="Why isn't my keyboard working correctly?">
              <ol><li>Check your keyboard language settings</li><li>Clear your browser cache</li><li>Disable browser extensions</li><li>Try a different browser</li></ol>
              <Tip title="Quick Fix">Most keyboard issues resolve by refreshing the page or restarting your browser.</Tip>
            </FaqItem>
          </section>

          {/* Payment */}
          <section id="payment" className="faq-section">
            <h2 className="faq-section-title">Payment &amp; Billing</h2>
            <FaqItem q="What payment methods do you accept?">
              <ul><li>Credit/Debit Cards</li><li>UPI</li><li>Net Banking</li><li>Digital Wallets</li></ul>
              <Tip title="Secure Payments">All payments are processed securely through our payment gateway partners.</Tip>
            </FaqItem>
            <FaqItem q="How do refunds work?">
              <ul><li>7-day refund window for courses</li><li>Must request refund in writing</li><li>Processed within 5–7 business days</li><li>Refunded to original payment method</li></ul>
            </FaqItem>
          </section>

          {/* Support */}
          <section id="support" className="faq-section">
            <h2 className="faq-section-title">Support &amp; Help</h2>
            <FaqItem q="How can I get help?">
              <ul><li>Email: support@typinghub.in</li><li>Live Chat (9 AM – 6 PM IST)</li><li>Help Documentation</li><li>Video Tutorials</li></ul>
              <Tip title="Quick Response">We aim to respond to all queries within 24 hours.</Tip>
            </FaqItem>
            <FaqItem q="Can I suggest new features?">
              <ul><li>Use the feedback form in your account</li><li>Email suggestions to feedback@typinghub.in</li><li>Participate in our user surveys</li></ul>
            </FaqItem>
          </section>

        </div>
      </div>
    </div>
  );
};

/* ── Sub-components ── */
const FaqItem: React.FC<{ q: string; children: React.ReactNode }> = ({ q, children }) => (
  <div className="faq-item">
    <div className="faq-q">
      <FontAwesomeIcon icon={faQuestionCircle} className="faq-q-icon" />
      <span>{q}</span>
    </div>
    <div className="faq-a">{children}</div>
  </div>
);

const Tip: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="faq-tip">
    <div className="faq-tip-header">
      <FontAwesomeIcon icon={faLightbulb} className="faq-tip-icon" />
      <h4>{title}</h4>
    </div>
    <p>{children}</p>
  </div>
);

export default FAQ;
