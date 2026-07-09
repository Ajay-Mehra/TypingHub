import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheckCircle, faShieldAlt, faUserTie, faClipboardCheck,
  faBook, faHeadset, faRocket, faChartBar,
  faCertificate, faLightbulb
} from '@fortawesome/free-solid-svg-icons';
import './Declaration.css';

const sidebarLinks = [
  { id: 'purpose',       label: 'Purpose & Mission' },
  { id: 'commitments',   label: 'Our Commitments' },
  { id: 'quality',       label: 'Quality Assurance' },
  { id: 'fairness',      label: 'Fair Practice' },
  { id: 'transparency',  label: 'Transparency' },
  { id: 'accessibility', label: 'Accessibility' },
  { id: 'support',       label: 'User Support' },
  { id: 'updates',       label: 'Platform Updates' },
  { id: 'compliance',    label: 'Legal Compliance' },
  { id: 'feedback',      label: 'User Feedback' },
];

const sections = [
  {
    id: 'purpose', icon: faRocket, color: '#1976d2',
    title: 'Purpose & Mission',
    body: 'TypingHub.in is dedicated to providing high-quality typing practice and assessment tools to help individuals improve their typing skills and prepare for various government examinations.',
    cards: [
      { icon: faLightbulb, color: '#fbc02d', heading: 'Mission Statement', text: 'To provide accessible, reliable, and comprehensive typing practice resources that empower users to excel in their typing tests and professional endeavors.' }
    ],
    list: []
  },
  {
    id: 'commitments', icon: faClipboardCheck, color: '#43a047',
    title: 'Our Commitments',
    body: '',
    list: ['Providing accurate and reliable typing tests', 'Maintaining platform availability and performance', 'Ensuring data security and privacy', 'Offering comprehensive learning resources', 'Delivering timely support and assistance'],
    cards: [
      { icon: faChartBar, color: '#1976d2', heading: 'Platform Availability', text: 'We strive to maintain 99.9% uptime for our services, with scheduled maintenance during off-peak hours.' },
      { icon: faHeadset, color: '#43a047', heading: 'Response Time', text: 'Support tickets are addressed within 24 hours, with critical issues receiving priority attention.' }
    ]
  },
  {
    id: 'quality', icon: faCertificate, color: '#fbc02d',
    title: 'Quality Assurance',
    body: '',
    list: ['Regular testing and validation of typing passages', 'Continuous monitoring of system performance', 'Periodic audits of test accuracy', 'Implementation of user feedback'],
    cards: [
      { icon: faShieldAlt, color: '#fbc02d', heading: 'Accuracy Measurement', text: 'Our typing tests use standardized algorithms to ensure consistent and fair evaluation of speed and accuracy.' }
    ]
  },
  {
    id: 'fairness', icon: faUserTie, color: '#8e24aa',
    title: 'Fair Practice',
    body: '',
    list: ['Standardized test conditions', 'Transparent evaluation criteria', 'Equal access to resources', 'Non-discriminatory practices'],
    cards: [
      { icon: faShieldAlt, color: '#8e24aa', heading: 'Test Integrity', text: 'We implement various security measures to prevent unfair practices and maintain test credibility.' }
    ]
  },
  {
    id: 'transparency', icon: faBook, color: '#1976d2',
    title: 'Transparency',
    body: '',
    list: ['Clear display of all charges', 'No hidden fees or costs', 'Transparent refund policies'],
    cards: [
      { icon: faChartBar, color: '#1976d2', heading: 'Performance Evaluation', text: 'All typing test results are calculated using transparent methods, with detailed breakdowns available to users.' }
    ]
  },
  {
    id: 'accessibility', icon: faClipboardCheck, color: '#43a047',
    title: 'Accessibility',
    body: '',
    list: ['Supporting multiple devices and browsers', 'Providing keyboard navigation options', 'Offering content in multiple languages', 'Implementing accessibility standards'],
    cards: [
      { icon: faLightbulb, color: '#fbc02d', heading: 'Universal Access', text: 'Our platform is designed to be usable by people with different abilities and technical backgrounds.' }
    ]
  },
  {
    id: 'support', icon: faHeadset, color: '#fbc02d',
    title: 'User Support',
    body: '',
    list: ['Email support: Contact@typinghub.in', 'Live chat assistance', 'Help documentation', 'Video tutorials'],
    cards: [
      { icon: faHeadset, color: '#43a047', heading: 'Response Guarantee', text: 'We aim to respond to all support queries within 24 hours, with most issues resolved within 48 hours.' }
    ]
  },
  {
    id: 'updates', icon: faChartBar, color: '#8e24aa',
    title: 'Platform Updates',
    body: '',
    list: ['Regular feature updates', 'Security patches', 'Performance optimizations', 'Content additions'],
    cards: [
      { icon: faChartBar, color: '#8e24aa', heading: 'Update Communication', text: 'All significant platform changes are communicated to users in advance through email notifications and platform announcements.' }
    ]
  },
  {
    id: 'compliance', icon: faShieldAlt, color: '#1976d2',
    title: 'Legal Compliance',
    body: '',
    list: ['Data protection regulations', 'Privacy laws', 'Consumer protection guidelines', 'Educational standards'],
    cards: [
      { icon: faCertificate, color: '#1976d2', heading: 'Certification Standards', text: 'Our typing certificates comply with relevant educational and professional standards while clearly stating their scope and limitations.' }
    ]
  },
  {
    id: 'feedback', icon: faLightbulb, color: '#43a047',
    title: 'User Feedback',
    body: '',
    list: ['Regular user surveys', 'Feature request system', 'Bug reporting channels', 'Community discussions'],
    cards: [
      { icon: faLightbulb, color: '#fbc02d', heading: 'Continuous Improvement', text: 'User feedback is regularly reviewed and incorporated into our development roadmap to enhance the platform.' }
    ]
  },
];

