import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faHome,
  faKeyboard,
  faGraduationCap,
  faSitemap,
  faRobot,
  faExclamationTriangle
} from '@fortawesome/free-solid-svg-icons';
import '../styles/th-system.css';
import '../styles/th-doc.css';

const NotFound: React.FC = () => {
  return (
    <div id="notfound-page" className="th-scope th-doc" style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
      <Helmet>
        <title>404 - Page Not Found | TypingHub</title>
        <meta name="description" content="The page you requested could not be found. Return to TypingHub homepage to practice typing tests and government exam preparation." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <section className="doc-section doc-head is-centered" style={{ maxWidth: '640px', margin: '0 auto', textAlign: 'center', background: '#fff', padding: '48px 32px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
        <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '28px' }}>
          <FontAwesomeIcon icon={faExclamationTriangle} aria-hidden="true" />
        </div>

        <div style={{ display: 'inline-block', padding: '4px 14px', borderRadius: '999px', background: '#fef2f2', color: '#b91c1c', fontSize: '13px', fontWeight: '700', letterSpacing: '0.05em', marginBottom: '12px' }}>
          HTTP 404 STATUS
        </div>

        <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#0f172a', marginBottom: '12px', lineHeight: 1.2 }}>
          Page Not Found
        </h1>

        <p className="doc-head-lead" style={{ fontSize: '16px', color: '#64748b', marginBottom: '28px' }}>
          The path you requested does not exist or may have been relocated. Use the navigation links below to find what you are looking for.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center', marginBottom: '24px' }}>
          <Link
            to="/"
            className="th-btn"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 20px', borderRadius: '8px', background: '#2563eb', color: '#fff', textDecoration: 'none', fontWeight: '600', fontSize: '14px' }}
          >
            <FontAwesomeIcon icon={faHome} aria-hidden="true" />
            Home
          </Link>

          <Link
            to="/typing-test"
            className="th-btn"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 20px', borderRadius: '8px', background: '#f1f5f9', color: '#1e293b', textDecoration: 'none', fontWeight: '600', fontSize: '14px', border: '1px solid #cbd5e1' }}
          >
            <FontAwesomeIcon icon={faKeyboard} aria-hidden="true" />
            Typing Test
          </Link>

          <Link
            to="/courses"
            className="th-btn"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 20px', borderRadius: '8px', background: '#f1f5f9', color: '#1e293b', textDecoration: 'none', fontWeight: '600', fontSize: '14px', border: '1px solid #cbd5e1' }}
          >
            <FontAwesomeIcon icon={faGraduationCap} aria-hidden="true" />
            Courses
          </Link>
        </div>

        <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '20px', display: 'flex', justifyContent: 'center', gap: '20px', fontSize: '13px', color: '#64748b' }}>
          <a href="/llms.txt" style={{ color: '#2563eb', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <FontAwesomeIcon icon={faRobot} aria-hidden="true" />
            Agent Guide (llms.txt)
          </a>
          <span>•</span>
          <a href="/sitemap.xml" style={{ color: '#2563eb', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <FontAwesomeIcon icon={faSitemap} aria-hidden="true" />
            XML Sitemap
          </a>
        </div>
      </section>
    </div>
  );
};

export default NotFound;
