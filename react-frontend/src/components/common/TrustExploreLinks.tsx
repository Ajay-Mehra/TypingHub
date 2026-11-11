import React from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCompass,
  faKeyboard,
  faLanguage,
  faClipboardCheck,
  faGraduationCap,
  faBookOpen,
} from '@fortawesome/free-solid-svg-icons';
import SectionHead from './SectionHead';
import './TrustExploreLinks.css';

const LINKS = [
  { to: '/typing-test', icon: faKeyboard, color: 'blue', title: 'Free Typing Test', text: 'English or Hindi, 1 to 15 minutes, with a full error report.' },
  { to: '/hindi-typing-test', icon: faLanguage, color: 'green', title: 'Hindi Typing Test', text: 'Remington GAIL (Kruti Dev keys) or Inscript, in Unicode Mangal.' },
  { to: '/exam-wise-test', icon: faClipboardCheck, color: 'orange', title: 'Exam Wise Test', text: 'Free tests set to each exam’s time, speed and rules.' },
  { to: '/typing-course', icon: faGraduationCap, color: 'purple', title: 'Government Exam Typing Course', text: 'Premium exam passages and the 30-level typing course.' },
  { to: '/blog', icon: faBookOpen, color: 'blue', title: 'Exam Guides', text: 'Typing rules, speed targets and preparation guides.' },
];

/**
 * Closing section on the trust pages (About, FAQ, policies, Contact,
 * Support, Partners): links to the main practice areas so every trust page
 * passes visitors and crawlers on to the tests.
 */
const TrustExploreLinks: React.FC<{ id: string }> = ({ id }) => (
  <section className="th-scope trust-explore" aria-labelledby={id}>
    <SectionHead id={id} icon={faCompass} title="Practice on TypingHub" sub="Free tests in English and Hindi, exam-wise mocks, courses and guides." badge={`${LINKS.length} Sections`} />
    <div className="trust-explore-grid">
      {LINKS.map((l) => (
        <Link key={l.to} to={l.to} className={`th-card th-feature-card trust-explore-card ${l.color}`}>
          <div className={`th-icon ${l.color}`}><FontAwesomeIcon icon={l.icon} aria-hidden="true" /></div>
          <h3>{l.title}</h3>
          <p>{l.text}</p>
        </Link>
      ))}
    </div>
  </section>
);

export default TrustExploreLinks;
