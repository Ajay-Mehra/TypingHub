import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faArrowRight,
  faBalanceScale,
  faBell,
  faBullhorn,
  faChartLine,
  faCheckCircle,
  faChevronRight,
  faCoins,
  faCopy,
  faDownload,
  faEnvelope,
  faExclamationCircle,
  faExclamationTriangle,
  faEye,
  faFileContract,
  faFileInvoice,
  faGraduationCap,
  faHandshake,
  faHistory,
  faHourglassHalf,
  faKeyboard,
  faLayerGroup,
  faLightbulb,
  faLink,
  faListOl,
  faMoneyCheckAlt,
  faMousePointer,
  faPercent,
  faRupeeSign,
  faShieldAlt,
  faShoppingCart,
  faSignInAlt,
  faSignOutAlt,
  faSpinner,
  faTicketAlt,
  faUndo,
  faUniversity,
  faUserCircle,
  faUserPlus,
  faWallet
} from '@fortawesome/free-solid-svg-icons';
import { faTelegram, faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import UserAuthModal from '../components/Auth/UserAuthModal';
import { useAuth } from '../contexts/AuthContext';
import {
  AffiliateAnalytics,
  AffiliateApiError,
  AffiliateDashboardData,
  AffiliatePayoutRow,
  AffiliateSaleRow,
  AffiliateStatement,
  ClaimStatus,
  copyText,
  courseAffiliateApi,
  formatDate,
  formatInr,
  formatRate,
  sourceLabel,
  statusLabel
} from '../services/courseAffiliate';
import './AboutUs.css'; // shared hero/chip rules, as on /partners
import './Partners.css';
import './AffiliateDashboard.css';

const NAV = [
  ['overview', 'Overview'],
  ['sales', 'Sales'],
  ['courses', 'Courses'],
  ['links', 'Referral links'],
  ['coupon', 'Coupon'],
  ['analytics', 'Analytics'],
  ['commission', 'Commission'],
  ['payouts', 'Payouts'],
  ['request', 'Suggest a course'],
  ['contact', 'Contact TypingHub'],
  ['profile', 'Profile'],
  ['terms', 'Partner terms']
] as const;

type Tab = typeof NAV[number][0];
type Feedback = { type: 'ok' | 'error'; text: string } | null;
type Tone = 'blue' | 'green' | 'orange' | 'purple';

const errText = (err: unknown, fallback: string) => (err instanceof Error && err.message ? err.message : fallback);

const istMonth = (offset = 0) => {
  const now = new Date(Date.now() + 5.5 * 3600000);
  const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
  return date.toISOString().slice(0, 7);
};

const monthLabel = (value: string) => {
  const [year, month] = value.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
};

const shareUrl = (url: string, channel: 'whatsapp' | 'telegram') => {
  const text = `Practise government-exam typing on TypingHub: ${url}`;
  return channel === 'whatsapp'
    ? `https://wa.me/?text=${encodeURIComponent(text)}`
    : `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent('Practise government-exam typing on TypingHub')}`;
};

const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

/* ---------------------------------------------------------------- shared pieces
   Everything below renders inside #partner-dashboard-shell, so it uses the
   /partners and trust-page vocabulary from Partners.css (about-section,
   about-section-head, kpi-card, pt-field, th-btn). AffiliateDashboard.css only
   adds what /partners has no equivalent for (tabs, tables, course cards). */

const FeedbackLine: React.FC<{ feedback: Feedback }> = ({ feedback }) => {
  if (!feedback) return null;
  return feedback.type === 'error' ? (
    <div className="cad-feedback is-error" role="alert"><FontAwesomeIcon icon={faExclamationCircle} aria-hidden="true" /><span>{feedback.text}</span></div>
  ) : (
    <div className="cad-feedback is-ok" role="status"><FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /><span>{feedback.text}</span></div>
  );
};

const SectionHead: React.FC<{ icon: IconDefinition; title: React.ReactNode; sub?: React.ReactNode; badge?: React.ReactNode; children?: React.ReactNode }> = ({ icon, title, sub, badge, children }) => (
  <div className="about-section-head">
    <div className="section-head-title-wrap">
      <h2><FontAwesomeIcon icon={icon} className="about-head-icon" aria-hidden="true" />{title}</h2>
      {sub && <p>{sub}</p>}
    </div>
    {(children || badge) && (
      <div className="cad-head-tools">
        {children}
        {badge && <span className="about-count-badge">{badge}</span>}
      </div>
    )}
  </div>
);

const Kpi: React.FC<{ icon: IconDefinition; tone: Tone; label: string; value: React.ReactNode; hint?: string }> = ({ icon, tone, label, value, hint }) => (
  <div className={`kpi-card kpi-${tone}`}>
    <div className="kpi-icon-tile"><FontAwesomeIcon icon={icon} aria-hidden="true" /></div>
    <div className="kpi-body">
      <span className="kpi-label">{label}</span>
      <span className="kpi-value">{value}</span>
      {hint && <span className="kpi-sub" title={hint}>{hint}</span>}
    </div>
  </div>
);

const Note: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="cad-note">{children}</p>;
const Empty: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="cad-empty">{children}</p>;
const RetryNote: React.FC<{ message: string; onRetry: () => void }> = ({ message, onRetry }) => (
  <div role="alert" className="cad-callout is-warning">
    <p>{message}</p>
    <button type="button" className="th-btn th-btn--secondary th-btn--sm" onClick={onRetry}>Try again</button>
  </div>
);

const CopyRow: React.FC<{ label: string; value: string; onCopied: (text: string) => void; share?: boolean }> = ({ label, value, onCopied, share }) => (
  <div className="cad-copy">
    <span className="cad-copy-label">{label}</span>
    <code>{value}</code>
    <div className="cad-copy-actions">
      <button type="button" className="th-btn th-btn--primary th-btn--sm" onClick={() => copyText(value).then(() => onCopied(`${label} copied`)).catch(() => onCopied('Copy failed — select and copy it manually'))}>
        <FontAwesomeIcon icon={faCopy} aria-hidden="true" /> Copy
      </button>
      {share && (
        <>
          <a className="th-btn th-btn--secondary th-btn--sm" href={shareUrl(value, 'whatsapp')} target="_blank" rel="noopener noreferrer">
            <FontAwesomeIcon icon={faWhatsapp} aria-hidden="true" /> WhatsApp
          </a>
          <a className="th-btn th-btn--secondary th-btn--sm" href={shareUrl(value, 'telegram')} target="_blank" rel="noopener noreferrer">
            <FontAwesomeIcon icon={faTelegram} aria-hidden="true" /> Telegram
          </a>
        </>
      )}
    </div>
  </div>
);

/* ---------------------------------------------------------------- page shell */

// Same navy strip and hero as /partners and the trust pages; the dashboard
// panels render below it.
const PartnerShell: React.FC<{ title: React.ReactNode; lead: React.ReactNode; chips?: React.ReactNode; actions?: React.ReactNode; children?: React.ReactNode ; account?: { email: string; onSignOut: () => void } }> = ({ title, lead, chips, actions, children , account }) => (
  <div id="partner-dashboard-shell" className="about-page">
    <aside className="au-strip au-strip-top" aria-label="Partner console">
      <div className="au-strip-inner">
        <div className="au-strip-badge">
          <FontAwesomeIcon icon={faHandshake} className="au-strip-badge-icon" />
          <div>
            <span>TypingHub Partner Program</span>
            <strong>Partner Dashboard · Links, Verified Sales &amp; Payouts</strong>
          </div>
        </div>
        {account ? (
          <div className="cad-strip-account">
            <span className="cad-strip-email" title={account.email}>{account.email}</span>
            <button type="button" className="cad-strip-signout" onClick={account.onSignOut}>
              <FontAwesomeIcon icon={faSignOutAlt} aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        ) : (
          <div className="au-strip-note">
            <FontAwesomeIcon icon={faCheckCircle} />
            <span>Commission on verified course sales · New Delhi, India</span>
          </div>
        )}
      </div>
    </aside>
    <div className="about-content-wrapper">
      <section className="about-section about-hero-section">
        <div className="about-hero-top-row">
          <nav className="about-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <FontAwesomeIcon icon={faChevronRight} className="bc-sep" />
            <Link to="/partners">Partners</Link>
            <FontAwesomeIcon icon={faChevronRight} className="bc-sep" />
            <span className="bc-current">Partner Dashboard</span>
          </nav>
          <div className="about-hero-status-pill">
            <span className="live-pulse-dot" aria-hidden="true"></span>
            <span>INDEPENDENT PRACTICE PLATFORM · SINCE 2023 · NEW DELHI, INDIA</span>
          </div>
        </div>
        <div className="about-hero-main">
          <div className="about-hero-left">
            <h1 className="about-hero-title">{title}</h1>
            <p className="about-hero-lead">{lead}</p>
            {chips && <div className="about-hero-trust-row">{chips}</div>}
            {actions && <div className="about-hero-actions">{actions}</div>}
          </div>
          <div className="about-hero-logo-pane" aria-hidden="true">
            <img src="/images/Main_LOGO.webp" alt="" className="about-hero-large-logo" />
          </div>
        </div>
      </section>
      {children}
    </div>
  </div>
);

const START_STEPS: Array<{ icon: typeof faHandshake; title: string; desc: string; bg: string; color: string }> = [
  { icon: faHandshake, title: '1. Apply or get added', desc: 'Apply on the Partners page, or TypingHub adds you directly. Approval emails you your partner code.', bg: '#eff6ff', color: '#1d4ed8' },
  { icon: faFileContract, title: '2. Sign in and accept terms', desc: 'Sign in here with the same email (Google sign-in links automatically) and accept the partner terms. Your link and coupon switch on.', bg: '#f0fdf4', color: '#15803d' },
  { icon: faLink, title: '3. Share your link or code', desc: 'Copy your referral link or coupon code from the Overview tab and share it with your students.', bg: '#f5f3ff', color: '#6d28d9' },
  { icon: faWallet, title: '4. Track sales and get paid', desc: 'Verified sales and commission appear here. Add UPI or bank details in Payouts and request a payout from the minimum balance.', bg: '#fff7ed', color: '#c2410c' }
];

const StartSteps: React.FC = () => (
  <section className="about-section">
    <div className="about-section-head">
      <div className="section-head-title-wrap">
        <h2><FontAwesomeIcon icon={faLightbulb} className="about-head-icon" /> How to Get Started</h2>
        <p>Four steps from approval to your first payout</p>
      </div>
      <span className="about-count-badge">4 Steps</span>
    </div>
    <div className="pt-cards-grid">
      {START_STEPS.map((step) => (
        <div className="pt-card" key={step.title}>
          <div className="pt-card-head">
            <div className="pt-card-icon" style={{ background: step.bg, color: step.color }}><FontAwesomeIcon icon={step.icon} /></div>
            <h3>{step.title}</h3>
          </div>
          <p>{step.desc}</p>
        </div>
      ))}
    </div>
  </section>
);

const SHELL_CHIPS = (
  <>
    <span className="trust-chip"><FontAwesomeIcon icon={faChartLine} aria-hidden="true" /> Live Clicks &amp; Sales</span>
    <span className="trust-chip"><FontAwesomeIcon icon={faShieldAlt} aria-hidden="true" /> Verified Sales Tracking</span>
    <span className="trust-chip"><FontAwesomeIcon icon={faWallet} aria-hidden="true" /> UPI / Bank Payouts</span>
  </>
);

const AffiliateDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [tab, setTab] = useState<Tab>('overview');
  const [data, setData] = useState<AffiliateDashboardData | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'not_partner' | 'error'>('loading');
  const [loadError, setLoadError] = useState('');
  const [feedback, setFeedback] = useState<Feedback>(null);
  const tabsRef = useRef<HTMLElement>(null);

  // On phones the tab bar scrolls sideways; keep the active tab in view
  // (scrolls only the bar, never the page).
  useEffect(() => {
    const bar = tabsRef.current;
    const active = bar?.querySelector<HTMLElement>('.cad-tab.is-active');
    if (!bar || !active || bar.scrollWidth <= bar.clientWidth) return;
    bar.scrollLeft = active.offsetLeft - (bar.clientWidth - active.offsetWidth) / 2;
  }, [tab, state]);

  const load = useCallback(async () => {
    if (!user) return;
    setState((current) => (current === 'ready' ? current : 'loading'));
    try {
      const dashboard = await courseAffiliateApi.dashboard();
      setData(dashboard);
      setState('ready');
      if (!dashboard.termsAccepted && dashboard.profile.status !== 'suspended') setTab('terms');
    } catch (err) {
      if (err instanceof AffiliateApiError && err.status === 403) {
        setState('not_partner');
      } else {
        setLoadError(errText(err, 'Could not load your partner dashboard.'));
        setState('error');
      }
    }
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const notify = useCallback((text: string, type: 'ok' | 'error' = 'ok') => {
    setFeedback({ type, text });
    if (type === 'ok') window.setTimeout(() => setFeedback((current) => (current && current.text === text ? null : current)), 3000);
  }, []);

  // Same logout the header/user menu uses; the page then falls back to the
  // signed-out view. Reset local state so a different account starts clean.
  const signOut = useCallback(async () => {
    await logout();
    setData(null);
    setState('loading');
    setTab('overview');
    setFeedback(null);
  }, [logout]);

  const account = user ? { email: user.email, onSignOut: signOut } : undefined;

  if (!user) {
    return (
      <>
        <Helmet><title>Partner dashboard — TypingHub</title><meta name="robots" content="noindex, nofollow" /></Helmet>
        <PartnerShell
          title={<>Partner <span className="hero-title-highlight">Dashboard</span></>}
          lead="Sign in with the email TypingHub approved for your partner profile to see your referral link, coupon code, verified sales, commission and payouts."
          chips={SHELL_CHIPS}
          actions={(
            <>
              <button type="button" className="about-btn about-btn-primary" onClick={() => setAuthOpen(true)}>
                <FontAwesomeIcon icon={faSignInAlt} />
                <span>Sign in</span>
                <FontAwesomeIcon icon={faArrowRight} className="btn-arrow" />
              </button>
              <Link to="/partners" className="about-btn about-btn-secondary">
                <FontAwesomeIcon icon={faHandshake} />
                <span>Become a partner</span>
              </Link>
              <Link to="/typing-course" className="about-btn about-btn-ghost">
                <FontAwesomeIcon icon={faLayerGroup} />
                <span>Explore Courses</span>
              </Link>
            </>
          )}
        >
          <StartSteps />
        </PartnerShell>
        <UserAuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} modalType="login" redirectOnSuccess={false} />
      </>
    );
  }

  if (state !== 'ready' || !data) {
    return (
      <>
        <Helmet><title>Partner dashboard — TypingHub</title><meta name="robots" content="noindex, nofollow" /></Helmet>
        <PartnerShell
          title={<>Partner <span className="hero-title-highlight">Dashboard</span></>}
          lead={state === 'loading' ? 'Loading your partner account…' : state === 'error' ? loadError : 'Link this account to your partner profile to open your dashboard.'}
          chips={SHELL_CHIPS}
          actions={state === 'error' ? (
            <button type="button" className="about-btn about-btn-primary" onClick={load}>
              <span>Try again</span>
              <FontAwesomeIcon icon={faArrowRight} className="btn-arrow" />
            </button>
          ) : undefined}
          account={account}
        >
          {state === 'not_partner' && <ClaimPanel onLinked={load} email={user.email} onSignOut={signOut} />}
        </PartnerShell>
      </>
    );
  }

  const { profile, program, balances } = data;
  const rate = profile.commissionRateOverrideBps ?? program.defaultCommissionBps;

  return (
    <>
    <Helmet><title>Partner dashboard — TypingHub</title><meta name="robots" content="noindex, nofollow" /></Helmet>
    <PartnerShell
      title={<>Welcome, <span className="hero-title-highlight">{profile.displayName}</span></>}
      lead="Share TypingHub courses, track verified sales, and request payouts."
      chips={(
        <>
          <span className={`trust-chip${profile.status === 'active' ? ' trust-chip--free' : ''}`}><FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /> {statusLabel(profile.status)}</span>
          <span className="trust-chip"><FontAwesomeIcon icon={faTicketAlt} aria-hidden="true" /> {profile.affiliateCode}</span>
          <span className="trust-chip"><FontAwesomeIcon icon={faWallet} aria-hidden="true" /> {formatRate(rate)} commission</span>
        </>
      )}
      account={account}
    >
      {profile.status === 'suspended' && (
        <div className="cad-callout is-danger" role="status">
          <FontAwesomeIcon icon={faExclamationTriangle} className="cad-callout-icon" aria-hidden="true" />
          <div><h3>Your partner account is suspended</h3><p>Your sales and payouts stay visible. New referrals and coupon uses do not earn commission. Contact TypingHub if you think this is a mistake.</p></div>
        </div>
      )}
      {profile.status === 'pending_terms' && (
        <div className="cad-callout is-amber" role="status">
          <FontAwesomeIcon icon={faFileContract} className="cad-callout-icon" aria-hidden="true" />
          <div><h3>One step left</h3><p>Accept the partner terms to switch on your link and coupon.</p></div>
        </div>
      )}

      <nav ref={tabsRef} className="cad-tabs" aria-label="Partner dashboard sections">
        {NAV.map(([id, label]) => (
          <button key={id} type="button" className={`cad-tab${tab === id ? ' is-active' : ''}`} aria-current={tab === id ? 'page' : undefined}
            onClick={() => { setTab(id); setFeedback(null); }}>{label}</button>
        ))}
      </nav>

      <FeedbackLine feedback={feedback} />
      {tab === 'overview' && <OverviewPanel data={data} rate={rate} notify={notify} goTo={setTab} />}
      {tab === 'sales' && <SalesPanel />}
      {tab === 'courses' && <CoursesPanel data={data} notify={notify} />}
      {tab === 'links' && <LinksPanel data={data} notify={notify} />}
      {tab === 'coupon' && <CouponPanel data={data} notify={notify} />}
      {tab === 'analytics' && <AnalyticsPanel />}
      {tab === 'commission' && <CommissionPanel data={data} notify={notify} />}
      {tab === 'payouts' && <PayoutsPanel data={data} notify={notify} reload={load} />}
      {tab === 'request' && <SuggestPanel data={data} notify={notify} />}
      {tab === 'contact' && <ContactPanel email={program.partnershipEmail} />}
      {tab === 'profile' && <ProfilePanel data={data} notify={notify} reload={load} />}
      {tab === 'terms' && <TermsPanel data={data} notify={notify} reload={load} />}

      <p className="about-review-footer cad-footnote">
        Balances: pending {formatInr(balances.pendingPaise)} · available {formatInr(balances.availablePaise)} · paid {formatInr(balances.paidPaise)}
      </p>
    </PartnerShell>
    </>
  );
};

/* ---------------------------------------------------------------- claim (account link) */

const ClaimPanel: React.FC<{ onLinked: () => void; email?: string; onSignOut: () => void }> = ({ onLinked, email, onSignOut }) => {
  const [status, setStatus] = useState<ClaimStatus | null>(null);
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  useEffect(() => {
    courseAffiliateApi.claimStatus().then(setStatus).catch(() => setStatus({ linked: false, claimable: false }));
  }, []);

  const start = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const result = await courseAffiliateApi.claimStart();
      setSent(true);
      setFeedback({ type: 'ok', text: result.sent ? `We emailed a 6-digit code to ${result.email}. It expires in 15 minutes.` : 'Code created, but the email could not be sent. Contact TypingHub.' });
    } catch (err) {
      setFeedback({ type: 'error', text: errText(err, 'Could not send the code.') });
    } finally {
      setBusy(false);
    }
  };

  const verify = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      await courseAffiliateApi.claimVerify(code);
      onLinked();
    } catch (err) {
      setFeedback({ type: 'error', text: errText(err, 'That code did not work.') });
    } finally {
      setBusy(false);
    }
  };

  if (!status) return <section className="about-section"><Note>Checking your account…</Note></section>;

  if (!status.claimable) {
    return (
      <section className="about-section">
        <SectionHead icon={faHandshake} title="No partner profile on this account"
          sub="Partner profiles are matched by email. Sign in with the email you applied with, or apply if you have not yet." />
        <div className="cad-actions">
          <Link className="th-btn th-btn--primary" to="/partners">Apply to become a partner</Link>
          <Link className="th-btn th-btn--secondary" to="/contact-us">Contact TypingHub</Link>
        </div>
        <p className="cad-signed-as">
          {email ? <>Signed in as <strong>{email}</strong> — not you? </> : 'Wrong account? '}
          <button type="button" className="cad-link-btn" onClick={onSignOut}>Sign out</button>
        </p>
      </section>
    );
  }

  return (
    <section className="about-section">
      <SectionHead icon={faHandshake} title="Link your partner profile"
        sub={`TypingHub approved a partner profile for ${status.email}. Confirm the email belongs to you to open your dashboard. Signing in with Google does this automatically.`}
        badge={sent ? 'Step 2 of 2' : 'Step 1 of 2'} />
      <FeedbackLine feedback={feedback} />
      {!sent ? (
        <div className="cad-actions">
          <button type="button" className="th-btn th-btn--primary" disabled={busy} onClick={start}>
            <FontAwesomeIcon icon={busy ? faSpinner : faEnvelope} className={busy ? 'fa-spin' : undefined} aria-hidden="true" /> Email me a code
          </button>
        </div>
      ) : (
        <form onSubmit={verify} className="cad-claim-form">
          <div className="pt-field">
            <label htmlFor="claim-code">6-digit code <span className="pt-req">*</span></label>
            <input type="text" id="claim-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} required />
          </div>
          <div className="cad-actions">
            <button type="submit" className="th-btn th-btn--primary" disabled={busy || code.length !== 6}>Link profile</button>
            <button type="button" className="th-btn th-btn--secondary" disabled={busy} onClick={start}>Send a new code</button>
          </div>
        </form>
      )}
    </section>
  );
};