const Declaration: React.FC = () => {
  const [activeSection, setActiveSection] = useState('purpose');

  useEffect(() => {
    window.scrollTo(0, 0);
    const handleScroll = () => {
      let found = 'purpose';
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
    <div id="declaration-page">
      <Helmet>
        <title>Declaration — TypingHub</title>
        <meta name="description" content="Read about TypingHub's commitments, standards, and policies for providing quality typing education and practice." />
      </Helmet>

      {/* Hero */}
      <div className="decl-hero">
        <div className="decl-hero-inner">
          <h1>Declaration &amp; Commitments</h1>
          <p>Our promise to deliver the highest standards in typing education, practice, and support for all government exam aspirants.</p>
        </div>
      </div>

      {/* Body */}
      <div className="decl-body">

        {/* Sidebar */}
        <aside className="decl-sidebar">
          <div className="decl-sidebar-card">
            <h2 className="decl-sidebar-title">Contents</h2>
            <ul className="decl-sidebar-list">
              {sidebarLinks.map(link => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    className={`decl-sidebar-link ${activeSection === link.id ? 'active' : ''}`}
                    onClick={e => { e.preventDefault(); scrollToSection(link.id); }}
                  >
                    <FontAwesomeIcon icon={faCheckCircle} className="decl-sidebar-icon" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Sections */}
        <div className="decl-sections">
          {sections.map((s, i) => (
            <section id={s.id} key={s.id} className="decl-section">
              <div className="decl-section-header">
                <div className="decl-section-icon" style={{ background: s.color }}>
                  <FontAwesomeIcon icon={s.icon} />
                </div>
                <h2 className="decl-section-title">{s.title}</h2>
              </div>

              {s.body && <p className="decl-section-body">{s.body}</p>}

              {s.list.length > 0 && (
                <ul className="decl-list">
                  {s.list.map((item, j) => (
                    <li key={j}>
                      <FontAwesomeIcon icon={faCheckCircle} className="decl-list-icon" />
                      {item}
                    </li>
                  ))}
                </ul>
              )}

              {s.cards.map((c, j) => (
                <div className="decl-card" key={j}>
                  <div className="decl-card-header">
                    <FontAwesomeIcon icon={c.icon} style={{ color: c.color }} className="decl-card-icon" />
                    <h4>{c.heading}</h4>
                  </div>
                  <p>{c.text}</p>
                </div>
              ))}

              {i === sections.length - 1 && (
                <p className="decl-last-updated">Last Updated: March 15, 2024</p>
              )}
            </section>
          ))}
        </div>
      </div>

      {/* Scroll to top handled by global ScrollToTopButton */}
    </div>
  );
};

export default Declaration;
