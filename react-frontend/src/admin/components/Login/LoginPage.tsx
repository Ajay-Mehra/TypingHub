import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faKey,
  faGlobe,
  faKeyboard,
  faTrophy,
  faGraduationCap,
  faShoppingCart,
  faCheckCircle,
  faShieldHalved,
  faBriefcase,
  faBullhorn,
  faLocationDot,
  faUsers,
  faArrowRight,
  faHeart,
  faIndianRupeeSign,
  faCertificate,
  faLandmark,
  faNewspaper,
  faAward,
  faUserShield,
  faLock,
  faEnvelope
} from '@fortawesome/free-solid-svg-icons';
import Login from './Login';
import { API_CONFIG } from '../../../config/api';

import './LoginPage.css';

interface QuickLink {
  id: string;
  title: string;
  desc: string;
  icon: any;
  color: string;
  label: string;
  path: string;
}

interface AdminNotice {
  _id: string;
  type: 'recruitment' | 'announcement';
  title: string;
  body: string;
  roleType?: string;
  location?: string;
  openings?: number;
  applyUrl?: string;
  applyEmail?: string;
  deadline?: string | null;
  pinned?: boolean;
}

const SITE_URL = 'https://typinghub.in';
const ADMIN_PATH = '/admin-secret-9382xj';

/* Only http(s) links reach the apply button, even though the API already
   filters them — the board renders data an admin typed. */
const safeUrl = (value?: string): string => {
  if (!value) return '';
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString() : '';
  } catch {
    return '';
  }
};

const formatDeadline = (value?: string | null): string => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

/* Two full rows of four. Every path is a real route in App.tsx. */
const QUICK_LINKS: QuickLink[] = [
  { id: 'live-test', title: 'Live Typing Test', desc: 'Free daily timed test for upcoming exams', icon: faGlobe, color: 'blue', label: 'Mock Exam', path: '/live-typing-test' },
  { id: 'typing-test', title: 'Standard Practice', desc: 'Custom practice with WPM and accuracy analytics', icon: faKeyboard, color: 'green', label: 'Practice', path: '/typing-test' },
  { id: 'exam-wise', title: 'Exam Mocks', desc: 'Government exam patterns, department by department', icon: faTrophy, color: 'orange', label: 'Test Series', path: '/exam-wise-test' },
  { id: 'course', title: 'Typing Course', desc: 'Structured lessons from home row to exam speed', icon: faGraduationCap, color: 'purple', label: 'Learning', path: '/typing-course' },
  { id: 'cert-test', title: 'Certificate Test', desc: 'Graded test that issues a verifiable certificate', icon: faAward, color: 'blue', label: 'Certification', path: '/typing-certificate-test' },
  { id: 'certificate', title: 'Verify Certificate', desc: 'Check a candidate validation code instantly', icon: faCheckCircle, color: 'green', label: 'Compliance', path: '/certificate-verification' },
  { id: 'typegear', title: 'TypeGear Store', desc: 'Keyboards and gear at student-first pricing', icon: faShoppingCart, color: 'orange', label: 'Store', path: '/typegear' },
  { id: 'blog', title: 'Knowledge Hub', desc: 'Guides and exam updates published from the panel', icon: faNewspaper, color: 'purple', label: 'Content', path: '/blog' }
];

const FAQS = [
  {
    tag: 'Access',
    q: 'How do I get an admin account?',
    a: 'The Super Admin creates an email and password and assigns one department. You can sign in only after that account is issued, and only into the assigned department.'
  },
  {
    tag: 'Dashboard',
    q: 'What can I manage from the panel?',
    a: 'Typing passages, blog posts, TypeGear products and orders, courses and coupons, hero slides, live exams, certificates, and the recruitment board on this page.'
  },
  {
    tag: 'Sign In',
    q: 'I am locked out after failed sign-ins.',
    a: 'Five failed attempts lock that email for 15 minutes. Wait for the lock to clear, or use the forgot-password link to reset your credentials by email.'
  },
  {
    tag: 'Recruitment',
    q: 'Where do the job posts on this page come from?',
    a: 'From Ads & News → Recruitment & Notices inside the panel. Anything marked Published appears here publicly; drafts stay private until you publish them.'
  },
  {
    tag: 'Pricing',
    q: 'Is TypingHub free for students?',
    a: 'Practice tests, exam mocks, the typing engine and the certificate test are free. Courses carry a small charge — enough to keep the platform running, not to profit from aspirants.'
  },
  {
    tag: 'Certificates',
    q: 'How does certificate verification work?',
    a: 'Every certificate carries a unique validation code. Anyone — including an employer — can check it on our public verification portal without needing an account.'
  }
];

const LoginPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notices, setNotices] = useState<AdminNotice[]>([]);
  const [noticesLoaded, setNoticesLoaded] = useState(false);

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleClose = useCallback(() => setIsModalOpen(false), []);

  /* The board is optional furniture: if the API is down the page still works,
     it just renders without the notices section. */
  useEffect(() => {
    let cancelled = false;
    fetch(`${API_CONFIG.BASE_URL}/admin-notices/public`)
      .then(res => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then(data => {
        if (cancelled) return;
        setNotices(Array.isArray(data?.notices) ? data.notices : []);
        setNoticesLoaded(true);
      })
      .catch(() => { if (!cancelled) setNoticesLoaded(true); });
    return () => { cancelled = true; };
  }, []);

  const recruitment = notices.filter(n => n.type === 'recruitment');
  const announcements = notices.filter(n => n.type === 'announcement');

  /* Recruitment posts on an indexed page are eligible for Google Jobs, so each
     one is emitted as a JobPosting alongside the page's Organization data. */
  const jobPostingLd = recruitment.map(job => ({
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.body,
    datePosted: new Date().toISOString().split('T')[0],
    ...(job.deadline ? { validThrough: job.deadline } : {}),
    employmentType: (job.roleType || 'Full Time').toUpperCase().replace(/\s+/g, '_'),
    hiringOrganization: {
      '@type': 'Organization',
      name: 'TypingHub',
      sameAs: SITE_URL,
      logo: `${SITE_URL}/images/Main_LOGO.webp`
    },
    jobLocation: {
      '@type': 'Place',
      address: { '@type': 'PostalAddress', addressLocality: job.location || 'India', addressCountry: 'IN' }
    },
    ...(job.openings ? { totalJobOpenings: job.openings } : {})
  }));

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a }
    }))
  };

  return (
    <>
      <Helmet>
        <title>Admin Portal &amp; Careers — TypingHub</title>
        <meta
          name="description"
          content="TypingHub administrator portal and open roles. TypingHub makes government exam typing practice affordable for students who cannot pay premium coaching fees. View current openings and team announcements."
        />
        <meta name="robots" content="noindex, nofollow" />
        <link rel="canonical" href={`${SITE_URL}${ADMIN_PATH}`} />
        <meta property="og:title" content="Admin Portal & Careers — TypingHub" />
        <meta property="og:description" content="Open roles at TypingHub and secure access for platform administrators." />
        <meta property="og:url" content={`${SITE_URL}${ADMIN_PATH}`} />
        <meta property="og:image" content={`${SITE_URL}/images/Main_LOGO.webp`} />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'TypingHub',
          url: SITE_URL,
          logo: `${SITE_URL}/images/Main_LOGO.webp`,
          description: 'Affordable government exam typing practice for Indian students.'
        })}</script>
        <script type="application/ld+json">{JSON.stringify(faqLd)}</script>
        {jobPostingLd.map((ld, i) => (
          <script type="application/ld+json" key={i}>{JSON.stringify(ld)}</script>
        ))}
      </Helmet>

      <div className="admin-page">
        <div className="admin-shell">

          {/* ── Hero: same layout as the About / Support / Partners heroes ──
              Sign-in only. Operator accounts are created by the Super Admin
              inside the panel, so there is deliberately no sign-up button. */}
          <section className="admin-section admin-hero" aria-labelledby="admin-hero-title">
            <div className="ah-main">
              {/* Same left column as the Home hero: title with a gradient highlight,
                  lead, then buttons and chips on one row. */}
              <div className="ah-left">
                <h1 id="admin-hero-title" className="ah-title">
                  {'Admin Portal '}<span className="ah-highlight">&amp; Careers</span>
                </h1>
                <p className="ah-lead">
                  Secure sign-in for the TypingHub team, and open roles for people who want to join it.
                  Access is by invitation only.
                </p>
                <div className="ah-row">
                  <div className="ah-actions">
                    <button type="button" className="ah-btn ah-btn--primary" onClick={handleOpenModal}>
                      <FontAwesomeIcon icon={faKey} aria-hidden="true" />
                      <span>Administrator Login</span>
                      <FontAwesomeIcon icon={faArrowRight} className="ah-arrow" aria-hidden="true" />
                    </button>
                    {recruitment.length > 0 ? (
                      <a href="#admin-jobs" className="ah-btn ah-btn--secondary">
                        <FontAwesomeIcon icon={faBriefcase} aria-hidden="true" />
                        <span>Open Roles</span>
                      </a>
                    ) : (
                      <a href="/" className="ah-btn ah-btn--secondary">
                        <FontAwesomeIcon icon={faGlobe} aria-hidden="true" />
                        <span>Visit TypingHub</span>
                      </a>
                    )}
                  </div>
                  <ul className="ah-chips" aria-label="Access">
                    <li className="ah-chip"><FontAwesomeIcon icon={faUserShield} aria-hidden="true" /> Role-based access</li>
                    <li className="ah-chip"><FontAwesomeIcon icon={faEnvelope} aria-hidden="true" /> Invitation-only accounts</li>
                    <li className="ah-chip ah-chip--ok"><FontAwesomeIcon icon={faLock} aria-hidden="true" /> Secure sign-in</li>
                  </ul>
                </div>
              </div>
              <div className="ah-logo-pane" aria-hidden="true">
                <img src="/images/Main_LOGO.webp" alt="" className="ah-logo" width={145} height={145} />
              </div>
            </div>
          </section>

          {/* ── Recruitment ──────────────────────────────────────────── */}
          {noticesLoaded && recruitment.length > 0 && (
            <section className="admin-section admin-jobs" id="admin-jobs">
              <div className="admin-section-head">
                <span className="admin-section-eyebrow">We Are Hiring</span>
                <h2>Open roles on the TypingHub team</h2>
                <p>Help build the tooling that keeps government exam preparation affordable.</p>
              </div>

              <div className="admin-jobs-grid">
                {recruitment.map(job => {
                  const url = safeUrl(job.applyUrl);
                  const deadline = formatDeadline(job.deadline);
                  return (
                    <article key={job._id} className={`admin-job-card${job.pinned ? ' is-pinned' : ''}`}>
                      <div className="admin-job-head">
                        <span className="admin-job-icon"><FontAwesomeIcon icon={faBriefcase} /></span>
                        <div>
                          <h3>{job.title}</h3>
                          <div className="admin-job-meta">
                            {job.roleType && <span className="admin-chip">{job.roleType}</span>}
                            {job.location && (
                              <span className="admin-job-metaitem">
                                <FontAwesomeIcon icon={faLocationDot} /> {job.location}
                              </span>
                            )}
                            {!!job.openings && job.openings > 0 && (
                              <span className="admin-job-metaitem">
                                <FontAwesomeIcon icon={faUsers} /> {job.openings} {job.openings === 1 ? 'opening' : 'openings'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <p className="admin-job-body">{job.body}</p>

                      <div className="admin-job-foot">
                        {deadline
                          ? <span className="admin-job-deadline">Apply by {deadline}</span>
                          : <span className="admin-job-deadline is-open">Rolling applications</span>}
                        {url ? (
                          <a className="admin-btn admin-btn--sm" href={url} target="_blank" rel="noopener noreferrer">
                            Apply Now <FontAwesomeIcon icon={faArrowRight} />
                          </a>
                        ) : job.applyEmail ? (
                          <a className="admin-btn admin-btn--sm" href={`mailto:${job.applyEmail}`}>
                            Email Us <FontAwesomeIcon icon={faArrowRight} />
                          </a>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* ── Announcements ────────────────────────────────────────── */}
          {noticesLoaded && announcements.length > 0 && (
            <section className="admin-section admin-notices">
              <div className="admin-section-head">
                <span className="admin-section-eyebrow">Notice Board</span>
                <h2>Announcements for the admin team</h2>
              </div>

              <div className="admin-notice-list">
                {announcements.map(note => (
                  <article key={note._id} className={`admin-notice-item${note.pinned ? ' is-pinned' : ''}`}>
                    <span className="admin-notice-icon"><FontAwesomeIcon icon={faBullhorn} /></span>
                    <div>
                      <h3>{note.title}</h3>
                      <p>{note.body}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* ── Why this platform exists (motivation) ────────────────── */}
          <section className="admin-section admin-mission">
            <div className="admin-section-head">
              <span className="admin-section-eyebrow">Why We Do This</span>
              <h2>Premium preparation, priced for the students who need it most</h2>
              <p className="admin-lede">
                Aspirants who need a typing certificate most are often the ones who can least
                afford coaching. TypingHub closes that gap — exam-style practice at a fraction of the price.
              </p>
            </div>

            <div className="admin-mission-grid">
              <article className="admin-mission-card blue">
                <span className="admin-mission-icon"><FontAwesomeIcon icon={faIndianRupeeSign} /></span>
                <h3>Minimal charges, premium tooling</h3>
                <p>
                  Exam-accurate simulators, analytics and course material that would cost
                  thousands offline are kept at a price a student can actually pay.
                </p>
              </article>
              <article className="admin-mission-card green">
                <span className="admin-mission-icon"><FontAwesomeIcon icon={faLandmark} /></span>
                <h3>Built on the real exam patterns</h3>
                <p>
                  Mocks are built around each department's published pattern and timing,
                  with practice reports that show exactly where speed and accuracy slip.
                </p>
              </article>
              <article className="admin-mission-card orange">
                <span className="admin-mission-icon"><FontAwesomeIcon icon={faCertificate} /></span>
                <h3>Verifiable, not decorative</h3>
                <p>
                  Certificates carry a validation code any employer can check on our public
                  verification portal. A result here means something outside here.
                </p>
              </article>
              <article className="admin-mission-card purple">
                <span className="admin-mission-icon"><FontAwesomeIcon icon={faHeart} /></span>
                <h3>Your work is the reason it holds up</h3>
                <p>
                  Every passage you upload and every result you verify is one more aspirant
                  who walks in prepared instead of guessing. That is the job.
                </p>
              </article>
            </div>
          </section>

          {/* ── Quick links ──────────────────────────────────────────── */}
          <section className="admin-section admin-links">
            <div className="admin-section-head">
              <span className="admin-section-eyebrow">Platform Shortcuts</span>
              <h2>Jump straight into the product</h2>
              <p>The same pages an aspirant sees — useful for spot-checking after a content change.</p>
            </div>

            <div className="admin-links-grid">
              {QUICK_LINKS.map(card => (
                <a
                  key={card.id}
                  href={card.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`admin-link-card ${card.color}`}
                >
                  <span className="admin-link-badge">{card.label}</span>
                  <span className="admin-link-icon"><FontAwesomeIcon icon={card.icon} /></span>
                  <h3>{card.title}</h3>
                  <p>{card.desc}</p>
                  <span className="admin-link-cta">Open <FontAwesomeIcon icon={faArrowRight} /></span>
                </a>
              ))}
            </div>
          </section>

          {/* ── FAQ ──────────────────────────────────────────────────── */}
          <section className="admin-section admin-faq">
            <div className="admin-section-head">
              <span className="admin-section-eyebrow">Questions</span>
              <h2>Frequently asked questions</h2>
              <p>The things new administrators ask most often, answered.</p>
            </div>

            <div className="admin-faq-grid">
              {FAQS.map((faq, i) => (
                <article key={i} className="admin-faq-card">
                  <span className="admin-faq-pill">{faq.tag}</span>
                  <h3>{faq.q}</h3>
                  <p>{faq.a}</p>
                </article>
              ))}
            </div>
          </section>

          {/* ── Footer ───────────────────────────────────────────────── */}
          <footer className="admin-foot">
            <div className="admin-foot-love">
              <span className="admin-foot-heart"><FontAwesomeIcon icon={faHeart} /></span>
              <h2>Made with love in India, for India's students</h2>
              <p>
                Every feature here was built for the aspirant who prints one certificate, walks into
                one exam hall, and changes one family's year. That is who we work for.
              </p>
            </div>

            <div className="admin-foot-notes">
              <div className="admin-foot-note">
                <span className="admin-foot-note-icon"><FontAwesomeIcon icon={faShieldHalved} /></span>
                <div>
                  <h3>Authorised access only</h3>
                  <p>Every sign-in attempt is rate limited and locked out after repeated failures.</p>
                </div>
              </div>
              <div className="admin-foot-note">
                <span className="admin-foot-note-icon"><FontAwesomeIcon icon={faKeyboard} /></span>
                <div>
                  <h3>Looking for practice tests?</h3>
                  <p className="admin-foot-oneline">
                    <a href="/" target="_blank" rel="noopener noreferrer">typinghub.in</a> — free or near-free, on purpose.
                  </p>
                </div>
              </div>
            </div>
          </footer>
        </div>

        <Login isOpen={isModalOpen} onClose={handleClose} />
      </div>
    </>
  );
};

export default LoginPage;
