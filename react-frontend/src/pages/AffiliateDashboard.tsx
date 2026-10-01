import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBullhorn,
  faChartLine,
  faCheckCircle,
  faCopy,
  faDownload,
  faEnvelope,
  faExclamationCircle,
  faExclamationTriangle,
  faFileContract,
  faHandshake,
  faLightbulb,
  faLink,
  faSignInAlt,
  faSpinner,
  faTicketAlt,
  faUserCircle,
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
import '../styles/th-system.css';
import '../styles/th-doc.css';
import './courseAffiliate.css';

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

const FeedbackLine: React.FC<{ feedback: Feedback }> = ({ feedback }) => {
  if (!feedback) return null;
  return feedback.type === 'error' ? (
    <div className="doc-form-error" role="alert"><FontAwesomeIcon icon={faExclamationCircle} aria-hidden="true" /><span>{feedback.text}</span></div>
  ) : (
    <div className="doc-form-note cpr-success" role="status"><FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /><p>{feedback.text}</p></div>
  );
};

const Stat: React.FC<{ label: string; value: React.ReactNode; hint?: string }> = ({ label, value, hint }) => (
  <div className="cad-stat">
    <span>{label}</span>
    <strong>{value}</strong>
    {hint && <small>{hint}</small>}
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

/* ---------------------------------------------------------------- page */

const AffiliateDashboard: React.FC = () => {
  const { user } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [tab, setTab] = useState<Tab>('overview');
  const [data, setData] = useState<AffiliateDashboardData | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'not_partner' | 'error'>('loading');
  const [loadError, setLoadError] = useState('');
  const [feedback, setFeedback] = useState<Feedback>(null);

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

  if (!user) {
    return (
      <div id="affiliate-dashboard-page" className="th-scope th-doc">
        <Helmet><title>Partner dashboard — TypingHub</title><meta name="robots" content="noindex, nofollow" /></Helmet>
        <section className="doc-section doc-head is-centered">
          <h1>Partner dashboard</h1>
          <p className="doc-head-lead">Sign in with the email TypingHub approved for your partner profile.</p>
          <div className="cpr-actions cad-center">
            <button className="th-btn th-btn--primary" type="button" onClick={() => setAuthOpen(true)}><FontAwesomeIcon icon={faSignInAlt} aria-hidden="true" /> Sign in</button>
            <Link className="th-btn th-btn--secondary" to="/partners">Apply to become a partner</Link>
          </div>
        </section>
        <UserAuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} modalType="login" redirectOnSuccess={false} />
      </div>
    );
  }

  if (state !== 'ready' || !data) {
    return (
      <div id="affiliate-dashboard-page" className="th-scope th-doc">
        <Helmet><title>Partner dashboard — TypingHub</title><meta name="robots" content="noindex, nofollow" /></Helmet>
        <section className="doc-section doc-head is-centered">
          <h1>Partner dashboard</h1>
          {state === 'loading' && <p className="doc-head-lead">Loading your partner account…</p>}
          {state === 'error' && (
            <>
              <p className="doc-head-lead">{loadError}</p>
              <div className="cpr-actions cad-center"><button type="button" className="th-btn th-btn--primary" onClick={load}>Try again</button></div>
            </>
          )}
        </section>
        {state === 'not_partner' && <ClaimPanel onLinked={load} />}
      </div>
    );
  }

  const { profile, program, balances } = data;
  const rate = profile.commissionRateOverrideBps ?? program.defaultCommissionBps;

  return (
    <div id="affiliate-dashboard-page" className="th-scope th-doc">
      <Helmet><title>Partner dashboard — TypingHub</title><meta name="robots" content="noindex, nofollow" /></Helmet>

      <section className="doc-section doc-head">
        <div className="doc-head-left">
          <span className="doc-eyebrow">TypingHub partner</span>
          <h1>Welcome, {profile.displayName}</h1>
          <p className="doc-head-lead">Share TypingHub courses, track verified sales, and request payouts.</p>
          <div className="doc-meta is-compact">
            <span className={`doc-meta-pill ${profile.status === 'active' ? 'is-green' : 'is-orange'}`}>{statusLabel(profile.status)}</span>
            <span className="doc-meta-pill is-blue"><FontAwesomeIcon icon={faTicketAlt} aria-hidden="true" /> {profile.affiliateCode}</span>
            <span className="doc-meta-pill is-purple">{formatRate(rate)} commission</span>
          </div>
        </div>
      </section>

      {profile.status === 'suspended' && (
        <div className="doc-callout is-danger cad-banner"><h4>Your partner account is suspended</h4><p>Your sales and payouts stay visible. New referrals and coupon uses do not earn commission. Contact TypingHub if you think this is a mistake.</p></div>
      )}
      {profile.status === 'pending_terms' && (
        <div className="doc-callout is-amber cad-banner"><h4>One step left</h4><p>Accept the partner terms to switch on your link and coupon.</p></div>
      )}

      <nav className="cad-tabs" aria-label="Partner dashboard sections">
        {NAV.map(([id, label]) => (
          <button key={id} type="button" className={tab === id ? 'is-active' : ''} aria-current={tab === id ? 'page' : undefined}
            onClick={() => { setTab(id); setFeedback(null); }}>{label}</button>
        ))}
      </nav>

      <section className="doc-section cad-panel">
        <FeedbackLine feedback={feedback} />
        {tab === 'overview' && <OverviewPanel data={data} rate={rate} notify={notify} goTo={setTab} />}
        {tab === 'sales' && <SalesPanel notify={notify} />}
        {tab === 'courses' && <CoursesPanel data={data} notify={notify} />}
        {tab === 'links' && <LinksPanel data={data} notify={notify} />}
        {tab === 'coupon' && <CouponPanel data={data} notify={notify} />}
        {tab === 'analytics' && <AnalyticsPanel notify={notify} />}
        {tab === 'commission' && <CommissionPanel data={data} notify={notify} />}
        {tab === 'payouts' && <PayoutsPanel data={data} notify={notify} reload={load} />}
        {tab === 'request' && <SuggestPanel data={data} notify={notify} />}
        {tab === 'contact' && <ContactPanel email={program.partnershipEmail} />}
        {tab === 'profile' && <ProfilePanel data={data} notify={notify} reload={load} />}
        {tab === 'terms' && <TermsPanel data={data} notify={notify} reload={load} />}
      </section>

      <p className="cad-footnote">
        Balances: pending {formatInr(balances.pendingPaise)} · available {formatInr(balances.availablePaise)} · paid {formatInr(balances.paidPaise)}
      </p>
    </div>
  );
};

