import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheckCircle,
  faChartLine,
  faEnvelope,
  faExclamationCircle,
  faHandshake,
  faPaperPlane,
  faPercent,
  faShieldAlt,
  faSpinner,
  faUsers,
  faWallet,
  faGraduationCap,
  faVideo,
  faGlobe,
  faLaptopCode,
  faArrowRight,
  faChevronRight,
  faClock,
  faLayerGroup
} from '@fortawesome/free-solid-svg-icons';
import { PARTNER_TYPES, courseAffiliateApi, formatInr, formatRate } from '../services/courseAffiliate';
import '../styles/th-system.css';
import './AboutUs.css'; // shared unscoped hero/chip/KPI rules
import './Partners.css';
import TrustExploreLinks from '../components/common/TrustExploreLinks';

const empty = {
  fullName: '',
  email: '',
  mobile: '',
  partnerType: 'teacher',
  youtubeUrl: '',
  instagramUrl: '',
  telegramUrl: '',
  websiteUrl: '',
  brandName: '',
  primaryAudience: '',
  audienceSize: '',
  niche: '',
  preferredCode: '',
  message: ''
};

interface ProgramInfo {
  email: string;
  open: boolean;
  defaultBps: number;
  minBps: number;
  maxBps: number;
  holdDays: number;
  windowDays: number;
  minimumPayoutPaise: number;
}