/* ---------------------------------------------------------------- overview */

const OverviewPanel: React.FC<{ data: AffiliateDashboardData; rate: number; notify: (text: string) => void; goTo: (tab: Tab) => void }> = ({ data, rate, notify, goTo }) => {
  const { profile, program, balances } = data;
  const showCoupon = !!data.coupon && data.coupon.code !== profile.affiliateCode;
  return (
    <>
      <section className="about-section">
        <SectionHead icon={faChartLine} title="Your Partner Snapshot" sub="Clicks, verified sales and commission at a glance" badge="8 Metrics" />
        <div className="master-kpi-grid">
          <Kpi icon={faPercent} tone="blue" label="Commission" value={formatRate(rate)} hint="Default rate; some courses may differ" />
          <Kpi icon={faMousePointer} tone="purple" label="Total clicks" value={profile.counters?.clicks || 0} />
          <Kpi icon={faEye} tone="purple" label="Unique visitors" value={profile.counters?.uniqueVisitors || 0} />
          <Kpi icon={faShoppingCart} tone="blue" label="Course purchases" value={data.salesCount} hint="Verified payments only" />
          <Kpi icon={faRupeeSign} tone="blue" label="Revenue generated" value={formatInr(data.revenuePaise)} />
          <Kpi icon={faHourglassHalf} tone="orange" label="Pending" value={formatInr(balances.pendingPaise)} hint={`In ${program.holdDays}-day hold`} />
          <Kpi icon={faWallet} tone="green" label="Available" value={formatInr(balances.availablePaise)} hint="Ready for payout" />
          <Kpi icon={faCheckCircle} tone="green" label="Paid to you" value={formatInr(balances.paidPaise)} />
        </div>
      </section>

      <section className="about-section">
        <SectionHead icon={faLink} title="Your Link and Code" sub="Copy them for your videos, groups and posts" badge={showCoupon ? '3 Items' : '2 Items'} />
        <div className="cad-callout is-info cad-callout--inline">
          <FontAwesomeIcon icon={faBullhorn} className="cad-callout-icon" aria-hidden="true" />
          <div><h3>Disclose the partnership</h3><p>When you promote TypingHub and earn commission, say so clearly, for example #Affiliate, Ad, Sponsored or your platform&apos;s paid-promotion label.</p></div>
        </div>
        <div className="cad-copy-list">
          <CopyRow label="Referral link" value={data.referralUrl} onCopied={notify} share />
          <CopyRow label="Affiliate code" value={profile.affiliateCode} onCopied={notify} />
          {showCoupon && data.coupon && <CopyRow label="Coupon" value={data.coupon.code} onCopied={notify} />}
        </div>
      </section>

      <section className="about-section">
        <SectionHead icon={faLightbulb} title="How It Works" sub="From your first share to your first payout" />
        <div className={`cad-split${data.showOnboarding ? '' : ' is-single'}`}>
          {data.showOnboarding && (
            <div className="pt-info-card">
              <div className="pt-info-card-head"><FontAwesomeIcon icon={faListOl} className="cad-info-icon" aria-hidden="true" /><h3>Getting started</h3></div>
              <ol className="cad-steps">
                <li><strong>Copy your affiliate link</strong> or code above.</li>
                <li><strong>Choose a TypingHub course</strong> in <button type="button" className="cad-inline-link" onClick={() => goTo('courses')}>Courses</button>.</li>
                <li><strong>Share</strong> it with your students, with a disclosure.</li>
                <li><strong>Track verified sales</strong> in Sales.</li>
                <li><strong>Request a payout</strong> once you reach {formatInr(program.minimumPayoutPaise)}.</li>
              </ol>
            </div>
          )}
          <div className="pt-info-card">
            <div className="pt-info-card-head"><FontAwesomeIcon icon={faCoins} className="cad-info-icon" aria-hidden="true" /><h3>How you earn</h3></div>
            <ul className="pt-rules-list">
              <li><FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /><span>Only verified, captured payments for eligible TypingHub courses earn commission.</span></li>
              <li><FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /><span>A link is remembered for {program.attributionWindowDays} days. If the student enters another partner&apos;s coupon, that coupon wins.</span></li>
              <li><FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /><span>Commission waits {program.holdDays} days, then becomes available. The minimum payout is {formatInr(program.minimumPayoutPaise)}.</span></li>
              <li><FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /><span>Refunded purchases reverse commission. Purchases through your own link or code earn nothing.</span></li>
            </ul>
          </div>
        </div>
      </section>

      {data.notifications.length > 0 && (
        <section className="about-section">
          <SectionHead icon={faBell} title="Updates" sub="Recent notices about your account" badge={plural(data.notifications.length, 'Update')} />
          <ul className="cad-list">
            {data.notifications.map((item) => (
              <li key={item._id}><strong>{item.title}</strong><small>{item.body} · {formatDate(item.createdAt)}</small></li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
};


/* ---------------------------------------------------------------- sales */

const SalesPanel: React.FC = () => {
  const [rows, setRows] = useState<AffiliateSaleRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError('');
    courseAffiliateApi.sales(`?limit=20&page=${page}${status ? `&status=${status}` : ''}`)
      .then((result) => { if (!cancelled) { setRows(result.items || []); setTotal(result.total || 0); } })
      .catch((err) => { if (!cancelled) setLoadError(errText(err, 'Could not load sales.')); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status, retry]);

  const pages = Math.max(1, Math.ceil(total / 20));

  return (
    <section className="about-section">
      <SectionHead icon={faShoppingCart} title="Sales" sub="Verified course purchases credited to you" badge={loading || loadError ? undefined : plural(total, 'Sale')}>
        <div className="pt-field cad-inline-field">
          <label htmlFor="sales-status">Status</label>
          <select id="sales-status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All</option>
            {['pending', 'available', 'paid', 'refunded', 'reversed', 'rejected'].map((item) => <option key={item} value={item}>{statusLabel(item)}</option>)}
          </select>
        </div>
      </SectionHead>
      {loading ? <Note>Loading sales…</Note> : loadError ? <RetryNote message={loadError} onRetry={() => setRetry(value => value + 1)} /> : rows.length === 0 ? (
        <Empty>No course sales yet. Share your referral link or coupon to start earning.</Empty>
      ) : (
        <div className="cad-table-wrap">
          <table className="cad-table">
            <thead><tr><th>Date</th><th>Order</th><th>Course</th><th>Customer</th><th>Paid</th><th>Rate</th><th>Commission</th><th>Status</th><th>Source</th></tr></thead>
            <tbody>
              {rows.map((sale) => (
                <tr key={sale.id}>
                  <td data-label="Date">{formatDate(sale.purchasedAt)}</td>
                  <td data-label="Order">{sale.orderRef}</td>
                  <td data-label="Course" className="cad-td-strong">{sale.courseTitle}</td>
                  <td data-label="Customer">{sale.customerLabel}</td>
                  <td data-label="Paid">{formatInr(sale.eligibleAmountPaise)}{sale.refundedAmountPaise > 0 && <small> · refunded {formatInr(sale.refundedAmountPaise)}</small>}</td>
                  <td data-label="Rate">{formatRate(sale.commissionRateBps)}</td>
                  <td data-label="Commission" className="cad-td-strong">{formatInr(sale.netCommissionPaise)}</td>
                  <td data-label="Status"><span className={`cad-status is-${sale.status}`}>{statusLabel(sale.status)}</span>{sale.status === 'pending' && sale.availableAt && <small> · from {formatDate(sale.availableAt)}</small>}</td>
                  <td data-label="Source">{sourceLabel(sale.attributionSource)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <div className="cad-actions">
          <button type="button" className="th-btn th-btn--secondary th-btn--sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="cad-note cad-note--inline">Page {page} of {pages}</span>
          <button type="button" className="th-btn th-btn--secondary th-btn--sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
      <Note>Customers are shown as anonymous numbers. TypingHub never shares student contact or payment details.</Note>
    </section>
  );
};

/* ---------------------------------------------------------------- courses, links, coupon */

// Same card as the exam cards on /exam-wise-test and the course cards on
// /typing-course: tinted icon tile, two-line title, small meta lines, then a
// hairline footer with the price block and one soft accent button.
const CoursesPanel: React.FC<{ data: AffiliateDashboardData; notify: (text: string) => void }> = ({ data, notify }) => (
  <section className="about-section">
    <SectionHead icon={faGraduationCap} title="Courses You Can Promote" sub="Copy a course link and share it with your students" badge={plural(data.courses.length, 'Course')} />
    {data.courses.length === 0 ? <Empty>No courses are open for partner promotion yet. TypingHub will add them here.</Empty> : (
      <>
        <div className="cad-course-grid">
          {data.courses.map((course) => (
            <article key={course.courseId} className="cad-course-card">
              <div className="cad-course-icon" aria-hidden="true"><FontAwesomeIcon icon={faKeyboard} /></div>
              <h3 className="cad-course-title">{course.title}</h3>
              <dl className="cad-course-meta">
                <div><dt>With your coupon</dt><dd>{course.studentDiscountPaise ? formatInr(course.studentDiscountPaise) : 'None'}</dd></div>
                {course.referralAllowed !== false && <div><dt>Link rate</dt><dd>{formatRate(course.referralCommissionRateBps ?? course.commissionRateBps)}</dd></div>}
                {course.couponAvailable && <div><dt>Coupon rate</dt><dd>{formatRate(course.couponCommissionRateBps ?? course.commissionRateBps)}</dd></div>}
              </dl>
              <div className="cad-course-footer">
                <div className="cad-course-price">
                  <span className="cad-course-amount">{formatInr(course.pricePaise)}</span>
                  <span className="cad-course-earn">With link: {course.referralAllowed === false ? 'Unavailable' : formatInr(course.estimatedReferralCommissionPaise ?? course.estimatedCommissionPaise)}</span>
                  {course.couponAvailable && <span className="cad-course-earn">With coupon: {formatInr(course.estimatedCouponCommissionPaise)}</span>}
                </div>
                <button type="button" className="cad-course-btn" disabled={course.referralAllowed === false}
                  onClick={() => copyText(course.referralUrl).then(() => notify(`Link for ${course.title} copied`)).catch(() => notify('Copy failed'))}>
                  <FontAwesomeIcon icon={faCopy} aria-hidden="true" /> Copy course link
                </button>
              </div>
            </article>
          ))}
        </div>
        <Note>The coupon discount applies only when a student enters your code. These are per-purchase estimates; other discounts and refunds change the final amount.</Note>
      </>
    )}
  </section>
);

const LinksPanel: React.FC<{ data: AffiliateDashboardData; notify: (text: string, type?: 'ok' | 'error') => void }> = ({ data, notify }) => {
  const canGenerate = data.profile.status === 'active' && data.program.programEnabled !== false;
  const [courseId, setCourseId] = useState('');
  const [campaign, setCampaign] = useState('');
  const [generated, setGenerated] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await courseAffiliateApi.link({ courseId, campaign });
      setGenerated(result.url);
    } catch (err) {
      notify(errText(err, 'Could not build the link.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="about-section">
      <SectionHead icon={faLink} title="Referral Link Generator"
        sub="Add a campaign name to compare where your students come from, for example “September YouTube” or “Telegram group”." />
      <form onSubmit={submit}>
        <div className="pt-form-grid">
          <div className="pt-field">
            <label htmlFor="link-course">Course</label>
            <select id="link-course" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              <option value="">All courses page</option>
              {data.courses.filter(course => course.referralAllowed !== false).map((course) => <option key={course.courseId} value={course.courseId}>{course.title}</option>)}
            </select>
          </div>
          <div className="pt-field">
            <label htmlFor="link-campaign">Campaign name <span className="pt-opt">(Optional)</span></label>
            <input type="text" id="link-campaign" value={campaign} maxLength={40} onChange={(e) => setCampaign(e.target.value)} placeholder="September YouTube video" />
          </div>
        </div>
        <button className="th-btn th-btn--primary" type="submit" disabled={busy || !canGenerate}><FontAwesomeIcon icon={faLink} aria-hidden="true" /> Generate link</button>
        {!canGenerate && <Note>Link generation is unavailable while the program or your partner account is inactive.</Note>}
      </form>
      {generated && <div className="cad-copy-list cad-gap-top"><CopyRow label="Your link" value={generated} onCopied={(text) => notify(text)} share /></div>}
    </section>
  );
};

const CouponPanel: React.FC<{ data: AffiliateDashboardData; notify: (text: string) => void }> = ({ data, notify }) => {
  const coupon = data.coupon;
  if (!coupon) {
    return (
      <section className="about-section">
        <SectionHead icon={faTicketAlt} title="Your Coupon" />
        <Empty>Your coupon is not ready yet.</Empty>
      </section>
    );
  }
  const discount = coupon.discountType === 'percentage'
    ? `${formatRate(coupon.discountBps)} off for students`
    : coupon.discountType === 'flat' ? `${formatInr(coupon.discountPaise)} off for students` : 'No student discount';
  return (
    <section className="about-section">
      <SectionHead icon={faTicketAlt} title="Your Coupon" sub="Students enter it at checkout" badge={coupon.availabilityLabel || (coupon.isActive ? 'Active' : 'Off')} />
      <div className="master-kpi-grid cad-kpi-2">
        <Kpi icon={faCheckCircle} tone={coupon.isActive ? 'green' : 'orange'} label="Status" value={coupon.availabilityLabel || (coupon.isActive ? 'Active' : 'Off')} />
        <Kpi icon={faPercent} tone="blue" label="Student discount" value={discount} />
      </div>
      <div className="cad-copy-list cad-gap-top"><CopyRow label="Coupon" value={coupon.code} onCopied={notify} /></div>
      <Note>{coupon.isActive ? 'For eligible courses, students who enter this code at checkout are credited to you even without your link. The student discount and your commission are separate; TypingHub sets both.' : 'This coupon is currently unavailable. Check the course estimates for link earnings, or contact TypingHub about your code.'}</Note>
    </section>
  );
};

/* ---------------------------------------------------------------- analytics */

const AnalyticsPanel: React.FC = () => {
  const [range, setRange] = useState('30d');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [data, setData] = useState<AffiliateAnalytics | null>(null);
  const [loadError, setLoadError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    setData(null);
    setLoadError('');
    let query = `?range=${range}`;
    if (range === 'custom') {
      if (!from || !to || to < from) return;
      const start = new Date(`${from}T00:00:00+05:30`);
      const end = new Date(new Date(`${to}T00:00:00+05:30`).getTime() + 86400000);
      query += `&from=${encodeURIComponent(start.toISOString())}&to=${encodeURIComponent(end.toISOString())}`;
    }
    let cancelled = false;
    courseAffiliateApi.analytics(query)
      .then((result) => { if (!cancelled) setData(result); })
      .catch((err) => { if (!cancelled) setLoadError(errText(err, 'Could not load analytics.')); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range, from, to, retry]);

  return (
    <>
      <section className="about-section">
        <SectionHead icon={faChartLine} title="Analytics" sub="From a click on your link to a verified purchase">
          <div className="pt-field cad-inline-field">
            <label htmlFor="an-range">Range</label>
            <select id="an-range" value={range} onChange={(e) => setRange(e.target.value)}>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="this_month">This month</option>
              <option value="last_month">Last month</option>
              <option value="custom">Custom</option>
            </select>
          </div>
          {range === 'custom' && (
            <div className="cad-dates">
              <div className="pt-field"><label htmlFor="an-from">From</label><input type="date" id="an-from" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
              <div className="pt-field"><label htmlFor="an-to">To</label><input type="date" id="an-to" value={to} onChange={(e) => setTo(e.target.value)} /></div>
            </div>
          )}
        </SectionHead>
        {loadError ? <RetryNote message={loadError} onRetry={() => setRetry(value => value + 1)} /> : !data ? <Note>{range === 'custom' && (!from || !to || to < from) ? 'Choose a valid from and to date.' : 'Loading analytics…'}</Note> : (
          <>
            <ol className="cad-funnel" aria-label="Conversion funnel">
              <li className="kpi-card kpi-purple"><div className="kpi-icon-tile"><FontAwesomeIcon icon={faMousePointer} aria-hidden="true" /></div><div className="kpi-body"><span className="kpi-label">Clicks</span><strong className="kpi-value">{data.clicks}</strong></div></li>
              <li className="kpi-card kpi-purple"><div className="kpi-icon-tile"><FontAwesomeIcon icon={faEye} aria-hidden="true" /></div><div className="kpi-body"><span className="kpi-label">Unique visitors</span><strong className="kpi-value">{data.uniqueVisitors}</strong></div></li>
              <li className="kpi-card kpi-blue"><div className="kpi-icon-tile"><FontAwesomeIcon icon={faUserPlus} aria-hidden="true" /></div><div className="kpi-body"><span className="kpi-label">Registrations</span><strong className="kpi-value">{data.registrations}</strong></div></li>
              <li className="kpi-card kpi-blue"><div className="kpi-icon-tile"><FontAwesomeIcon icon={faShoppingCart} aria-hidden="true" /></div><div className="kpi-body"><span className="kpi-label">Course purchases</span><strong className="kpi-value">{data.purchases}</strong></div></li>
              <li className="kpi-card kpi-orange"><div className="kpi-icon-tile"><FontAwesomeIcon icon={faRupeeSign} aria-hidden="true" /></div><div className="kpi-body"><span className="kpi-label">Revenue</span><strong className="kpi-value">{formatInr(data.revenuePaise)}</strong></div></li>
              <li className="kpi-card kpi-green"><div className="kpi-icon-tile"><FontAwesomeIcon icon={faWallet} aria-hidden="true" /></div><div className="kpi-body"><span className="kpi-label">Commission</span><strong className="kpi-value">{formatInr(data.commissionPaise)}</strong></div></li>
            </ol>
            <Note>
              Conversion rate {data.conversionRate}% = course purchases ÷ unique visitors. Clicks are recorded visits to your link; refreshing the same page does not count again.
              Registrations are accounts created after your link and never earn money by themselves.
            </Note>
          </>
        )}
      </section>
      {data && data.courses.length > 0 && (
        <section className="about-section">
          <SectionHead icon={faGraduationCap} title="Course Performance" sub="Clicks and purchases for each course in this range" badge={plural(data.courses.length, 'Course')} />
          <div className="cad-table-wrap">
            <table className="cad-table">
              <thead><tr><th>Course</th><th>Clicks</th><th>Purchases</th><th>Revenue</th><th>Commission</th><th>Conversion</th></tr></thead>
              <tbody>
                {data.courses.map((row) => (
                  <tr key={row.courseId}>
                    <td data-label="Course" className="cad-td-strong">{row.title}</td>
                    <td data-label="Clicks">{row.clicks}</td>
                    <td data-label="Purchases">{row.purchases}</td>
                    <td data-label="Revenue">{formatInr(row.revenuePaise)}</td>
                    <td data-label="Commission" className="cad-td-strong">{formatInr(row.commissionPaise)}</td>
                    <td data-label="Conversion">{row.clicks ? `${row.conversionRate}%` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
};

/* ---------------------------------------------------------------- commission */

const CommissionPanel: React.FC<{ data: AffiliateDashboardData; notify: (text: string, type?: 'ok' | 'error') => void }> = ({ data, notify }) => {
  const { balances } = data;
  const [month, setMonth] = useState(istMonth());
  const [statement, setStatement] = useState<AffiliateStatement | null>(null);
  const [statementError, setStatementError] = useState('');
  const [statementRetry, setStatementRetry] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatement(null);
    setStatementError('');
    courseAffiliateApi.statement(month)
      .then((result) => { if (!cancelled) setStatement(result); })
      .catch((err) => {
        if (!cancelled) setStatementError(errText(err, 'Could not load the statement.'));
      });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month, statementRetry]);

  const download = (kind: string, filename: string) =>
    courseAffiliateApi.download(`/reports/${kind}`, filename).catch((err) => notify(errText(err, 'Could not download the report.'), 'error'));

  return (
    <>
      <section className="about-section">
        <SectionHead icon={faWallet} title="Commission" sub="Everything you have earned, waiting and paid" badge="6 Balances" />
        <div className="master-kpi-grid cad-kpi-3">
          <Kpi icon={faCoins} tone="blue" label="Lifetime earned" value={formatInr(balances.lifetimeEarnedPaise)} />
          <Kpi icon={faHourglassHalf} tone="orange" label="Pending" value={formatInr(balances.pendingPaise)} hint="In the hold period" />
          <Kpi icon={faWallet} tone="green" label="Available" value={formatInr(balances.availablePaise)} hint="Can be paid out" />
          <Kpi icon={faCheckCircle} tone="green" label="Paid" value={formatInr(balances.paidPaise)} />
          <Kpi icon={faUndo} tone="orange" label="Refund adjustments" value={formatInr(balances.refundAdjustmentPaise)} />
          <Kpi icon={faBalanceScale} tone="purple" label="Current balance" value={formatInr(balances.availablePaise)} hint={balances.availablePaise < 0 ? 'Negative after a refund; future sales cover it' : undefined} />
        </div>
      </section>

      <section className="about-section">
        <SectionHead icon={faFileInvoice} title="Monthly Statement" sub="Commission credits and refunds recorded this month; available balance is current">
          <div className="pt-field cad-inline-field">
            <label htmlFor="st-month">Month</label>
            <select id="st-month" value={month} onChange={(e) => setMonth(e.target.value)}>
              {Array.from({ length: 12 }, (_, index) => istMonth(index)).map((value) => <option key={value} value={value}>{monthLabel(value)}</option>)}
            </select>
          </div>
        </SectionHead>
        {statement ? (
          <div className="pt-info-card cad-statement">
            <div className="pt-info-rows">
              <div className="pt-info-row"><span className="pt-info-label">Partner</span><span className="pt-info-val">{statement.partner}</span></div>
              <div className="pt-info-row"><span className="pt-info-label">Month</span><span className="pt-info-val">{monthLabel(statement.month)}</span></div>
              <div className="pt-info-row"><span className="pt-info-label">Clicks</span><span className="pt-info-val">{statement.clicks}</span></div>
              <div className="pt-info-row"><span className="pt-info-label">Eligible course orders</span><span className="pt-info-val">{statement.orders}</span></div>
              <div className="pt-info-row"><span className="pt-info-label">Eligible revenue</span><span className="pt-info-val">{formatInr(statement.revenuePaise)}</span></div>
              <div className="pt-info-row"><span className="pt-info-label">Net commission activity</span><span className="pt-info-val">{formatInr(statement.commissionPaise)}</span></div>
              <div className="pt-info-row"><span className="pt-info-label">Refund adjustments this month</span><span className="pt-info-val">{formatInr(statement.refundAdjustmentPaise)}</span></div>
              <div className="pt-info-row"><span className="pt-info-label">Paid this month</span><span className="pt-info-val">{formatInr(statement.paidPaise)}</span></div>
              <div className="pt-info-row"><span className="pt-info-label">Available now</span><span className="pt-info-val">{formatInr(statement.availablePaise)}</span></div>
            </div>
          </div>
        ) : statementError ? (
          <RetryNote message={statementError} onRetry={() => setStatementRetry(value => value + 1)} />
        ) : <Note>Loading statement…</Note>}

        <div className="cad-actions">
          <button type="button" className="th-btn th-btn--secondary th-btn--sm" onClick={() => download('sales', 'my-sales.csv')}><FontAwesomeIcon icon={faDownload} aria-hidden="true" /> Sales CSV</button>
          <button type="button" className="th-btn th-btn--secondary th-btn--sm" onClick={() => download('commissions', 'my-commissions.csv')}><FontAwesomeIcon icon={faDownload} aria-hidden="true" /> Commission CSV</button>
        </div>
      </section>
    </>
  );
};

/* ---------------------------------------------------------------- payouts */

const PayoutsPanel: React.FC<{ data: AffiliateDashboardData; notify: (text: string, type?: 'ok' | 'error') => void; reload: () => Promise<void> }> = ({ data, notify, reload }) => {
  const { balances, program, profile } = data;
  const [rows, setRows] = useState<AffiliatePayoutRow[]>([]);
  const [rowsLoading, setRowsLoading] = useState(true);
  const [rowsError, setRowsError] = useState('');
  const [editing, setEditing] = useState(!profile.payout?.configured);
  const [method, setMethod] = useState(profile.payout?.method || 'upi');
  const [upiId, setUpi] = useState('');
  const [accountHolderName, setHolder] = useState('');
  const [bankAccount, setAccount] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [busy, setBusy] = useState(false);

  const loadRows = useCallback(async () => {
    setRowsLoading(true);
    setRowsError('');
    try { setRows((await courseAffiliateApi.payouts()).items || []); }
    catch (err) { setRowsError(errText(err, 'Could not load payouts.')); }
    finally { setRowsLoading(false); }
  }, []);

  useEffect(() => { loadRows(); }, [loadRows]);

  const saveMethod = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      await courseAffiliateApi.savePayout(method === 'upi' ? { method, upiId } : { method, accountHolderName, bankAccount, ifsc });
      notify('Payout details saved. A request already pending keeps the details it was made with.');
      setEditing(false);
      await reload();
    } catch (err) {
      notify(errText(err, 'Could not save payout details.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const requestPayout = async () => {
    if (!window.confirm(`Request a payout of ${formatInr(balances.availablePaise)}?`)) return;
    setBusy(true);
    try {
      await courseAffiliateApi.requestPayout();
      notify('Payout requested. TypingHub pays manually and adds the transaction reference here.');
      await Promise.all([loadRows(), reload()]);
    } catch (err) {
      notify(errText(err, 'Could not request a payout.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const short = program.minimumPayoutPaise - balances.availablePaise;
  const canRequest = profile.status === 'active' && profile.payout?.configured && !data.openPayout && short <= 0 && balances.availablePaise > 0;

  return (
    <>
      <section className="about-section">
        <SectionHead icon={faMoneyCheckAlt} title="Payouts" sub="TypingHub pays manually by UPI or bank transfer" />
        <div className="master-kpi-grid cad-kpi-3">
          <Kpi icon={faWallet} tone="green" label="Available" value={formatInr(balances.availablePaise)} />
          <Kpi icon={faCoins} tone="blue" label="Minimum payout" value={formatInr(program.minimumPayoutPaise)} />
          <Kpi icon={faUniversity} tone="purple" label="Payout method" value={profile.payout?.configured ? (profile.payout.method === 'upi' ? 'UPI' : 'Bank') : 'Not added'}
            hint={profile.payout?.configured ? (profile.payout.upiMasked || profile.payout.accountMasked) : undefined} />
        </div>

        {data.openPayout ? (
          <Empty>A payout of {formatInr(data.openPayout.amountPaise)} requested on {formatDate(data.openPayout.requestedAt)} is {statusLabel(data.openPayout.status).toLowerCase()}.</Empty>
        ) : short > 0 ? (
          <Empty>Earn {formatInr(short)} more before requesting a payout.</Empty>
        ) : null}
        <div className="cad-actions">
          <button type="button" className="th-btn th-btn--primary" disabled={!canRequest || busy} onClick={requestPayout}>Request payout</button>
          {!editing && <button type="button" className="th-btn th-btn--secondary" onClick={() => setEditing(true)}>{profile.payout?.configured ? 'Change payout details' : 'Add payout details'}</button>}
        </div>

        {editing && (
          profile.status !== 'active' ? <Note>Accept the partner terms before adding payout details.</Note> : (
            <form onSubmit={saveMethod} className="pt-form-card cad-gap-top">
              <div className="pt-form-head">
                <h3>Payout details</h3>
                <p>Saved details are shown masked. They are used only to pay you.</p>
              </div>
              <div className="pt-form-grid">
                <div className="pt-field">
                  <label htmlFor="po-method">Method</label>
                  <select id="po-method" value={method} onChange={(e) => setMethod(e.target.value)}>
                    <option value="upi">UPI</option>
                    <option value="bank">Bank transfer</option>
                  </select>
                </div>
                {method === 'upi' ? (
                  <div className="pt-field">
                    <label htmlFor="po-upi">UPI ID <span className="pt-req">*</span></label>
                    <input type="text" id="po-upi" value={upiId} onChange={(e) => setUpi(e.target.value.trim())} required placeholder="name@bank" autoComplete="off" />
                  </div>
                ) : (
                  <>
                    <div className="pt-field">
                      <label htmlFor="po-holder">Account holder name <span className="pt-req">*</span></label>
                      <input type="text" id="po-holder" value={accountHolderName} onChange={(e) => setHolder(e.target.value)} required autoComplete="off" />
                    </div>
                    <div className="pt-field">
                      <label htmlFor="po-account">Account number <span className="pt-req">*</span></label>
                      <input type="text" id="po-account" inputMode="numeric" value={bankAccount} onChange={(e) => setAccount(e.target.value.replace(/\D/g, ''))} required autoComplete="off" />
                    </div>
                    <div className="pt-field">
                      <label htmlFor="po-ifsc">IFSC <span className="pt-req">*</span></label>
                      <input type="text" id="po-ifsc" value={ifsc} onChange={(e) => setIfsc(e.target.value.toUpperCase())} required autoComplete="off" />
                    </div>
                  </>
                )}
              </div>
              <div className="cad-actions cad-actions--flush">
                <button className="th-btn th-btn--primary" type="submit" disabled={busy}>Save payout details</button>
                {profile.payout?.configured && <button className="th-btn th-btn--secondary" type="button" onClick={() => setEditing(false)}>Cancel</button>}
              </div>
            </form>
          )
        )}
      </section>

      <section className="about-section">
        <SectionHead icon={faHistory} title="Payout History" sub="Every payout you requested and its bank reference" badge={rowsLoading || rowsError ? undefined : plural(rows.length, 'Payout')} />
        {rowsLoading ? <Note>Loading payout history…</Note> : rowsError ? <RetryNote message={rowsError} onRetry={loadRows} /> : rows.length === 0 ? <Empty>No payout history yet.</Empty> : (
          <div className="cad-table-wrap">
            <table className="cad-table">
              <thead><tr><th>Payout</th><th>Amount</th><th>Requested</th><th>Status</th><th>Paid on</th><th>Method</th><th>Reference (UTR)</th></tr></thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td data-label="Payout">#{String(row.id).slice(-6).toUpperCase()}</td>
                    <td data-label="Amount" className="cad-td-strong">{formatInr(row.status === 'paid' ? row.paidAmountPaise : row.amountPaise)}</td>
                    <td data-label="Requested">{formatDate(row.requestedAt)}</td>
                    <td data-label="Status"><span className={`cad-status is-${row.status}`}>{statusLabel(row.status)}</span></td>
                    <td data-label="Paid on">{formatDate(row.paidAt)}</td>
                    <td data-label="Method">{row.method === 'upi' ? 'UPI' : 'Bank'} {row.destinationMasked}</td>
                    <td data-label="Reference">{row.utr || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="cad-actions">
          <button type="button" className="th-btn th-btn--secondary th-btn--sm"
            onClick={() => courseAffiliateApi.download('/reports/payouts', 'my-payouts.csv').catch((err) => notify(errText(err, 'Could not download.'), 'error'))}>
            <FontAwesomeIcon icon={faDownload} aria-hidden="true" /> Payout CSV
          </button>
        </div>
      </section>
    </>
  );
};

/* ---------------------------------------------------------------- suggest a course */

const emptySuggestion = { courseName: '', targetExam: '', reason: '', audienceDemand: '', referenceLink: '', description: '' };

const SuggestPanel: React.FC<{ data: AffiliateDashboardData; notify: (text: string, type?: 'ok' | 'error') => void }> = ({ data, notify }) => {
  const [form, setForm] = useState(emptySuggestion);
  const [mine, setMine] = useState<Array<{ id: string; requestedTitle: string; status: string; createdAt: string }>>([]);
  const [busy, setBusy] = useState(false);
  const enabled = data.program.affiliateCourseRequestsEnabled !== false;

  const loadMine = useCallback(() => courseAffiliateApi.myRequests()
    .then((result) => setMine((result.items || []) as unknown as typeof mine))
    .catch(() => setMine([])), []);

  useEffect(() => { loadMine(); }, [loadMine]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await courseAffiliateApi.suggestCourse(form);
      notify(result.message || 'Suggestion sent to TypingHub.');
      setForm(emptySuggestion);
      loadMine();
    } catch (err) {
      notify(errText(err, 'Could not send the suggestion.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const set = (key: keyof typeof emptySuggestion) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  return (
    <>
      <section className="about-section">
        <SectionHead icon={faLightbulb} title="Suggest a Course"
          sub="Can't find a course your students need? Suggest it. TypingHub decides what to build; if it launches, it is a TypingHub course you can promote like any other." />
        {!enabled ? <Empty>Course suggestions are closed right now. You can still email TypingHub.</Empty> : (
          <form onSubmit={submit}>
            <div className="pt-form-grid">
              <div className="pt-field pt-field-full"><label htmlFor="sg-name">Course name <span className="pt-req">*</span></label><input type="text" id="sg-name" value={form.courseName} onChange={set('courseName')} required maxLength={140} /></div>
              <div className="pt-field"><label htmlFor="sg-exam">Target exam <span className="pt-opt">(Optional)</span></label><input type="text" id="sg-exam" value={form.targetExam} onChange={set('targetExam')} maxLength={120} /></div>
              <div className="pt-field"><label htmlFor="sg-demand">Approximate audience demand <span className="pt-opt">(Optional)</span></label><input type="text" id="sg-demand" value={form.audienceDemand} onChange={set('audienceDemand')} maxLength={120} placeholder="e.g. 200 students asked this month" /></div>
              <div className="pt-field pt-field-full"><label htmlFor="sg-why">Why students need it <span className="pt-opt">(Optional)</span></label><textarea id="sg-why" rows={3} value={form.reason} onChange={set('reason')} maxLength={1000} /></div>
              <div className="pt-field pt-field-full"><label htmlFor="sg-notes">Additional notes <span className="pt-opt">(Optional)</span></label><textarea id="sg-notes" rows={2} value={form.description} onChange={set('description')} maxLength={1000} /></div>
              <div className="pt-field pt-field-full"><label htmlFor="sg-link">Reference link <span className="pt-opt">(Optional)</span></label><input type="text" id="sg-link" value={form.referenceLink} onChange={set('referenceLink')} placeholder="https://" /></div>
            </div>
            <button className="th-btn th-btn--primary" type="submit" disabled={busy}><FontAwesomeIcon icon={faLightbulb} aria-hidden="true" /> Send suggestion</button>
          </form>
        )}
      </section>
      <section className="about-section">
        <SectionHead icon={faHistory} title="Your Suggestions" sub="Course ideas you sent to TypingHub" badge={plural(mine.length, 'Suggestion')} />
        {mine.length === 0 ? <Empty>No suggestions yet.</Empty> : (
          <ul className="cad-list">
            {mine.map((item) => (
              <li key={item.id}><strong>{item.requestedTitle}</strong><span className={`cad-status is-${item.status}`}>{statusLabel(item.status)}</span><small>{formatDate(item.createdAt)}</small></li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
};

/* ---------------------------------------------------------------- contact, profile, terms */

// Same support strip that closes /partners.
const ContactPanel: React.FC<{ email: string }> = ({ email }) => (
  <section className="home-support-strip">
    <div className="home-support-icon" aria-hidden="true"><FontAwesomeIcon icon={faEnvelope} /></div>
    <div className="home-support-copy">
      <span className="home-support-eyebrow">Partnership team</span>
      <h2>Contact TypingHub</h2>
      <p>Questions about a course idea, a sale or a payout go to the TypingHub partnership team.</p>
      {email && <p className="cad-email">{email}</p>}
    </div>
    <div className="home-support-actions">
      {email ? (
        <a className="th-btn th-btn--primary" href={`mailto:${email}?subject=${encodeURIComponent('TypingHub Course / Affiliate Partnership Query')}`}>
          <FontAwesomeIcon icon={faEnvelope} aria-hidden="true" /> Email TypingHub
        </a>
      ) : <Link className="th-btn th-btn--primary" to="/contact-us">Contact TypingHub</Link>}
    </div>
  </section>
);

const PROFILE_FIELDS: Array<[keyof ProfileForm, string, string]> = [
  ['displayName', 'Display name', 'text'],
  ['mobile', 'Mobile', 'text'],
  ['brandName', 'Channel or coaching name', 'text'],
  ['youtubeUrl', 'YouTube link', 'text'],
  ['instagramUrl', 'Instagram link', 'text'],
  ['telegramUrl', 'Telegram link', 'text'],
  ['websiteUrl', 'Website', 'text'],
  ['primaryAudience', 'Audience description', 'text'],
  ['audienceSize', 'Approximate audience size', 'text'],
  ['niche', 'Main exams or niche', 'text']
];

interface ProfileForm {
  displayName: string; mobile: string; brandName: string; youtubeUrl: string; instagramUrl: string;
  telegramUrl: string; websiteUrl: string; primaryAudience: string; audienceSize: string; niche: string;
}

const ProfilePanel: React.FC<{ data: AffiliateDashboardData; notify: (text: string, type?: 'ok' | 'error') => void; reload: () => Promise<void> }> = ({ data, notify, reload }) => {
  const { profile } = data;
  const [form, setForm] = useState<ProfileForm>({
    displayName: profile.displayName,
    mobile: profile.mobile || '',
    brandName: profile.brandName || '',
    youtubeUrl: profile.youtubeUrl || '',
    instagramUrl: profile.instagramUrl || '',
    telegramUrl: profile.telegramUrl || '',
    websiteUrl: profile.websiteUrl || '',
    primaryAudience: profile.primaryAudience || '',
    audienceSize: profile.audienceSize || '',
    niche: profile.niche || ''
  });
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      await courseAffiliateApi.updateProfile({ ...form });
      notify('Profile saved.');
      await reload();
    } catch (err) {
      notify(errText(err, 'Could not save your profile.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="about-section">
      <SectionHead icon={faUserCircle} title="Profile" sub="How TypingHub knows your channel and audience" />
      <form onSubmit={submit}>
        <div className="pt-form-grid">
          {PROFILE_FIELDS.map(([key, label, type]) => (
            <div className="pt-field" key={key}>
              <label htmlFor={`pf-${key}`}>{label}</label>
              <input type={type} id={`pf-${key}`} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            </div>
          ))}
        </div>
        <button className="th-btn th-btn--primary" type="submit" disabled={busy}><FontAwesomeIcon icon={faUserCircle} aria-hidden="true" /> Save profile</button>
      </form>
      <Note>Email: {profile.email}. Your commission rate, sales, ledger, payouts and approval are managed by TypingHub and cannot be edited here.</Note>
    </section>
  );
};

const TermsPanel: React.FC<{ data: AffiliateDashboardData; notify: (text: string, type?: 'ok' | 'error') => void; reload: () => Promise<void> }> = ({ data, notify, reload }) => {
  const [paragraphs, setParagraphs] = useState<string[]>([]);
  const [version, setVersion] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    courseAffiliateApi.terms()
      .then((doc) => { setParagraphs(doc.paragraphs || []); setVersion(doc.version || ''); })
      .catch((err) => notify(errText(err, 'Could not load the terms.'), 'error'));
  }, [notify]);

  const accept = async () => {
    setBusy(true);
    try {
      await courseAffiliateApi.acceptTerms();
      notify('Terms accepted. Your link and coupon are active.');
      await reload();
    } catch (err) {
      notify(errText(err, 'Could not accept the terms.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="about-section">
      <SectionHead icon={faFileContract} title="Partner Terms" sub="The rules every TypingHub partner agrees to" badge={version ? `Version ${version}` : undefined} />
      <ol className="cad-terms">{paragraphs.map((paragraph) => <li key={paragraph}>{paragraph}</li>)}</ol>
      {data.termsAccepted ? (
        <p className="cad-feedback is-ok cad-gap-top"><FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /><span>You accepted these terms.</span></p>
      ) : data.profile.status === 'suspended' ? (
        <p className="cad-feedback is-error cad-gap-top"><FontAwesomeIcon icon={faExclamationTriangle} aria-hidden="true" /><span>Terms cannot be accepted while the account is suspended.</span></p>
      ) : (
        <div className="cad-accept">
          <label className="cad-agree"><input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} /> I have read and accept the TypingHub partner terms, including the disclosure rule.</label>
          <button type="button" className="th-btn th-btn--primary" disabled={!agreed || busy || paragraphs.length === 0} onClick={accept}><FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /> Accept terms</button>
        </div>
      )}
    </section>
  );
};

export default AffiliateDashboard;