/* ---------------------------------------------------------------- claim (account link) */

const ClaimPanel: React.FC<{ onLinked: () => void }> = ({ onLinked }) => {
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

  if (!status) return <section className="doc-section"><p className="cpr-note">Checking your account…</p></section>;

  if (!status.claimable) {
    return (
      <section className="doc-section">
        <h2 className="home-section-heading"><FontAwesomeIcon icon={faHandshake} className="home-section-icon" aria-hidden="true" /> No partner profile on this account</h2>
        <p className="home-section-subtext">Partner profiles are matched by email. Sign in with the email you applied with, or apply if you have not yet.</p>
        <div className="cpr-actions">
          <Link className="th-btn th-btn--primary" to="/partners">Apply to become a partner</Link>
          <Link className="th-btn th-btn--secondary" to="/contact-us">Contact TypingHub</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="doc-section">
      <h2 className="home-section-heading"><FontAwesomeIcon icon={faHandshake} className="home-section-icon" aria-hidden="true" /> Link your partner profile</h2>
      <p className="home-section-subtext">TypingHub approved a partner profile for {status.email}. Confirm the email belongs to you to open your dashboard. Signing in with Google does this automatically.</p>
      <FeedbackLine feedback={feedback} />
      {!sent ? (
        <button type="button" className="th-btn th-btn--primary" disabled={busy} onClick={start}>
          <FontAwesomeIcon icon={busy ? faSpinner : faEnvelope} className={busy ? 'fa-spin' : undefined} aria-hidden="true" /> Email me a code
        </button>
      ) : (
        <form onSubmit={verify}>
          <div className="doc-form-grid">
            <div className="doc-field">
              <label htmlFor="claim-code">6-digit code <span className="doc-required">*</span></label>
              <input type="text" id="claim-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} required />
            </div>
          </div>
          <div className="cpr-actions">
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
  return (
    <>
      <div className="doc-callout cad-disclosure">
        <div className="doc-callout-head"><FontAwesomeIcon icon={faBullhorn} aria-hidden="true" /><h4>Disclose the partnership</h4></div>
        <p>When you promote TypingHub and earn commission, say so clearly, for example #Affiliate, Ad, Sponsored or your platform&apos;s paid-promotion label.</p>
      </div>

      {data.showOnboarding && (
        <ol className="cad-steps">
          <li><strong>Copy your affiliate link</strong> or code below.</li>
          <li><strong>Choose a TypingHub course</strong> in <button type="button" className="cad-inline-link" onClick={() => goTo('courses')}>Courses</button>.</li>
          <li><strong>Share</strong> it with your students, with a disclosure.</li>
          <li><strong>Track verified sales</strong> in Sales.</li>
          <li><strong>Request a payout</strong> once you reach {formatInr(program.minimumPayoutPaise)}.</li>
        </ol>
      )}

      <div className="cad-stats">
        <Stat label="Commission" value={formatRate(rate)} hint="Default rate; some courses may differ" />
        <Stat label="Total clicks" value={profile.counters?.clicks || 0} />
        <Stat label="Unique visitors" value={profile.counters?.uniqueVisitors || 0} />
        <Stat label="Course purchases" value={data.salesCount} hint="Verified payments only" />
        <Stat label="Revenue generated" value={formatInr(data.revenuePaise)} />
        <Stat label="Pending" value={formatInr(balances.pendingPaise)} hint={`In ${program.holdDays}-day hold`} />
        <Stat label="Available" value={formatInr(balances.availablePaise)} hint="Ready for payout" />
        <Stat label="Paid to you" value={formatInr(balances.paidPaise)} />
      </div>

      <h3 className="cad-subhead">Your link and code</h3>
      <CopyRow label="Referral link" value={data.referralUrl} onCopied={notify} share />
      <CopyRow label="Affiliate code" value={profile.affiliateCode} onCopied={notify} />
      {data.coupon && data.coupon.code !== profile.affiliateCode && <CopyRow label="Coupon" value={data.coupon.code} onCopied={notify} />}

      <h3 className="cad-subhead">How you earn</h3>
      <ul className="doc-list">
        <li>Only verified, captured payments for eligible TypingHub courses earn commission.</li>
        <li>A link is remembered for {program.attributionWindowDays} days. If the student enters another partner&apos;s coupon, that coupon wins.</li>
        <li>Commission waits {program.holdDays} days, then becomes available. The minimum payout is {formatInr(program.minimumPayoutPaise)}.</li>
        <li>Refunded purchases reverse commission. Purchases through your own link or code earn nothing.</li>
      </ul>

      {data.notifications.length > 0 && (
        <>
          <h3 className="cad-subhead">Updates</h3>
          <ul className="cad-request-list">
            {data.notifications.map((item) => (
              <li key={item._id}><strong>{item.title}</strong><small>{item.body} · {formatDate(item.createdAt)}</small></li>
            ))}
          </ul>
        </>
      )}
    </>
  );
};

/* ---------------------------------------------------------------- sales */

const SalesPanel: React.FC<{ notify: (text: string, type?: 'ok' | 'error') => void }> = ({ notify }) => {
  const [rows, setRows] = useState<AffiliateSaleRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    courseAffiliateApi.sales(`?limit=20&page=${page}${status ? `&status=${status}` : ''}`)
      .then((result) => { if (!cancelled) { setRows(result.items || []); setTotal(result.total || 0); } })
      .catch((err) => notify(errText(err, 'Could not load sales.'), 'error'))
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status]);

  const pages = Math.max(1, Math.ceil(total / 20));

  return (
    <>
      <div className="cad-toolbar">
        <h2 className="home-section-heading"><FontAwesomeIcon icon={faChartLine} className="home-section-icon" aria-hidden="true" /> Sales</h2>
        <div className="doc-field cad-inline-field">
          <label htmlFor="sales-status">Status</label>
          <select id="sales-status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All</option>
            {['pending', 'available', 'paid', 'refunded', 'reversed', 'rejected'].map((item) => <option key={item} value={item}>{statusLabel(item)}</option>)}
          </select>
        </div>
      </div>
      {loading ? <p className="cpr-note">Loading sales…</p> : rows.length === 0 ? (
        <p className="cad-empty">No course sales yet. Share your referral link or coupon to start earning.</p>
      ) : (
        <div className="cad-table-wrap">
          <table className="cad-table">
            <thead><tr><th>Date</th><th>Order</th><th>Course</th><th>Customer</th><th>Paid</th><th>Rate</th><th>Commission</th><th>Status</th><th>Source</th></tr></thead>
            <tbody>
              {rows.map((sale) => (
                <tr key={sale.id}>
                  <td data-label="Date">{formatDate(sale.purchasedAt)}</td>
                  <td data-label="Order">{sale.orderRef}</td>
                  <td data-label="Course">{sale.courseTitle}</td>
                  <td data-label="Customer">{sale.customerLabel}</td>
                  <td data-label="Paid">{formatInr(sale.eligibleAmountPaise)}{sale.refundedAmountPaise > 0 && <small> · refunded {formatInr(sale.refundedAmountPaise)}</small>}</td>
                  <td data-label="Rate">{formatRate(sale.commissionRateBps)}</td>
                  <td data-label="Commission">{formatInr(sale.netCommissionPaise)}</td>
                  <td data-label="Status"><span className={`cad-status is-${sale.status}`}>{statusLabel(sale.status)}</span>{sale.status === 'pending' && sale.availableAt && <small> · from {formatDate(sale.availableAt)}</small>}</td>
                  <td data-label="Source">{sourceLabel(sale.attributionSource)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <div className="cpr-actions">
          <button type="button" className="th-btn th-btn--secondary th-btn--sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="cpr-note">Page {page} of {pages}</span>
          <button type="button" className="th-btn th-btn--secondary th-btn--sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
      <p className="cpr-note">Customers are shown as anonymous numbers. TypingHub never shares student contact or payment details.</p>
    </>
  );
};

/* ---------------------------------------------------------------- courses, links, coupon */

const CoursesPanel: React.FC<{ data: AffiliateDashboardData; notify: (text: string) => void }> = ({ data, notify }) => (
  <>
    <h2 className="home-section-heading"><FontAwesomeIcon icon={faLink} className="home-section-icon" aria-hidden="true" /> Courses you can promote</h2>
    {data.courses.length === 0 ? <p className="cad-empty">No courses are open for partner promotion yet. TypingHub will add them here.</p> : (
      <div className="cad-course-grid">
        {data.courses.map((course) => (
          <article key={course.courseId} className="th-card cad-course-card">
            <h3>{course.title}</h3>
            <dl>
              <div><dt>Price</dt><dd>{formatInr(course.pricePaise)}</dd></div>
              <div><dt>Student discount</dt><dd>{course.studentDiscountPaise ? formatInr(course.studentDiscountPaise) : 'None'}</dd></div>
              <div><dt>Your rate</dt><dd>{formatRate(course.commissionRateBps)}</dd></div>
              <div><dt>You earn about</dt><dd>{formatInr(course.estimatedCommissionPaise)}</dd></div>
            </dl>
            <p className="cpr-note">Per eligible purchase at this price. Refunds or other discounts change the final amount.</p>
            <button type="button" className="th-btn th-btn--primary th-btn--sm th-btn--block"
              onClick={() => copyText(course.referralUrl).then(() => notify(`Link for ${course.title} copied`)).catch(() => notify('Copy failed'))}>
              <FontAwesomeIcon icon={faCopy} aria-hidden="true" /> Copy course link
            </button>
          </article>
        ))}
      </div>
    )}
  </>
);

const LinksPanel: React.FC<{ data: AffiliateDashboardData; notify: (text: string, type?: 'ok' | 'error') => void }> = ({ data, notify }) => {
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
    <>
      <h2 className="home-section-heading"><FontAwesomeIcon icon={faLink} className="home-section-icon" aria-hidden="true" /> Referral link generator</h2>
      <p className="home-section-subtext">Add a campaign name to compare where your students come from, for example “September YouTube” or “Telegram group”.</p>
      <form onSubmit={submit}>
        <div className="doc-form-grid">
          <div className="doc-field">
            <label htmlFor="link-course">Course</label>
            <select id="link-course" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              <option value="">All courses page</option>
              {data.courses.map((course) => <option key={course.courseId} value={course.courseId}>{course.title}</option>)}
            </select>
          </div>
          <div className="doc-field">
            <label htmlFor="link-campaign">Campaign name <span className="doc-optional">(Optional)</span></label>
            <input type="text" id="link-campaign" value={campaign} maxLength={40} onChange={(e) => setCampaign(e.target.value)} placeholder="September YouTube video" />
          </div>
        </div>
        <button className="th-btn th-btn--primary" type="submit" disabled={busy}>Generate link</button>
      </form>
      {generated && <CopyRow label="Your link" value={generated} onCopied={(text) => notify(text)} share />}
    </>
  );
};

const CouponPanel: React.FC<{ data: AffiliateDashboardData; notify: (text: string) => void }> = ({ data, notify }) => {
  const coupon = data.coupon;
  if (!coupon) return <p className="cad-empty">Your coupon is not ready yet.</p>;
  const discount = coupon.discountType === 'percentage'
    ? `${formatRate(coupon.discountBps)} off for students`
    : coupon.discountType === 'flat' ? `${formatInr(coupon.discountPaise)} off for students` : 'No student discount';
  return (
    <>
      <h2 className="home-section-heading"><FontAwesomeIcon icon={faTicketAlt} className="home-section-icon" aria-hidden="true" /> Your coupon</h2>
      <CopyRow label="Coupon" value={coupon.code} onCopied={notify} />
      <div className="cad-stats">
        <Stat label="Status" value={coupon.isActive ? 'Active' : 'Off'} />
        <Stat label="Student discount" value={discount} />
      </div>
      <p className="cpr-note">Students who enter this code at checkout are credited to you even without your link. The student discount and your commission are separate; TypingHub sets both.</p>
    </>
  );
};

/* ---------------------------------------------------------------- analytics */

const AnalyticsPanel: React.FC<{ notify: (text: string, type?: 'ok' | 'error') => void }> = ({ notify }) => {
  const [range, setRange] = useState('30d');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [data, setData] = useState<AffiliateAnalytics | null>(null);

  useEffect(() => {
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
      .catch((err) => notify(errText(err, 'Could not load analytics.'), 'error'));
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range, from, to]);

  return (
    <>
      <div className="cad-toolbar">
        <h2 className="home-section-heading"><FontAwesomeIcon icon={faChartLine} className="home-section-icon" aria-hidden="true" /> Analytics</h2>
        <div className="doc-field cad-inline-field">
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
            <input type="date" aria-label="From" value={from} onChange={(e) => setFrom(e.target.value)} />
            <input type="date" aria-label="To" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
        )}
      </div>
      {!data ? <p className="cpr-note">Loading analytics…</p> : (
        <>
          <ol className="cad-funnel" aria-label="Conversion funnel">
            <li><strong>{data.clicks}</strong><span>Clicks</span></li>
            <li><strong>{data.uniqueVisitors}</strong><span>Unique visitors</span></li>
            <li><strong>{data.registrations}</strong><span>Registrations</span></li>
            <li><strong>{data.purchases}</strong><span>Course purchases</span></li>
            <li><strong>{formatInr(data.revenuePaise)}</strong><span>Revenue</span></li>
            <li><strong>{formatInr(data.commissionPaise)}</strong><span>Commission</span></li>
          </ol>
          <p className="cpr-note">
            Conversion rate {data.conversionRate}% = course purchases ÷ unique visitors. Clicks are recorded visits to your link; refreshing the same page does not count again.
            Registrations are accounts created after your link and never earn money by themselves.
          </p>
          {data.courses.length > 0 && (
            <div className="cad-table-wrap">
              <table className="cad-table">
                <thead><tr><th>Course</th><th>Clicks</th><th>Purchases</th><th>Revenue</th><th>Commission</th><th>Conversion</th></tr></thead>
                <tbody>
                  {data.courses.map((row) => (
                    <tr key={row.courseId}>
                      <td data-label="Course">{row.title}</td>
                      <td data-label="Clicks">{row.clicks}</td>
                      <td data-label="Purchases">{row.purchases}</td>
                      <td data-label="Revenue">{formatInr(row.revenuePaise)}</td>
                      <td data-label="Commission">{formatInr(row.commissionPaise)}</td>
                      <td data-label="Conversion">{row.clicks ? `${row.conversionRate}%` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  );
};

/* ---------------------------------------------------------------- commission */

const CommissionPanel: React.FC<{ data: AffiliateDashboardData; notify: (text: string, type?: 'ok' | 'error') => void }> = ({ data, notify }) => {
  const { balances } = data;
  const [month, setMonth] = useState(istMonth());
  const [statement, setStatement] = useState<AffiliateStatement | null>(null);

  useEffect(() => {
    let cancelled = false;
    setStatement(null);
    courseAffiliateApi.statement(month)
      .then((result) => { if (!cancelled) setStatement(result); })
      .catch((err) => notify(errText(err, 'Could not load the statement.'), 'error'));
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month]);

  const download = (kind: string, filename: string) =>
    courseAffiliateApi.download(`/reports/${kind}`, filename).catch((err) => notify(errText(err, 'Could not download the report.'), 'error'));

  return (
    <>
      <h2 className="home-section-heading"><FontAwesomeIcon icon={faWallet} className="home-section-icon" aria-hidden="true" /> Commission</h2>
      <div className="cad-stats">
        <Stat label="Lifetime earned" value={formatInr(balances.lifetimeEarnedPaise)} />
        <Stat label="Pending" value={formatInr(balances.pendingPaise)} hint="In the hold period" />
        <Stat label="Available" value={formatInr(balances.availablePaise)} hint="Can be paid out" />
        <Stat label="Paid" value={formatInr(balances.paidPaise)} />
        <Stat label="Refund adjustments" value={formatInr(balances.refundAdjustmentPaise)} />
        <Stat label="Current balance" value={formatInr(balances.availablePaise)} hint={balances.availablePaise < 0 ? 'Negative after a refund; future sales cover it' : undefined} />
      </div>

      <div className="cad-toolbar">
        <h3 className="cad-subhead">Monthly statement</h3>
        <div className="doc-field cad-inline-field">
          <label htmlFor="st-month">Month</label>
          <select id="st-month" value={month} onChange={(e) => setMonth(e.target.value)}>
            {Array.from({ length: 12 }, (_, index) => istMonth(index)).map((value) => <option key={value} value={value}>{monthLabel(value)}</option>)}
          </select>
        </div>
      </div>
      {statement ? (
        <div className="doc-info-rows cad-statement">
          <div className="doc-info-row"><span className="doc-info-label">Partner</span><span className="doc-info-value">{statement.partner}</span></div>
          <div className="doc-info-row"><span className="doc-info-label">Month</span><span className="doc-info-value">{monthLabel(statement.month)}</span></div>
          <div className="doc-info-row"><span className="doc-info-label">Clicks</span><span className="doc-info-value">{statement.clicks}</span></div>
          <div className="doc-info-row"><span className="doc-info-label">Eligible course orders</span><span className="doc-info-value">{statement.orders}</span></div>
          <div className="doc-info-row"><span className="doc-info-label">Eligible revenue</span><span className="doc-info-value">{formatInr(statement.revenuePaise)}</span></div>
          <div className="doc-info-row"><span className="doc-info-label">Commission (after refunds)</span><span className="doc-info-value">{formatInr(statement.commissionPaise)}</span></div>
          <div className="doc-info-row"><span className="doc-info-label">Paid this month</span><span className="doc-info-value">{formatInr(statement.paidPaise)}</span></div>
          <div className="doc-info-row"><span className="doc-info-label">Available now</span><span className="doc-info-value">{formatInr(statement.availablePaise)}</span></div>
        </div>
      ) : <p className="cpr-note">Loading statement…</p>}

      <div className="cpr-actions">
        <button type="button" className="th-btn th-btn--secondary th-btn--sm" onClick={() => download('sales', 'my-sales.csv')}><FontAwesomeIcon icon={faDownload} aria-hidden="true" /> Sales CSV</button>
        <button type="button" className="th-btn th-btn--secondary th-btn--sm" onClick={() => download('commissions', 'my-commissions.csv')}><FontAwesomeIcon icon={faDownload} aria-hidden="true" /> Commission CSV</button>
      </div>
    </>
  );
};

/* ---------------------------------------------------------------- payouts */

const PayoutsPanel: React.FC<{ data: AffiliateDashboardData; notify: (text: string, type?: 'ok' | 'error') => void; reload: () => Promise<void> }> = ({ data, notify, reload }) => {
  const { balances, program, profile } = data;
  const [rows, setRows] = useState<AffiliatePayoutRow[]>([]);
  const [editing, setEditing] = useState(!profile.payout?.configured);
  const [method, setMethod] = useState(profile.payout?.method || 'upi');
  const [upiId, setUpi] = useState('');
  const [accountHolderName, setHolder] = useState('');
  const [bankAccount, setAccount] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [busy, setBusy] = useState(false);

  const loadRows = useCallback(() => courseAffiliateApi.payouts()
    .then((result) => setRows(result.items || []))
    .catch((err) => notify(errText(err, 'Could not load payouts.'), 'error')), [notify]);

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
      <h2 className="home-section-heading"><FontAwesomeIcon icon={faWallet} className="home-section-icon" aria-hidden="true" /> Payouts</h2>
      <div className="cad-stats">
        <Stat label="Available" value={formatInr(balances.availablePaise)} />
        <Stat label="Minimum payout" value={formatInr(program.minimumPayoutPaise)} />
        <Stat label="Payout method" value={profile.payout?.configured ? (profile.payout.method === 'upi' ? 'UPI' : 'Bank') : 'Not added'}
          hint={profile.payout?.configured ? (profile.payout.upiMasked || profile.payout.accountMasked) : undefined} />
      </div>

      {data.openPayout ? (
        <p className="cad-empty">A payout of {formatInr(data.openPayout.amountPaise)} requested on {formatDate(data.openPayout.requestedAt)} is {statusLabel(data.openPayout.status).toLowerCase()}.</p>
      ) : short > 0 ? (
        <p className="cad-empty">Earn {formatInr(short)} more before requesting a payout.</p>
      ) : null}
      <div className="cpr-actions">
        <button type="button" className="th-btn th-btn--primary" disabled={!canRequest || busy} onClick={requestPayout}>Request payout</button>
        {!editing && <button type="button" className="th-btn th-btn--secondary" onClick={() => setEditing(true)}>{profile.payout?.configured ? 'Change payout details' : 'Add payout details'}</button>}
      </div>

      {editing && (
        profile.status !== 'active' ? <p className="cpr-note">Accept the partner terms before adding payout details.</p> : (
          <form onSubmit={saveMethod} className="cad-subform">
            <h3 className="cad-subhead">Payout details</h3>
            <div className="doc-form-grid">
              <div className="doc-field">
                <label htmlFor="po-method">Method</label>
                <select id="po-method" value={method} onChange={(e) => setMethod(e.target.value)}>
                  <option value="upi">UPI</option>
                  <option value="bank">Bank transfer</option>
                </select>
              </div>
              {method === 'upi' ? (
                <div className="doc-field">
                  <label htmlFor="po-upi">UPI ID <span className="doc-required">*</span></label>
                  <input type="text" id="po-upi" value={upiId} onChange={(e) => setUpi(e.target.value.trim())} required placeholder="name@bank" autoComplete="off" />
                </div>
              ) : (
                <>
                  <div className="doc-field">
                    <label htmlFor="po-holder">Account holder name <span className="doc-required">*</span></label>
                    <input type="text" id="po-holder" value={accountHolderName} onChange={(e) => setHolder(e.target.value)} required autoComplete="off" />
                  </div>
                  <div className="doc-field">
                    <label htmlFor="po-account">Account number <span className="doc-required">*</span></label>
                    <input type="text" id="po-account" inputMode="numeric" value={bankAccount} onChange={(e) => setAccount(e.target.value.replace(/\D/g, ''))} required autoComplete="off" />
                  </div>
                  <div className="doc-field">
                    <label htmlFor="po-ifsc">IFSC <span className="doc-required">*</span></label>
                    <input type="text" id="po-ifsc" value={ifsc} onChange={(e) => setIfsc(e.target.value.toUpperCase())} required autoComplete="off" />
                  </div>
                </>
              )}
            </div>
            <div className="cpr-actions">
              <button className="th-btn th-btn--primary" type="submit" disabled={busy}>Save payout details</button>
              {profile.payout?.configured && <button className="th-btn th-btn--secondary" type="button" onClick={() => setEditing(false)}>Cancel</button>}
            </div>
            <p className="cpr-note">Saved details are shown masked. They are used only to pay you.</p>
          </form>
        )
      )}

      <h3 className="cad-subhead">Payout history</h3>
      {rows.length === 0 ? <p className="cad-empty">No payout history yet.</p> : (
        <div className="cad-table-wrap">
          <table className="cad-table">
            <thead><tr><th>Payout</th><th>Amount</th><th>Requested</th><th>Status</th><th>Paid on</th><th>Method</th><th>Reference (UTR)</th></tr></thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td data-label="Payout">#{String(row.id).slice(-6).toUpperCase()}</td>
                  <td data-label="Amount">{formatInr(row.status === 'paid' ? row.paidAmountPaise : row.amountPaise)}</td>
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
      <div className="cpr-actions">
        <button type="button" className="th-btn th-btn--secondary th-btn--sm"
          onClick={() => courseAffiliateApi.download('/reports/payouts', 'my-payouts.csv').catch((err) => notify(errText(err, 'Could not download.'), 'error'))}>
          <FontAwesomeIcon icon={faDownload} aria-hidden="true" /> Payout CSV
        </button>
      </div>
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
      <h2 className="home-section-heading"><FontAwesomeIcon icon={faLightbulb} className="home-section-icon" aria-hidden="true" /> Suggest a course</h2>
      <p className="home-section-subtext">Can&apos;t find a course your students need? Suggest it. TypingHub decides what to build; if it launches, it is a TypingHub course you can promote like any other.</p>
      {!enabled ? <p className="cad-empty">Course suggestions are closed right now. You can still email TypingHub.</p> : (
        <form onSubmit={submit}>
          <div className="doc-form-grid">
            <div className="doc-field doc-field-full"><label htmlFor="sg-name">Course name <span className="doc-required">*</span></label><input type="text" id="sg-name" value={form.courseName} onChange={set('courseName')} required maxLength={140} /></div>
            <div className="doc-field"><label htmlFor="sg-exam">Target exam <span className="doc-optional">(Optional)</span></label><input type="text" id="sg-exam" value={form.targetExam} onChange={set('targetExam')} maxLength={120} /></div>
            <div className="doc-field"><label htmlFor="sg-demand">Approximate audience demand <span className="doc-optional">(Optional)</span></label><input type="text" id="sg-demand" value={form.audienceDemand} onChange={set('audienceDemand')} maxLength={120} placeholder="e.g. 200 students asked this month" /></div>
            <div className="doc-field doc-field-full"><label htmlFor="sg-why">Why students need it <span className="doc-optional">(Optional)</span></label><textarea id="sg-why" rows={3} value={form.reason} onChange={set('reason')} maxLength={1000} /></div>
            <div className="doc-field doc-field-full"><label htmlFor="sg-notes">Additional notes <span className="doc-optional">(Optional)</span></label><textarea id="sg-notes" rows={2} value={form.description} onChange={set('description')} maxLength={1000} /></div>
            <div className="doc-field doc-field-full"><label htmlFor="sg-link">Reference link <span className="doc-optional">(Optional)</span></label><input type="text" id="sg-link" value={form.referenceLink} onChange={set('referenceLink')} placeholder="https://" /></div>
          </div>
          <button className="th-btn th-btn--primary" type="submit" disabled={busy}>Send suggestion</button>
        </form>
      )}
      <h3 className="cad-subhead">Your suggestions</h3>
      {mine.length === 0 ? <p className="cad-empty">No suggestions yet.</p> : (
        <ul className="cad-request-list">
          {mine.map((item) => (
            <li key={item.id}><strong>{item.requestedTitle}</strong><span className={`cad-status is-${item.status}`}>{statusLabel(item.status)}</span><small>{formatDate(item.createdAt)}</small></li>
          ))}
        </ul>
      )}
    </>
  );
};

/* ---------------------------------------------------------------- contact, profile, terms */

const ContactPanel: React.FC<{ email: string }> = ({ email }) => (
  <>
    <h2 className="home-section-heading"><FontAwesomeIcon icon={faEnvelope} className="home-section-icon" aria-hidden="true" /> Contact TypingHub</h2>
    <p className="home-section-subtext">Questions about a course idea, a sale or a payout go to the TypingHub partnership team.</p>
    {email ? (
      <>
        <p className="cad-email">{email}</p>
        <a className="th-btn th-btn--primary" href={`mailto:${email}?subject=${encodeURIComponent('TypingHub Course / Affiliate Partnership Query')}`}>
          <FontAwesomeIcon icon={faEnvelope} aria-hidden="true" /> Email TypingHub
        </a>
      </>
    ) : <Link className="th-btn th-btn--primary" to="/contact-us">Contact TypingHub</Link>}
  </>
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
    <>
      <h2 className="home-section-heading"><FontAwesomeIcon icon={faUserCircle} className="home-section-icon" aria-hidden="true" /> Profile</h2>
      <form onSubmit={submit}>
        <div className="doc-form-grid">
          {PROFILE_FIELDS.map(([key, label, type]) => (
            <div className="doc-field" key={key}>
              <label htmlFor={`pf-${key}`}>{label}</label>
              <input type={type} id={`pf-${key}`} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            </div>
          ))}
        </div>
        <button className="th-btn th-btn--primary" type="submit" disabled={busy}>Save profile</button>
      </form>
      <p className="cpr-note">Email: {profile.email}. Your commission rate, sales, ledger, payouts and approval are managed by TypingHub and cannot be edited here.</p>
    </>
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
    <>
      <h2 className="home-section-heading"><FontAwesomeIcon icon={faFileContract} className="home-section-icon" aria-hidden="true" /> Partner terms{version ? ` · version ${version}` : ''}</h2>
      <ol className="cad-terms">{paragraphs.map((paragraph) => <li key={paragraph}>{paragraph}</li>)}</ol>
      {data.termsAccepted ? (
        <p className="cad-empty"><FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /> You accepted these terms.</p>
      ) : data.profile.status === 'suspended' ? (
        <p className="cad-empty"><FontAwesomeIcon icon={faExclamationTriangle} aria-hidden="true" /> Terms cannot be accepted while the account is suspended.</p>
      ) : (
        <>
          <label className="cad-agree"><input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} /> I have read and accept the TypingHub partner terms, including the disclosure rule.</label>
          <button type="button" className="th-btn th-btn--primary" disabled={!agreed || busy || paragraphs.length === 0} onClick={accept}>Accept terms</button>
        </>
      )}
    </>
  );
};

export default AffiliateDashboard;