const Partners: React.FC = () => {
  const [form, setForm] = useState(empty);
  const [info, setInfo] = useState<ProgramInfo>({
    email: '',
    open: true,
    defaultBps: 2500,
    minBps: 500,
    maxBps: 5000,
    holdDays: 7,
    windowDays: 30,
    minimumPayoutPaise: 50000
  });
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    courseAffiliateApi
      .config()
      .then((config) => {
        setInfo({
          email: String(config.partnershipEmail || ''),
          open: config.applicationsEnabled !== false && config.programEnabled !== false,
          defaultBps: Number(config.defaultCommissionBps) || 2500,
          minBps: Number(config.minCommissionBps) || 500,
          maxBps: Number(config.maxCommissionBps) || 5000,
          holdDays: Number(config.holdDays) || 7,
          windowDays: Number(config.attributionWindowDays) || 30,
          minimumPayoutPaise: Number(config.minimumPayoutPaise) || 50000
        });
      })
      .catch(() => undefined);
  }, []);

  const set =
    (key: keyof typeof empty) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm((current) => ({ ...current, [key]: event.target.value }));
    };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await courseAffiliateApi.apply(form);
      setDone(true);
      setForm(empty);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit the application.');
    } finally {
      setSaving(false);
    }
  };

  const scrollToForm = () => {
    const el = document.getElementById('pt-form-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const mailto = info.email
    ? `mailto:${info.email}?subject=${encodeURIComponent('TypingHub Course / Affiliate Partnership Query')}`
    : '';

  const kpis = [
    {
      icon: faPercent,
      tone: 'kpi-blue',
      value: formatRate(info.defaultBps),
      label: 'Standard Commission',
      sub: `Range: ${formatRate(info.minBps)}–${formatRate(info.maxBps)}`
    },
    {
      icon: faClock,
      tone: 'kpi-green',
      value: `${info.windowDays}-Day Cookie`,
      label: 'Referral Window',
      sub: 'Fair attribution window'
    },
    {
      icon: faShieldAlt,
      tone: 'kpi-orange',
      value: `${info.holdDays}-Day Clearance`,
      label: 'Payout Hold Cycle',
      sub: 'Transparent return safety'
    },
    {
      icon: faWallet,
      tone: 'kpi-purple',
      value: formatInr(info.minimumPayoutPaise),
      label: 'Minimum Payout',
      sub: 'Direct UPI or Bank NEFT'
    }
  ];

  const whoCanApply = [
    {
      icon: faGraduationCap,
      color: '#2563eb',
      bg: '#eff6ff',
      title: 'Coaching Teachers & Institutes',
      desc: 'Typing instructors, shorthand coaching academies, and computer training centers training aspirants for SSC, High Courts & RRB NTPC.'
    },
    {
      icon: faVideo,
      color: '#ea580c',
      bg: '#fff7ed',
      title: 'YouTube & Social Educators',
      desc: 'Creators running typing tutorial channels, exam strategy updates, and competitive exam preparation communities across India.'
    },
    {
      icon: faUsers,
      color: '#16a34a',
      bg: '#f0fdf4',
      title: 'Telegram & WhatsApp Groups',
      desc: 'Admin mentors who guide large groups of students with exam notifications, typing speed test schedules, and syllabus updates.'
    },
    {
      icon: faGlobe,
      color: '#9333ea',
      bg: '#faf5ff',
      title: 'Educational Websites & Portals',
      desc: 'Sarkari result portals, job notification aggregators, and exam prep blogs wanting to offer verified typing assessment tools.'
    }
  ];

  return (
    <div id="partners-page" className="about-page">
      <Helmet>
        <title>Become a TypingHub Partner &amp; Affiliate — TypingHub.in</title>
        <meta
          name="description"
          content="Teachers, coaching institutes, and educators can promote TypingHub courses and earn transparent commissions on verified student enrollments."
        />
        <meta
          name="keywords"
          content="typinghub partner, typing affiliate program, typing coaching partnership, typing course referral, earn with typinghub"
        />
        <link rel="canonical" href="https://typinghub.in/partners" />
        <meta property="og:title" content="Become a TypingHub Partner & Education Affiliate" />
        <meta
          property="og:description"
          content="Earn commission on every verified course sale by sharing TypingHub's exam-pattern typing practice with your students."
        />
        <meta property="og:url" content="https://typinghub.in/partners" />
        <meta property="og:image" content="https://typinghub.in/images/og/partners.jpg" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="TypingHub" />
      </Helmet>

      {/* 0. Top Operational Strip */}
      <aside className="au-strip au-strip-top" aria-label="Partner program operational status">
        <div className="au-strip-inner">
          <div className="au-strip-badge">
            <FontAwesomeIcon icon={faHandshake} className="au-strip-badge-icon" />
            <div>
              <span>Official Educator &amp; Partner Network</span>
              <strong>Direct Course Affiliate &amp; Academy Collaboration Console</strong>
            </div>
          </div>
          <div className="au-strip-note">
            <FontAwesomeIcon icon={faCheckCircle} />
            <span>Commission on verified course sales · New Delhi, India</span>
          </div>
        </div>
      </aside>

      <div className="about-content-wrapper">
        {/* 1. Hero Section */}
        <section className="about-section about-hero-section">
          <div className="about-hero-top-row">
            <nav className="about-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <FontAwesomeIcon icon={faChevronRight} className="bc-sep" />
              <span>Programs</span>
              <FontAwesomeIcon icon={faChevronRight} className="bc-sep" />
              <span className="bc-current">Become a Partner</span>
            </nav>
            <div className="about-hero-status-pill">
              <span className="live-pulse-dot" aria-hidden="true"></span>
              <span>INDEPENDENT PRACTICE PLATFORM · SINCE 2023 · NEW DELHI, INDIA</span>
            </div>
          </div>

          <div className="about-hero-main">
            <div className="about-hero-left">
              <h1 className="about-hero-title">
                Become a TypingHub <span className="hero-title-highlight">Partner &amp; Affiliate</span>
              </h1>

              <p className="about-hero-lead">
                Help your students and community practise for government typing tests on TypingHub. Earn
                transparent commissions on every verified course enrollment, with a live dashboard of your
                clicks, verified sales and commission, and bank/UPI payouts.
              </p>

              <div className="about-hero-trust-row">
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faPercent} aria-hidden="true" /> {formatRate(info.defaultBps)} Standard Commission
                </span>
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faShieldAlt} aria-hidden="true" /> Verified Sales Tracking
                </span>
                <span className="trust-chip">
                  <FontAwesomeIcon icon={faWallet} aria-hidden="true" /> UPI / Bank NEFT Settlement
                </span>
                <span className="trust-chip trust-chip--free">
                  100% Free Core Access
                </span>
              </div>

              {/* Compact Action Buttons */}
              <div className="about-hero-actions">
                <button
                  type="button"
                  className="about-btn about-btn-primary"
                  onClick={scrollToForm}
                >
                  <FontAwesomeIcon icon={faPaperPlane} />
                  <span>Apply for Partnership</span>
                  <FontAwesomeIcon icon={faArrowRight} className="btn-arrow" />
                </button>
                <Link to="/affiliate/dashboard" className="about-btn about-btn-secondary">
                  <FontAwesomeIcon icon={faLaptopCode} />
                  <span>Partner Dashboard</span>
                </Link>
                <Link to="/typing-course" className="about-btn about-btn-ghost">
                  <FontAwesomeIcon icon={faLayerGroup} />
                  <span>Explore Courses</span>
                </Link>
                {mailto ? (
                  <a href={mailto} className="about-btn about-btn-outline">
                    <FontAwesomeIcon icon={faEnvelope} />
                    <span>Email Partner Desk</span>
                  </a>
                ) : (
                  <Link to="/contact-us" className="about-btn about-btn-outline">
                    <FontAwesomeIcon icon={faEnvelope} />
                    <span>Partner Desk</span>
                  </Link>
                )}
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

        {/* 2. Key Programme Facts Grid */}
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

        {/* 3. Who Can Apply Grid */}
        <section className="about-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faUsers} className="about-head-icon" />
                Who Can Join the Partner Network
              </h2>
              <p>We welcome educators, instructors, and communities committed to transparent exam preparation</p>
            </div>
            <span className="about-count-badge">4 Partner Categories</span>
          </div>

          <div className="pt-cards-grid">
            {whoCanApply.map((item, idx) => (
              <div className="pt-card" key={idx}>
                <div className="pt-card-head">
                  <div
                    className="pt-card-icon"
                    style={{ background: item.bg, color: item.color }}
                  >
                    <FontAwesomeIcon icon={item.icon} />
                  </div>
                  <h3>{item.title}</h3>
                </div>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Two-Column Split: Program Terms + Application Form */}
        <section className="about-section" id="pt-form-section">
          <div className="about-section-head">
            <div className="section-head-title-wrap">
              <h2>
                <FontAwesomeIcon icon={faHandshake} className="about-head-icon" />
                Partner Application &amp; Commission Guidelines
              </h2>
              <p>Submit your channels or institute details. We usually review applications within two working days.</p>
            </div>
            <span className="about-count-badge">{info.open ? 'Applications Open' : 'Applications Closed'}</span>
          </div>

          <div className="pt-split-grid">
            {/* Left Column: Guidelines & Transparency */}
            <div className="pt-info-stack">
              <div className="pt-info-card">
                <div className="pt-info-card-head">
                  <FontAwesomeIcon icon={faChartLine} style={{ color: '#2563eb' }} />
                  <h3>Attribution &amp; Payout Rules</h3>
                </div>
                <div className="pt-info-rows">
                  <div className="pt-info-row">
                    <span className="pt-info-label">Commission Rate</span>
                    <span className="pt-info-val">{formatRate(info.defaultBps)} of student purchase</span>
                  </div>
                  <div className="pt-info-row">
                    <span className="pt-info-label">Cookie Duration</span>
                    <span className="pt-info-val">{info.windowDays} Days</span>
                  </div>
                  <div className="pt-info-row">
                    <span className="pt-info-label">Clearance Hold</span>
                    <span className="pt-info-val">{info.holdDays} Days after purchase</span>
                  </div>
                  <div className="pt-info-row">
                    <span className="pt-info-label">Minimum Payout</span>
                    <span className="pt-info-val">{formatInr(info.minimumPayoutPaise)}</span>
                  </div>
                  <div className="pt-info-row">
                    <span className="pt-info-label">Payout Methods</span>
                    <span className="pt-info-val">UPI ID / Bank NEFT</span>
                  </div>
                </div>
              </div>

              <div className="pt-info-card">
                <div className="pt-info-card-head">
                  <FontAwesomeIcon icon={faShieldAlt} style={{ color: '#16a34a' }} />
                  <h3>Honest Promotion Standards</h3>
                </div>
                <ul className="pt-rules-list">
                  <li>
                    <FontAwesomeIcon icon={faCheckCircle} />
                    <span>You promote official TypingHub courses; students enroll directly with authentic credentials.</span>
                  </li>
                  <li>
                    <FontAwesomeIcon icon={faCheckCircle} />
                    <span>Refunded course enrollments reverse commissions automatically in compliance with refund policy.</span>
                  </li>
                  <li>
                    <FontAwesomeIcon icon={faCheckCircle} />
                    <span>Self-referral abuse (buying through your own link or code) is strictly prohibited and earns zero commission.</span>
                  </li>
                  <li>
                    <FontAwesomeIcon icon={faCheckCircle} />
                    <span>Partners must transparently disclose affiliate relations when promoting on YouTube or social platforms.</span>
                  </li>
                </ul>
              </div>

              <div className="pt-info-card">
                <div className="pt-info-card-head">
                  <FontAwesomeIcon icon={faPercent} style={{ color: '#ea580c' }} />
                  <h3>Commission &amp; Payouts</h3>
                </div>
                {/* Figures come from the live programme settings, so this card
                    always matches what the backend actually pays. */}
                <div className="pt-info-rows">
                  <div className="pt-info-row">
                    <span className="pt-info-label">Commission per sale</span>
                    <span className="pt-info-val">{`${info.defaultBps / 100}% of the amount paid`}</span>
                  </div>
                  <div className="pt-info-row">
                    <span className="pt-info-label">Referral link remembered</span>
                    <span className="pt-info-val">{`${info.windowDays} days`}</span>
                  </div>
                  <div className="pt-info-row">
                    <span className="pt-info-label">Pending before payout</span>
                    <span className="pt-info-val">{`${info.holdDays} days (refund window)`}</span>
                  </div>
                  <div className="pt-info-row">
                    <span className="pt-info-label">Minimum payout</span>
                    <span className="pt-info-val">{`₹${Math.round(info.minimumPayoutPaise / 100)} by UPI or bank`}</span>
                  </div>
                </div>
              </div>

              <div className="pt-info-card">
                <div className="pt-info-card-head">
                  <FontAwesomeIcon icon={faLaptopCode} style={{ color: '#0284c7' }} />
                  <h3>Affiliate Enablement Tools</h3>
                </div>
                <ul className="pt-rules-list">
                  <li>
                    <FontAwesomeIcon icon={faCheckCircle} />
                    <span>Live dashboard with your clicks, verified sales and commission.</span>
                  </li>
                  <li>
                    <FontAwesomeIcon icon={faCheckCircle} />
                    <span>Personalized discount coupon codes for your coaching students.</span>
                  </li>
                  <li>
                    <FontAwesomeIcon icon={faCheckCircle} />
                    <span>Monthly ledger statements in your dashboard, with bank/UPI payout receipts.</span>
                  </li>
                </ul>
              </div>

              <div className="pt-info-card" style={{ background: '#f8fafc' }}>
                <div className="pt-info-card-head">
                  <FontAwesomeIcon icon={faEnvelope} style={{ color: '#9333ea' }} />
                  <h3>Have Questions Before Applying?</h3>
                </div>
                <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 12px', lineHeight: 1.5 }}>
                  Email us directly about institutional licensing or customized batch access:
                </p>
                {mailto ? (
                  <a href={mailto} className="th-btn th-btn--secondary" style={{ width: '100%' }}>
                    <FontAwesomeIcon icon={faEnvelope} />
                    <span>Email Partner Desk ({info.email})</span>
                  </a>
                ) : (
                  <Link to="/contact-us" className="th-btn th-btn--secondary" style={{ width: '100%' }}>
                    <FontAwesomeIcon icon={faEnvelope} />
                    <span>Contact Candidate Desk</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Right Column: Application Form */}
            <div className="pt-form-card">
              {done ? (
                <div className="pt-success-box" role="status">
                  <FontAwesomeIcon icon={faCheckCircle} className="pt-success-icon" />
                  <h3>Application Submitted Successfully!</h3>
                  <p>
                    Thank you for applying to the TypingHub Partner Network. We usually review applications
                    within two working days and will email you with your unique affiliate tracking code.
                  </p>
                  <button
                    type="button"
                    className="pt-submit-btn"
                    onClick={() => setDone(false)}
                  >
                    Submit Another Application
                  </button>
                </div>
              ) : (
                <>
                  <div className="pt-form-head">
                    <h3>Partner Enrollment Form</h3>
                    <p>
                      Add at least one active channel, website or coaching institute name so we can verify
                      your student community.
                    </p>
                  </div>

                  {!info.open && (
                    <div className="pt-error-box" role="status">
                      <FontAwesomeIcon icon={faExclamationCircle} />
                      <span>Applications are temporarily closed. You can still reach us via email.</span>
                    </div>
                  )}

                  {error && (
                    <div className="pt-error-box" role="alert">
                      <FontAwesomeIcon icon={faExclamationCircle} />
                      <span>{error}</span>
                    </div>
                  )}

                  <form onSubmit={submit}>
                    <div className="pt-form-grid">
                      <div className="pt-field">
                        <label htmlFor="pt-name">
                          Full Name <span className="pt-req">*</span>
                        </label>
                        <input
                          type="text"
                          id="pt-name"
                          value={form.fullName}
                          onChange={set('fullName')}
                          placeholder="e.g. Vikas Sharma"
                          required
                          autoComplete="name"
                        />
                      </div>

                      <div className="pt-field">
                        <label htmlFor="pt-email">
                          Email Address <span className="pt-req">*</span>
                        </label>
                        <input
                          type="email"
                          id="pt-email"
                          value={form.email}
                          onChange={set('email')}
                          placeholder="e.g. vikas@coaching.com"
                          required
                          autoComplete="email"
                        />
                      </div>

                      <div className="pt-field">
                        <label htmlFor="pt-mobile">
                          Mobile Number <span className="pt-req">*</span>
                        </label>
                        <input
                          type="text"
                          id="pt-mobile"
                          inputMode="numeric"
                          value={form.mobile}
                          onChange={set('mobile')}
                          required
                          autoComplete="tel"
                          placeholder="10-digit mobile number"
                        />
                      </div>

                      <div className="pt-field">
                        <label htmlFor="pt-type">
                          Partner Category <span className="pt-req">*</span>
                        </label>
                        <select
                          id="pt-type"
                          value={form.partnerType}
                          onChange={set('partnerType')}
                          required
                        >
                          {PARTNER_TYPES.map((type) => (
                            <option key={type.id} value={type.id}>
                              {type.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="pt-field">
                        <label htmlFor="pt-brand">
                          Coaching / Brand Name <span className="pt-opt">(Optional)</span>
                        </label>
                        <input
                          type="text"
                          id="pt-brand"
                          value={form.brandName}
                          onChange={set('brandName')}
                          placeholder="e.g. Apex Typing Institute"
                        />
                      </div>

                      <div className="pt-field">
                        <label htmlFor="pt-yt">
                          YouTube Channel Link <span className="pt-opt">(Optional)</span>
                        </label>
                        <input
                          type="text"
                          id="pt-yt"
                          value={form.youtubeUrl}
                          onChange={set('youtubeUrl')}
                          placeholder="https://youtube.com/@channel"
                        />
                      </div>

                      <div className="pt-field">
                        <label htmlFor="pt-tg">
                          Telegram Channel / Group <span className="pt-opt">(Optional)</span>
                        </label>
                        <input
                          type="text"
                          id="pt-tg"
                          value={form.telegramUrl}
                          onChange={set('telegramUrl')}
                          placeholder="https://t.me/channel"
                        />
                      </div>

                      <div className="pt-field">
                        <label htmlFor="pt-ig">
                          Instagram Profile <span className="pt-opt">(Optional)</span>
                        </label>
                        <input
                          type="text"
                          id="pt-ig"
                          value={form.instagramUrl}
                          onChange={set('instagramUrl')}
                          placeholder="https://instagram.com/profile"
                        />
                      </div>

                      <div className="pt-field">
                        <label htmlFor="pt-web">
                          Website / Blog URL <span className="pt-opt">(Optional)</span>
                        </label>
                        <input
                          type="text"
                          id="pt-web"
                          value={form.websiteUrl}
                          onChange={set('websiteUrl')}
                          placeholder="https://mywebsite.com"
                        />
                      </div>

                      <div className="pt-field">
                        <label htmlFor="pt-size">
                          Approximate Student / Follower Count <span className="pt-opt">(Optional)</span>
                        </label>
                        <input
                          type="text"
                          id="pt-size"
                          value={form.audienceSize}
                          onChange={set('audienceSize')}
                          placeholder="e.g. 500 students or 25K followers"
                        />
                      </div>

                      <div className="pt-field">
                        <label htmlFor="pt-aud">
                          Primary Exam Focus <span className="pt-opt">(Optional)</span>
                        </label>
                        <input
                          type="text"
                          id="pt-aud"
                          value={form.primaryAudience}
                          onChange={set('primaryAudience')}
                          placeholder="e.g. SSC CGL / CHSL, High Court, Police"
                        />
                      </div>

                      <div className="pt-field">
                        <label htmlFor="pt-code">
                          Preferred Affiliate Code <span className="pt-opt">(Optional)</span>
                        </label>
                        <input
                          type="text"
                          id="pt-code"
                          value={form.preferredCode}
                          onChange={set('preferredCode')}
                          placeholder="4–16 uppercase letters or numbers"
                        />
                      </div>

                      <div className="pt-field pt-field-full">
                        <label htmlFor="pt-msg">
                          Message or Collaboration Proposal <span className="pt-opt">(Optional)</span>
                        </label>
                        <textarea
                          id="pt-msg"
                          rows={4}
                          value={form.message}
                          onChange={set('message')}
                          placeholder="Tell us about your teaching experience, typical student batches, or requested course features…"
                        />
                      </div>
                    </div>

                    <button
                      className="pt-submit-btn"
                      type="submit"
                      disabled={!info.open || saving}
                    >
                      <FontAwesomeIcon
                        icon={saving ? faSpinner : faPaperPlane}
                        className={saving ? 'fa-spin' : undefined}
                        aria-hidden="true"
                      />
                      <span>{saving ? 'Submitting Application…' : 'Submit Partner Application'}</span>
                    </button>

                    <div className="pt-form-note">
                      <FontAwesomeIcon icon={faShieldAlt} />
                      <p style={{ margin: 0 }}>
                        We never ask for bank account details here. Bank / UPI details are only configured
                        inside your verified partner dashboard after approval. By applying you agree to our{' '}
                        <Link to="/privacy-policy">Privacy Policy</Link> and{' '}
                        <Link to="/terms-of-service">Terms of Service</Link>.
                      </p>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </section>

        {/* 5. Support Guarantee Strip */}
        <aside className="home-support-strip" aria-label="Partner support guarantee banner">
          <div className="home-support-icon" aria-hidden="true">
            <FontAwesomeIcon icon={faHandshake} />
          </div>
          <div className="home-support-copy">
            <span className="home-support-eyebrow">INSTITUTIONAL &amp; COACHING ALLIANCES</span>
            <h2>Need bulk student batch access or institutional licensing?</h2>
            <p>
              Email founder@typinghub.in about custom typing software integration, private institute leaderboards,
              or specialized mock exams for state recruitment drives.
            </p>
          </div>
          <div className="home-support-actions">
            <Link to="/contact-us" className="th-btn th-btn--primary">
              <FontAwesomeIcon icon={faEnvelope} />
              <span>Contact Institutional Desk</span>
            </Link>
            <Link to="/affiliate/dashboard" className="th-btn th-btn--secondary">
              <FontAwesomeIcon icon={faLaptopCode} />
              <span>Partner Dashboard</span>
            </Link>
          </div>
        </aside>

        <TrustExploreLinks id="partners-explore-heading" />


        {/* 6. Review & Compliance Footer */}
        <div className="about-review-footer">
          <p>
            TypingHub.in Partner &amp; Affiliate Network · New Delhi, India · Partners must disclose affiliate links ·
            Last reviewed October 2026
          </p>
        </div>
      </div>
    </div>
  );
};

export default Partners;
