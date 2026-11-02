import React, { useCallback, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faArrowLeft,
  faBan,
  faBell,
  faChartLine,
  faChartPie,
  faCheckCircle,
  faChevronLeft,
  faChevronRight,
  faClipboardList,
  faCog,
  faDownload,
  faExclamationTriangle,
  faFileCsv,
  faFlag,
  faGraduationCap,
  faHandshake,
  faHourglassHalf,
  faLightbulb,
  faLink,
  faLock,
  faMoneyCheckAlt,
  faPercent,
  faPlus,
  faReceipt,
  faRedo,
  faRupeeSign,
  faSave,
  faSearch,
  faTicketAlt,
  faUndo,
  faUserCheck,
  faUserPlus,
  faUsers,
  faWallet
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../../contexts/AuthContext';
import { isSuperAdminUser } from '../../constants/departments';
import {
  formatDate,
  formatInr,
  formatRate,
  PARTNER_TYPES,
  partnerTypeLabel,
  ProgramSettings,
  rupeesToPaise,
  sourceLabel,
  statusLabel,
  SuperApplication,
  SuperAudit,
  SuperCoupon,
  SuperCourseConfig,
  SuperCoursePerformance,
  SuperDemand,
  SuperDemandDetail,
  superAdminApi,
  SuperFlag,
  SuperOverview,
  SuperPartner,
  SuperPayout,
  SuperSale
} from '../../../services/courseAffiliate';
import '../../styles/admin-theme.css';
import './DepartmentPages.css';
import './CourseCouponDepartment.css';
import './SuperAdminAffiliate.css';

type Tab = 'overview' | 'applications' | 'partners' | 'sales' | 'courses' | 'coupons' | 'demand' | 'payouts' | 'reports' | 'settings' | 'audit';
type AlertFn = (type: 'success' | 'error', message: string) => void;
interface RangeState { preset: string; from: string; to: string }
interface Counts { applications: number; payouts: number; demand: number; flags: number }

const errText = (err: unknown, fallback: string) => (err instanceof Error && err.message ? err.message : fallback);

const RANGE_OPTIONS: Array<[string, string]> = [
  ['today', 'Today'],
  ['yesterday', 'Yesterday'],
  ['7d', 'Last 7 days'],
  ['30d', 'Last 30 days'],
  ['this_month', 'This month'],
  ['last_month', 'Last month'],
  ['lifetime', 'Lifetime'],
  ['custom', 'Custom range']
];

/** IST calendar dates into the half-open ISO range the API expects. */
function rangeArgs(range: RangeState): [string, string | undefined, string | undefined] | null {
  if (range.preset !== 'custom') return [range.preset, undefined, undefined];
  if (!range.from || !range.to) return null;
  const from = new Date(`${range.from}T00:00:00+05:30`);
  const to = new Date(`${range.to}T00:00:00+05:30`);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || to < from) return null;
  return ['custom', from.toISOString(), new Date(to.getTime() + 86400000).toISOString()];
}

const TABS: Array<{ id: Tab; label: string; icon: IconDefinition; count?: keyof Counts }> = [
  { id: 'overview', label: 'Overview', icon: faChartPie },
  { id: 'applications', label: 'Applications', icon: faUserPlus, count: 'applications' },
  { id: 'partners', label: 'Partners', icon: faHandshake },
  { id: 'sales', label: 'Affiliate Sales', icon: faReceipt },
  { id: 'courses', label: 'Courses', icon: faGraduationCap },
  { id: 'coupons', label: 'Coupons', icon: faTicketAlt },
  { id: 'demand', label: 'Course Demand', icon: faLightbulb, count: 'demand' },
  { id: 'payouts', label: 'Payouts', icon: faMoneyCheckAlt, count: 'payouts' },
  { id: 'reports', label: 'Reports', icon: faFileCsv },
  { id: 'settings', label: 'Settings', icon: faCog },
  { id: 'audit', label: 'Audit & Flags', icon: faClipboardList, count: 'flags' }
];

/* ---------------------------------------------------------------- shared bits */

const StatusPill: React.FC<{ status: string }> = ({ status }) => (
  <span className={`cc-status-pill ${status}`}>{statusLabel(status)}</span>
);

const Money: React.FC<{ paise?: number | null }> = ({ paise }) => (
  <span className={`sab-num${Number(paise) < 0 ? ' is-negative' : ''}`}>{formatInr(paise)}</span>
);

const Metric: React.FC<{ icon: IconDefinition; tone: string; label: string; value: React.ReactNode; sub?: React.ReactNode }> = ({ icon, tone, label, value, sub }) => (
  <div className="cc-metric-card">
    <div className={`cc-metric-icon ${tone}`}><FontAwesomeIcon icon={icon} /></div>
    <div className="cc-metric-data">
      <span className="m-label">{label}</span>
      <span className="m-value">{value}</span>
      {sub !== undefined && <span className="m-sub">{sub}</span>}
    </div>
  </div>
);

const Pager: React.FC<{ page: number; total: number; limit: number; onPage: (page: number) => void }> = ({ page, total, limit, onPage }) => {
  const pages = Math.max(1, Math.ceil(total / limit));
  return (
    <div className="cc-purchase-pager">
      <span>{total} record{total === 1 ? '' : 's'} · page {page} of {pages}</span>
      <div className="cc-action-group">
        <button type="button" className="cc-secondary-btn" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <FontAwesomeIcon icon={faChevronLeft} /> Previous
        </button>
        <button type="button" className="cc-secondary-btn" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          Next <FontAwesomeIcon icon={faChevronRight} />
        </button>
      </div>
    </div>
  );
};

const EmptyRow: React.FC<{ colSpan: number; loading: boolean; text: string }> = ({ colSpan, loading, text }) => (
  <tr><td colSpan={colSpan} className="sab-empty">{loading ? 'Loading…' : text}</td></tr>
);

const RangeBar: React.FC<{ range: RangeState; onChange: (next: RangeState) => void }> = ({ range, onChange }) => (
  <div className="sab-range-bar">
    <label htmlFor="sab-range">Date range</label>
    <select id="sab-range" className="cc-select-filter" value={range.preset} onChange={(e) => onChange({ ...range, preset: e.target.value })}>
      {RANGE_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select>
    {range.preset === 'custom' && (
      <>
        <input type="date" aria-label="From date" value={range.from} onChange={(e) => onChange({ ...range, from: e.target.value })} />
        <input type="date" aria-label="To date" value={range.to} onChange={(e) => onChange({ ...range, to: e.target.value })} />
      </>
    )}
  </div>
);

const ChannelLinks: React.FC<{ row: { youtubeUrl?: string; instagramUrl?: string; telegramUrl?: string; websiteUrl?: string } }> = ({ row }) => {
  const links: Array<[string, string | undefined]> = [
    ['YouTube', row.youtubeUrl], ['Instagram', row.instagramUrl], ['Telegram', row.telegramUrl], ['Website', row.websiteUrl]
  ];
  const present = links.filter(([, url]) => url);
  if (!present.length) return <span className="sab-muted">—</span>;
  return (
    <div className="sab-links">
      {present.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noopener noreferrer nofollow">{label}</a>)}
    </div>
  );
};

/* ---------------------------------------------------------------- page */

const SuperAdminAffiliate: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const allowed = isSuperAdminUser(user);
  const [tab, setTab] = useState<Tab>('overview');
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [counts, setCounts] = useState<Counts>({ applications: 0, payouts: 0, demand: 0, flags: 0 });
  const [courses, setCourses] = useState<SuperCourseConfig[]>([]);
  const [settings, setSettings] = useState<ProgramSettings | null>(null);

  const onAlert: AlertFn = useCallback((type, message) => {
    setAlert({ type, message });
    window.setTimeout(() => setAlert((current) => (current && current.message === message ? null : current)), type === 'success' ? 3500 : 6000);
  }, []);

  const refreshShared = useCallback(async () => {
    if (!allowed) return;
    try {
      const [overview, courseList, program] = await Promise.all([
        superAdminApi.overview('today'),
        superAdminApi.courses(),
        superAdminApi.settings()
      ]);
      setCounts({
        applications: overview.cards.pendingApplications,
        payouts: overview.cards.pendingPayouts,
        demand: overview.cards.pendingCourseDemands,
        flags: overview.cards.openFlags
      });
      setCourses(courseList.courses || []);
      setSettings(program);
    } catch (err) {
      onAlert('error', errText(err, 'Could not load affiliate business data.'));
    }
  }, [allowed, onAlert]);

  useEffect(() => { refreshShared(); }, [refreshShared]);

  if (!allowed) {
    return (
      <div className="department-page sab-page">
        <Helmet><title>Access denied — TypingHub Admin</title><meta name="robots" content="noindex, nofollow" /></Helmet>
        <div className="dept-page-master-shell" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <FontAwesomeIcon icon={faLock} size="3x" style={{ color: '#dc2626', marginBottom: '16px' }} />
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: '0 0 8px 0' }}>403 — Super Admin only</h2>
          <p style={{ fontSize: '13.5px', color: '#64748b', margin: '0 0 20px 0' }}>
            Affiliate Business holds partner payouts and revenue. Only the Super Admin can open it.
          </p>
          <button type="button" onClick={() => navigate('/admin/dashboard')} className="cc-primary-btn">
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>Return to Dashboard</span>
          </button>
        </div>
      </div>
    );
  }

  const shared = { onAlert, courses, settings, refreshShared };

  return (
    <div className="department-page sab-page">
      <Helmet>
        <title>Affiliate Business — TypingHub Admin</title>
        <meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
      </Helmet>
      <div className="dept-page-master-shell">
        <header className="dept-subpage-header">
          <div className="dept-subpage-info">
            <div className="dept-breadcrumb-row">
              <span className="breadcrumb-link" onClick={() => navigate('/admin/dashboard')}>Operations Console</span>
              <span className="breadcrumb-sep">/</span>
              <span className="breadcrumb-current">Affiliate Business</span>
              <span className="sab-owner-badge"><FontAwesomeIcon icon={faLock} /> Super Admin only</span>
            </div>
            <h1 className="dept-subpage-title">Course Partners &amp; Business</h1>
            <p className="dept-subpage-desc">
              Partner applications, verified course sales, commission, payouts, and what students and teachers are asking TypingHub to build next.
            </p>
          </div>
          <div className="dept-subpage-actions">
            <button type="button" onClick={() => navigate('/admin/dashboard')} className="th-back-btn">
              <FontAwesomeIcon icon={faArrowLeft} />
              <span>Back to Dashboard</span>
            </button>
          </div>
        </header>

        {alert && (
          <div className={`sab-alert ${alert.type === 'success' ? 'is-success' : 'is-error'}`} role={alert.type === 'error' ? 'alert' : 'status'}>
            <span>{alert.message}</span>
            <button type="button" aria-label="Dismiss" onClick={() => setAlert(null)}>×</button>
          </div>
        )}

        <nav className="dept-navigation-tabbar" aria-label="Affiliate business sections">
          {TABS.map((item) => (
            <button key={item.id} type="button" className={`dept-tab-btn ${tab === item.id ? 'is-active' : ''}`} onClick={() => setTab(item.id)}>
              <FontAwesomeIcon icon={item.icon} />
              <span>{item.label}</span>
              {item.count && counts[item.count] > 0 && <span className="tab-pill-count">{counts[item.count]}</span>}
            </button>
          ))}
        </nav>

        {tab === 'overview' && <OverviewTab {...shared} />}
        {tab === 'applications' && <ApplicationsTab {...shared} />}
        {tab === 'partners' && <PartnersTab {...shared} />}
        {tab === 'sales' && <SalesTab {...shared} />}
        {tab === 'courses' && <CoursesTab {...shared} />}
        {tab === 'coupons' && <CouponsTab {...shared} />}
        {tab === 'demand' && <DemandTab {...shared} />}
        {tab === 'payouts' && <PayoutsTab {...shared} />}
        {tab === 'reports' && <ReportsTab {...shared} />}
        {tab === 'settings' && <SettingsTab {...shared} />}
        {tab === 'audit' && <AuditTab {...shared} />}
      </div>
    </div>
  );
};

interface TabProps {
  onAlert: AlertFn;
  courses: SuperCourseConfig[];
  settings: ProgramSettings | null;
  refreshShared: () => Promise<void>;
}

/* ---------------------------------------------------------------- overview */

const OverviewTab: React.FC<TabProps> = ({ onAlert, refreshShared }) => {
  const [range, setRange] = useState<RangeState>({ preset: 'this_month', from: '', to: '' });
  const [data, setData] = useState<SuperOverview | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    const args = rangeArgs(range);
    if (!args) return;
    setLoading(true);
    try {
      setData(await superAdminApi.overview(...args));
    } catch (err) {
      onAlert('error', errText(err, 'Could not load the overview.'));
    } finally {
      setLoading(false);
    }
  }, [range, onAlert]);

  useEffect(() => { load(); }, [load]);

  const c = data?.cards;
  const totalOrders = (c?.directOrders || 0) + (c?.affiliateOrders || 0);
  const totalRevenue = (c?.directRevenuePaise || 0) + (c?.affiliateRevenuePaise || 0);
  const share = (part: number, whole: number) => (whole > 0 ? `${Math.round((part / whole) * 100)}%` : '0%');
  const rangeLabel = (RANGE_OPTIONS.find(([value]) => value === range.preset) || ['', 'Selected range'])[1];

  return (
    <div className="course-coupon-dept-container">
      <div className="cc-fixed-filter-bar">
        <div className="cc-filter-bar-left"><RangeBar range={range} onChange={setRange} /></div>
        <div className="cc-filter-bar-right">
          <button type="button" className="cc-secondary-btn" onClick={() => { load(); refreshShared(); }} disabled={loading}>
            <FontAwesomeIcon icon={faRedo} /> {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </div>

      {!c ? <div className="cc-content-card sab-empty">{loading ? 'Loading overview…' : 'No data yet.'}</div> : (
        <>
          <h3 className="sab-section-title"><FontAwesomeIcon icon={faUsers} /> Partners &amp; work waiting</h3>
          <div className="cc-metrics-grid">
            <Metric icon={faHandshake} tone="blue" label="Partners" value={c.totalAffiliates} sub={`${c.activeAffiliates} active`} />
            <Metric icon={faUserPlus} tone="orange" label="Pending applications" value={c.pendingApplications} sub="Waiting for your decision" />
            <Metric icon={faMoneyCheckAlt} tone="purple" label="Pending payouts" value={c.pendingPayouts} sub="Requests to pay or reject" />
            <Metric icon={faLightbulb} tone="green" label="Course demand to review" value={c.pendingCourseDemands} sub={`${c.recentCourseRequests} requests in 30 days`} />
            <Metric icon={faFlag} tone="orange" label="Open review flags" value={c.openFlags} sub="Self-purchase, spikes, refunds" />
          </div>

          <h3 className="sab-section-title"><FontAwesomeIcon icon={faChartLine} /> Course sales · {rangeLabel}</h3>
          <div className="cc-metrics-grid">
            <Metric icon={faReceipt} tone="blue" label="Affiliate orders" value={c.affiliateOrders} sub={`Today ${c.ordersToday} · this month ${c.ordersThisMonth}`} />
            <Metric icon={faRupeeSign} tone="green" label="Affiliate revenue" value={formatInr(c.affiliateRevenuePaise)} sub="Paid by students, after discounts" />
            <Metric icon={faRupeeSign} tone="blue" label="Direct course revenue" value={formatInr(c.directRevenuePaise)} sub={`${c.directOrders} direct orders`} />
            <Metric icon={faPercent} tone="purple" label="Affiliate conversion" value={`${c.conversionRate}%`} sub={`${c.uniqueVisitors} unique referral visitors`} />
          </div>

          <h3 className="sab-section-title"><FontAwesomeIcon icon={faWallet} /> Commission you owe · all time</h3>
          <div className="cc-metrics-grid">
            <Metric icon={faHourglassHalf} tone="orange" label="Pending (in hold)" value={formatInr(c.commissionPendingPaise)} sub="Not payable yet" />
            <Metric icon={faWallet} tone="blue" label="Available to pay" value={formatInr(c.commissionAvailablePaise)} sub="After hold, minus payouts" />
            <Metric icon={faCheckCircle} tone="green" label="Paid to partners" value={formatInr(c.commissionPaidPaise)} sub="Marked paid with UTR" />
            <Metric icon={faExclamationTriangle} tone="purple" label="Outstanding liability" value={formatInr(c.outstandingPaise)} sub="Pending + available" />
            <Metric icon={faUndo} tone="orange" label="Refund adjustments" value={formatInr(c.refundAdjustmentPaise)} sub="Commission reversed by refunds" />
          </div>

          <div className="sab-two-col">
            <div className="cc-content-card">
              <h3 className="sab-section-title"><FontAwesomeIcon icon={faRupeeSign} /> Where partner revenue goes · {rangeLabel}</h3>
              <div className="sab-split">
                <div>
                  <span>Direct sales</span>
                  <strong>{c.directOrders}</strong>
                  <small>{formatInr(c.directRevenuePaise)} · {share(c.directOrders, totalOrders)} of orders</small>
                </div>
                <div>
                  <span>Affiliate sales</span>
                  <strong>{c.affiliateOrders}</strong>
                  <small>{formatInr(c.affiliateRevenuePaise)} · {share(c.affiliateRevenuePaise, totalRevenue)} of revenue</small>
                </div>
              </div>
              <ul className="sab-breakdown">
                <li><span>Students paid through partners</span><strong>{formatInr(c.affiliateRevenuePaise)}</strong></li>
                <li className="is-minus"><span>Refunded</span><strong>− {formatInr(c.affiliateRefundedPaise)}</strong></li>
                <li className="is-minus"><span>Partner commission (after refund reversals)</span><strong>− {formatInr(c.affiliateCommissionCostPaise)}</strong></li>
                <li className="is-total"><span>TypingHub keeps, before other costs</span><strong>{formatInr(c.affiliateKeptPaise)}</strong></li>
              </ul>
              <p className="sab-muted">Every figure comes from verified, captured Razorpay payments. Commission rates are the rates saved on each sale.</p>
            </div>
            <div className="cc-content-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 12 }}>
                <h3 className="sab-section-title" style={{ margin: 0 }}><FontAwesomeIcon icon={faBell} /> Alerts</h3>
                {data && data.notifications.length > 0 && (
                  <button type="button" className="cc-secondary-btn" onClick={async () => {
                    try {
                      await superAdminApi.markAlertsRead();
                      await load();
                    } catch (err) {
                      onAlert('error', errText(err, 'Could not clear alerts.'));
                    }
                  }}>Mark all read</button>
                )}
              </div>
              {data && data.notifications.length > 0 ? (
                <ul className="sab-alert-list">
                  {data.notifications.map((item) => (
                    <li key={item._id}><strong>{item.title}</strong>{item.body}<br /><time>{formatDate(item.createdAt)}</time></li>
                  ))}
                </ul>
              ) : <p className="sab-muted">No unread alerts. New applications, payout requests, refund adjustments and high course demand appear here.</p>}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

/* ---------------------------------------------------------------- applications */

const emptyPartner = {
  fullName: '', email: '', mobile: '', partnerType: 'teacher', affiliateCode: '', commissionPercent: '',
  brandName: '', youtubeUrl: '', instagramUrl: '', telegramUrl: '', websiteUrl: '', notes: ''
};

const ApplicationsTab: React.FC<TabProps> = ({ onAlert, settings, refreshShared }) => {
  const [status, setStatus] = useState('pending');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<SuperApplication[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [openId, setOpenId] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(emptyPartner);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async (nextPage = page) => {
    setLoading(true);
    try {
      const data = await superAdminApi.applications(status, search, nextPage);
      setRows(data.items || []);
      setTotal(data.total || 0);
      setPage(nextPage);
    } catch (err) {
      onAlert('error', errText(err, 'Could not load applications.'));
    } finally {
      setLoading(false);
    }
  }, [status, search, page, onAlert]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(1); }, [status]);

  const createPartner = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const result = await superAdminApi.createPartner(form);
      onAlert('success', `Partner ${result.profile.displayName} created with code ${result.profile.affiliateCode}. They sign in with ${form.email} to link the profile and accept the terms.`);
      setForm(emptyPartner);
      setShowCreate(false);
      refreshShared();
    } catch (err) {
      onAlert('error', errText(err, 'Could not create the partner.'));
    } finally {
      setSaving(false);
    }
  };

  const set = (key: keyof typeof emptyPartner) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((current) => ({ ...current, [key]: e.target.value }));

  return (
    <div className="course-coupon-dept-container">
      <div className="cc-fixed-filter-bar">
        <div className="cc-filter-bar-left">
          <div className="cc-search-wrap">
            <FontAwesomeIcon icon={faSearch} className="cc-search-icon" />
            <input className="cc-search-input" placeholder="Search name, email or preferred code…" value={search}
              onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') load(1); }} />
          </div>
          <select className="cc-select-filter" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Application status">
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="suspended">Suspended</option>
            <option value="">All applications</option>
          </select>
          <button type="button" className="cc-secondary-btn" onClick={() => load(1)}>Search</button>
        </div>
        <div className="cc-filter-bar-right">
          <button type="button" className="cc-primary-btn" onClick={() => setShowCreate((open) => !open)}>
            <FontAwesomeIcon icon={showCreate ? faArrowLeft : faPlus} />
            <span>{showCreate ? 'Close form' : 'Add partner directly'}</span>
          </button>
        </div>
      </div>

      {showCreate && (
        <div className="cc-form-container">
          <div className="cc-form-header">
            <div className="cc-form-title"><FontAwesomeIcon icon={faUserPlus} /><span>Add a teacher you already know</span></div>
          </div>
          <p className="cc-grant-hint">No public application needed. The teacher signs in with this email; Google sign-in links the profile at once, a password account gets a one-time email code. Bank or UPI details are collected only after they accept the terms.</p>
          <form onSubmit={createPartner}>
            <div className="cc-form-grid">
              <div className="cc-form-group"><label>Full name *</label><input value={form.fullName} onChange={set('fullName')} required /></div>
              <div className="cc-form-group"><label>Email *</label><input type="email" value={form.email} onChange={set('email')} required /></div>
              <div className="cc-form-group"><label>Mobile *</label><input inputMode="numeric" value={form.mobile} onChange={set('mobile')} required /></div>
              <div className="cc-form-group"><label>Partner type</label>
                <select value={form.partnerType} onChange={set('partnerType')}>
                  {PARTNER_TYPES.map((type) => <option key={type.id} value={type.id}>{type.label}</option>)}
                </select>
              </div>
              <div className="cc-form-group"><label>Affiliate code</label><input value={form.affiliateCode} onChange={set('affiliateCode')} placeholder="Generated if blank" /><small className="sab-hint">4–16 letters/numbers</small></div>
              <div className="cc-form-group"><label>Commission % (optional)</label>
                <input value={form.commissionPercent} onChange={set('commissionPercent')} inputMode="decimal"
                  placeholder={`Default ${formatRate(settings?.defaultCommissionBps ?? 2500)} · ${formatRate(settings?.minCommissionBps ?? 500)}–${formatRate(settings?.maxCommissionBps ?? 5000)}`} />
              </div>
              <div className="cc-form-group"><label>Coaching / brand</label><input value={form.brandName} onChange={set('brandName')} /></div>
              <div className="cc-form-group"><label>YouTube</label><input value={form.youtubeUrl} onChange={set('youtubeUrl')} placeholder="https://" /></div>
              <div className="cc-form-group"><label>Instagram</label><input value={form.instagramUrl} onChange={set('instagramUrl')} placeholder="https://" /></div>
              <div className="cc-form-group"><label>Telegram</label><input value={form.telegramUrl} onChange={set('telegramUrl')} placeholder="https://" /></div>
              <div className="cc-form-group"><label>Website</label><input value={form.websiteUrl} onChange={set('websiteUrl')} placeholder="https://" /></div>
              <div className="cc-form-group cc-form-span"><label>Internal note (partner never sees this)</label><input value={form.notes} onChange={set('notes')} placeholder="e.g. Contacted by email, 65K subscribers" /></div>
            </div>
            <div className="cc-form-actions">
              <button type="submit" className="cc-primary-btn" disabled={saving}><FontAwesomeIcon icon={faUserCheck} /> {saving ? 'Creating…' : 'Create partner'}</button>
              <button type="button" className="cc-secondary-btn" onClick={() => setShowCreate(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="cc-content-card">
        <div className="cc-table-wrap">
          <table className="cc-data-table">
            <thead>
              <tr><th>Applicant</th><th>Type &amp; audience</th><th>Channels</th><th>Preferred code</th><th>Applied</th><th>Status</th><th style={{ textAlign: 'right' }}>Actions</th></tr>
            </thead>
            <tbody>
              {rows.length === 0 && <EmptyRow colSpan={7} loading={loading} text="No applications in this list." />}
              {rows.map((row) => (
                <React.Fragment key={row._id}>
                  <tr>
                    <td><div className="sab-cell-stack"><span className="cc-item-name">{row.fullName}</span><small>{row.email} · {row.mobile}</small></div></td>
                    <td><div className="sab-cell-stack"><span>{partnerTypeLabel(row.partnerType)}</span><small>{[row.audienceSize, row.niche].filter(Boolean).join(' · ') || '—'}</small></div></td>
                    <td><ChannelLinks row={row} /></td>
                    <td>{row.preferredCode ? <span className="cc-ticket-badge">{row.preferredCode}</span> : '—'}</td>
                    <td>{formatDate(row.createdAt)}</td>
                    <td><StatusPill status={row.status} /></td>
                    <td style={{ textAlign: 'right' }}>
                      <button type="button" className="cc-secondary-btn" onClick={() => setOpenId(openId === row._id ? '' : row._id)}>
                        {openId === row._id ? 'Close' : row.status === 'pending' ? 'Review' : 'Details'}
                      </button>
                    </td>
                  </tr>
                  {openId === row._id && (
                    <tr className="sab-detail-row"><td colSpan={7}>
                      <ApplicationReview row={row} settings={settings} onAlert={onAlert} onDone={() => { setOpenId(''); load(page); refreshShared(); }} />
                    </td></tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
        <Pager page={page} total={total} limit={20} onPage={(next) => load(next)} />
      </div>
    </div>
  );
};

const ApplicationReview: React.FC<{ row: SuperApplication; settings: ProgramSettings | null; onAlert: AlertFn; onDone: () => void }> = ({ row, settings, onAlert, onDone }) => {
  const [code, setCode] = useState(row.preferredCode || '');
  const [rate, setRate] = useState('');
  const [notes, setNotes] = useState(row.internalNotes || '');
  const [busy, setBusy] = useState(false);

  const act = async (kind: 'approve' | 'reject') => {
    if (kind === 'reject' && !window.confirm(`Reject ${row.fullName}'s application? They will get an email.`)) return;
    setBusy(true);
    try {
      if (kind === 'approve') {
        const result = await superAdminApi.approve(row._id, { affiliateCode: code, commissionPercent: rate || undefined, notes });
        onAlert('success', `${row.fullName} approved with code ${result.profile.affiliateCode}.`);
      } else {
        await superAdminApi.reject(row._id, notes);
        onAlert('success', `${row.fullName}'s application was rejected.`);
      }
      onDone();
    } catch (err) {
      onAlert('error', errText(err, 'Could not update the application.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="cc-form-container">
      <dl className="sab-definition-list">
        <div><dt>Coaching / brand</dt><dd>{row.brandName || '—'}</dd></div>
        <div><dt>Primary audience</dt><dd>{row.primaryAudience || '—'}</dd></div>
        <div><dt>Audience size</dt><dd>{row.audienceSize || '—'}</dd></div>
        <div><dt>Exams / niche</dt><dd>{row.niche || '—'}</dd></div>
        <div className="cc-form-span"><dt>Message to TypingHub</dt><dd>{row.message || '—'}</dd></div>
      </dl>
      {row.status === 'pending' || row.status === 'rejected' ? (
        <>
          <div className="cc-form-grid">
            <div className="cc-form-group"><label>Affiliate code *</label><input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="AMAN10" /></div>
            <div className="cc-form-group"><label>Commission %</label><input value={rate} inputMode="decimal" onChange={(e) => setRate(e.target.value)} /><small className="sab-hint">Blank = default {formatRate(settings?.defaultCommissionBps ?? 2500)}</small></div>
            <div className="cc-form-group cc-form-span"><label>Internal note</label><textarea value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
          </div>
          <div className="cc-form-actions">
            <button type="button" className="cc-primary-btn" disabled={busy || !code} onClick={() => act('approve')}><FontAwesomeIcon icon={faUserCheck} /> Approve partner</button>
            {row.status === 'pending' && <button type="button" className="cc-delete-btn" disabled={busy} onClick={() => act('reject')}><FontAwesomeIcon icon={faBan} /> Reject</button>}
          </div>
        </>
      ) : (
        <p className="sab-muted">This application is {statusLabel(row.status).toLowerCase()}. Manage the partner from the Partners tab.{row.internalNotes ? ` Note: ${row.internalNotes}` : ''}</p>
      )}
    </div>
  );
};

/* ---------------------------------------------------------------- partners */

const PartnersTab: React.FC<TabProps> = ({ onAlert, courses, settings, refreshShared }) => {
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('revenue');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<SuperPartner[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [openId, setOpenId] = useState('');

  const load = useCallback(async (nextPage = page) => {
    setLoading(true);
    try {
      const data = await superAdminApi.partners({ status, search, sort, page: nextPage });
      setRows(data.items || []);
      setTotal(data.total || 0);
      setPage(nextPage);
    } catch (err) {
      onAlert('error', errText(err, 'Could not load partners.'));
    } finally {
      setLoading(false);
    }
  }, [status, search, sort, page, onAlert]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(1); }, [status, sort]);

  return (
    <div className="course-coupon-dept-container">
      <div className="cc-fixed-filter-bar">
        <div className="cc-filter-bar-left">
          <div className="cc-search-wrap">
            <FontAwesomeIcon icon={faSearch} className="cc-search-icon" />
            <input className="cc-search-input" placeholder="Search partner name, code or email…" value={search}
              onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') load(1); }} />
          </div>
          <select className="cc-select-filter" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Partner status">
            <option value="">All partners</option>
            <option value="active">Active</option>
            <option value="pending_terms">Awaiting terms</option>
            <option value="suspended">Suspended</option>
          </select>
          <select className="cc-select-filter" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort partners">
            <option value="revenue">Sort: Revenue</option>
            <option value="orders">Sort: Orders</option>
            <option value="clicks">Sort: Clicks</option>
            <option value="commission">Sort: Commission</option>
            <option value="newest">Sort: Newest</option>
            <option value="oldest">Sort: Oldest</option>
          </select>
          <button type="button" className="cc-secondary-btn" onClick={() => load(1)}>Search</button>
        </div>
      </div>

      <div className="cc-content-card">
        <div className="cc-table-wrap">
          <table className="cc-data-table">
            <thead>
              <tr>
                <th>Partner</th><th>Code</th><th>Clicks / unique</th><th>Sign-ups</th><th>Orders</th><th>Revenue</th>
                <th>Commission</th><th>Paid</th><th>Outstanding</th><th>Conv.</th><th>Status</th><th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && <EmptyRow colSpan={12} loading={loading} text="No partners yet. Approve an application or add a partner directly." />}
              {rows.map((row) => (
                <React.Fragment key={row.id}>
                  <tr>
                    <td><div className="sab-cell-stack"><span className="cc-item-name">{row.displayName}</span><small>{partnerTypeLabel(row.partnerType)}{row.brandName ? ` · ${row.brandName}` : ''}</small></div></td>
                    <td><div className="sab-cell-stack"><span className="cc-ticket-badge">{row.affiliateCode}</span><small>{formatRate(row.commissionRateOverrideBps ?? settings?.defaultCommissionBps ?? 2500)}{row.commissionRateOverrideBps == null ? ' default' : ' partner rate'}</small></div></td>
                    <td className="sab-num">{row.counters?.clicks || 0} / {row.counters?.uniqueVisitors || 0}</td>
                    <td className="sab-num">{row.counters?.registrations || 0}</td>
                    <td className="sab-num">{row.orders}</td>
                    <td><Money paise={row.revenuePaise} /></td>
                    <td><Money paise={row.commissionPaise} /></td>
                    <td><Money paise={row.paidPaise} /></td>
                    <td><Money paise={row.outstandingPaise} /></td>
                    <td className="sab-num">{row.conversionRate}%</td>
                    <td><StatusPill status={row.status} /></td>
                    <td style={{ textAlign: 'right' }}>
                      <button type="button" className="cc-secondary-btn" onClick={() => setOpenId(openId === row.id ? '' : row.id)}>{openId === row.id ? 'Close' : 'Manage'}</button>
                    </td>
                  </tr>
                  {openId === row.id && (
                    <tr className="sab-detail-row"><td colSpan={12}>
                      <PartnerManage partner={row} courses={courses} settings={settings} onAlert={onAlert}
                        onChanged={() => { load(page); refreshShared(); }} />
                    </td></tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
        <Pager page={page} total={total} limit={20} onPage={(next) => load(next)} />
      </div>
    </div>
  );
};

const PartnerManage: React.FC<{
  partner: SuperPartner;
  courses: SuperCourseConfig[];
  settings: ProgramSettings | null;
  onAlert: AlertFn;
  onChanged: () => void;
}> = ({ partner, courses, settings, onAlert, onChanged }) => {
  const [code, setCode] = useState(partner.affiliateCode);
  const [rate, setRate] = useState(partner.commissionRateOverrideBps == null ? '' : String(partner.commissionRateOverrideBps / 100));
  const [notes, setNotes] = useState(partner.internalNotes || '');
  const [pairCourse, setPairCourse] = useState('');
  const [pairRate, setPairRate] = useState('');
  const [adjType, setAdjType] = useState('BONUS');
  const [adjAmount, setAdjAmount] = useState('');
  const [adjReason, setAdjReason] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (work: () => Promise<unknown>, success: string) => {
    setBusy(true);
    try {
      await work();
      onAlert('success', success);
      onChanged();
    } catch (err) {
      onAlert('error', errText(err, 'That change was not saved.'));
    } finally {
      setBusy(false);
    }
  };

  const saveProfile = () => run(() => superAdminApi.updatePartner(partner.id, {
    affiliateCode: code,
    internalNotes: notes,
    ...(rate.trim() ? { commissionPercent: rate.trim() } : { clearCommissionOverride: true })
  }), 'Partner settings saved. Existing sales keep their saved rate.');

  const addAdjustment = () => {
    const paise = rupeesToPaise(adjAmount.replace(/^-/, ''));
    if (!paise) { onAlert('error', 'Enter the adjustment amount in rupees, for example 50 or 12.50.'); return; }
    const signed = adjType === 'REVERSAL' || adjAmount.trim().startsWith('-') ? -paise : paise;
    if (!window.confirm(`Add a ${adjType.toLowerCase().replace('_', ' ')} of ${formatInr(signed)} to ${partner.displayName}'s ledger?`)) return;
    run(() => superAdminApi.adjustment({ affiliateId: partner.id, type: adjType, amountPaise: signed, reason: adjReason }),
      'Ledger adjustment recorded. Earlier rows were not edited.').then(() => { setAdjAmount(''); setAdjReason(''); });
  };

  const suspended = partner.status === 'suspended';

  return (
    <div className="cc-form-container">
      <dl className="sab-definition-list">
        <div><dt>Email</dt><dd>{partner.email}</dd></div>
        <div><dt>Mobile</dt><dd>{partner.mobile || '—'}</dd></div>
        <div><dt>Joined through</dt><dd>{sourceLabel(partner.source)} · {formatDate(partner.createdAt)}</dd></div>
        <div><dt>Account link</dt><dd>
          {partner.userLinked ? 'Linked to a TypingHub account' : (
            <>
              Not linked yet{' '}
              <button type="button" className="cc-secondary-btn" disabled={busy} onClick={() => {
                if (!window.confirm(`Link this profile to the TypingHub account that uses ${partner.email}? Do this only after you confirmed it is really ${partner.displayName}.`)) return;
                run(() => superAdminApi.linkAccount(partner.id), 'Partner profile linked to the account.');
              }}><FontAwesomeIcon icon={faLink} /> Link account</button>
            </>
          )}
        </dd></div>
        <div><dt>Terms accepted</dt><dd>{partner.termsAcceptedAt ? formatDate(partner.termsAcceptedAt) : 'Not yet'}</dd></div>
        <div><dt>Payout method</dt><dd>{partner.payout?.configured ? `${partner.payout.method === 'upi' ? 'UPI' : 'Bank'} ${partner.payout.upiMasked || partner.payout.accountMasked}` : 'Not added'}</dd></div>
        <div><dt>Balance</dt><dd>Pending {formatInr(partner.pendingPaise)} · Available {formatInr(partner.availablePaise)}</dd></div>
        <div><dt>Channels</dt><dd><ChannelLinks row={partner} /></dd></div>
      </dl>

      <div className="cc-form-header"><div className="cc-form-title"><FontAwesomeIcon icon={faPercent} /><span>Code, rate and private notes</span></div></div>
      <div className="cc-form-grid">
        <div className="cc-form-group"><label>Affiliate code</label><input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} /></div>
        <div className="cc-form-group"><label>Partner commission %</label><input value={rate} inputMode="decimal" onChange={(e) => setRate(e.target.value)} /><small className="sab-hint">Blank = {formatRate(settings?.defaultCommissionBps ?? 2500)} default</small></div>
        <div className="cc-form-group cc-form-span"><label>Internal notes (never shown to the partner)</label><textarea value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
      </div>
      <div className="cc-form-actions" style={{ marginBottom: 16 }}>
        <button type="button" className="cc-primary-btn" disabled={busy} onClick={saveProfile}><FontAwesomeIcon icon={faSave} /> Save partner</button>
      </div>

      <div className="cc-form-header"><div className="cc-form-title"><FontAwesomeIcon icon={faGraduationCap} /><span>Special rate for one course</span></div></div>
      <p className="cc-grant-hint">Highest priority: this partner on this course. Then coupon rate, course rate, partner rate, and the global default.</p>
      <div className="cc-form-grid">
        <div className="cc-form-group"><label>Course</label>
          <select value={pairCourse} onChange={(e) => setPairCourse(e.target.value)}>
            <option value="">Choose a course</option>
            {courses.map((course) => <option key={course.courseId} value={course.courseId}>{course.title}</option>)}
          </select>
        </div>
        <div className="cc-form-group"><label>Commission %</label><input value={pairRate} inputMode="decimal" onChange={(e) => setPairRate(e.target.value)} placeholder="e.g. 12" /></div>
      </div>
      <div className="cc-form-actions" style={{ marginBottom: 16 }}>
        <button type="button" className="cc-primary-btn" disabled={busy || !pairCourse || !pairRate}
          onClick={() => run(() => superAdminApi.pairRate(partner.id, { courseId: pairCourse, commissionPercent: pairRate }), 'Course rate saved for this partner.')}>
          <FontAwesomeIcon icon={faSave} /> Set course rate
        </button>
        <button type="button" className="cc-secondary-btn" disabled={busy || !pairCourse}
          onClick={() => run(() => superAdminApi.pairRate(partner.id, { courseId: pairCourse, clear: true }), 'Course rate removed for this partner.')}>
          Remove course rate
        </button>
      </div>

      <div className="cc-form-header"><div className="cc-form-title"><FontAwesomeIcon icon={faWallet} /><span>Ledger adjustment</span></div></div>
      <p className="cc-grant-hint">Adds a new ledger row; history is never edited. Bonus adds money, reversal removes it; for adjustment or correction, put a minus sign to remove money.</p>
      <div className="cc-form-grid">
        <div className="cc-form-group"><label>Type</label>
          <select value={adjType} onChange={(e) => setAdjType(e.target.value)}>
            <option value="BONUS">Bonus</option>
            <option value="MANUAL_ADJUSTMENT">Adjustment</option>
            <option value="CORRECTION">Accounting correction</option>
            <option value="REVERSAL">Penalty / reversal</option>
          </select>
        </div>
        <div className="cc-form-group"><label>Amount (₹)</label><input value={adjAmount} inputMode="decimal" onChange={(e) => setAdjAmount(e.target.value)} placeholder="50 or -12.50" /></div>
        <div className="cc-form-group cc-form-span"><label>Reason (required, at least 8 characters)</label><input value={adjReason} onChange={(e) => setAdjReason(e.target.value)} /></div>
      </div>
      <div className="cc-form-actions" style={{ marginBottom: 16 }}>
        <button type="button" className="cc-primary-btn" disabled={busy || !adjAmount || adjReason.trim().length < 8} onClick={addAdjustment}><FontAwesomeIcon icon={faPlus} /> Add adjustment</button>
      </div>

      <div className="cc-form-header"><div className="cc-form-title"><FontAwesomeIcon icon={suspended ? faUserCheck : faBan} /><span>{suspended ? 'Reactivate partner' : 'Suspend partner'}</span></div></div>
      <p className="cc-grant-hint">{suspended
        ? 'Reactivating turns the primary coupon back on. If the partner never accepted the terms they stay in “Awaiting terms”.'
        : 'Suspension keeps every sale and payout. New referrals and coupon uses stop earning commission, and the coupon stops working.'}</p>
      <div className="cc-form-grid">
        <div className="cc-form-group cc-form-span"><label>Reason (saved as an internal note)</label><input value={statusNote} onChange={(e) => setStatusNote(e.target.value)} /></div>
      </div>
      <div className="cc-form-actions">
        {suspended ? (
          <button type="button" className="cc-primary-btn" disabled={busy} onClick={() => run(() => superAdminApi.reactivate(partner.id, statusNote), `${partner.displayName} reactivated.`)}>
            <FontAwesomeIcon icon={faUserCheck} /> Reactivate
          </button>
        ) : (
          <button type="button" className="cc-delete-btn" disabled={busy} onClick={() => {
            if (!window.confirm(`Suspend ${partner.displayName}? Their code stops earning immediately.`)) return;
            run(() => superAdminApi.suspend(partner.id, statusNote), `${partner.displayName} suspended.`);
          }}>
            <FontAwesomeIcon icon={faBan} /> Suspend partner
          </button>
        )}
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- sales */

const SalesTab: React.FC<TabProps> = ({ onAlert, courses }) => {
  const [range, setRange] = useState<RangeState>({ preset: 'lifetime', from: '', to: '' });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [source, setSource] = useState('');
  const [courseId, setCourseId] = useState('');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<SuperSale[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [openId, setOpenId] = useState('');

  const load = useCallback(async (nextPage = page) => {
    const args = rangeArgs(range);
    if (!args) return;
    setLoading(true);
    try {
      const data = await superAdminApi.sales({ range: args[0], from: args[1], to: args[2], search, status, source, courseId, page: nextPage });
      setRows(data.items || []);
      setTotal(data.total || 0);
      setPage(nextPage);
    } catch (err) {
      onAlert('error', errText(err, 'Could not load affiliate sales.'));
    } finally {
      setLoading(false);
    }
  }, [range, search, status, source, courseId, page, onAlert]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(1); }, [range, status, source, courseId]);

  return (
    <div className="course-coupon-dept-container">
      <div className="cc-fixed-filter-bar">
        <div className="cc-filter-bar-left">
          <div className="cc-search-wrap">
            <FontAwesomeIcon icon={faSearch} className="cc-search-icon" />
            <input className="cc-search-input" placeholder="Order, payment ID, partner, coupon or course…" value={search}
              onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') load(1); }} />
          </div>
          <select className="cc-select-filter" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Commission status">
            <option value="">All statuses</option>
            {['pending', 'available', 'paid', 'refunded', 'reversed', 'rejected', 'cancelled'].map((item) => <option key={item} value={item}>{statusLabel(item)}</option>)}
          </select>
          <select className="cc-select-filter" value={source} onChange={(e) => setSource(e.target.value)} aria-label="Attribution">
            <option value="">Link and coupon</option>
            <option value="REFERRAL_LINK">Referral link</option>
            <option value="AFFILIATE_COUPON">Coupon</option>
          </select>
          <select className="cc-select-filter" value={courseId} onChange={(e) => setCourseId(e.target.value)} aria-label="Course">
            <option value="">All courses</option>
            {courses.map((course) => <option key={course.courseId} value={course.courseId}>{course.title}</option>)}
          </select>
        </div>
        <div className="cc-filter-bar-right"><RangeBar range={range} onChange={setRange} /></div>
      </div>

      <div className="cc-content-card">
        <div className="cc-table-wrap">
          <table className="cc-data-table">
            <thead>
              <tr>
                <th>Date</th><th>Order</th><th>Student</th><th>Course</th><th>Price / discount</th><th>Paid</th>
                <th>Partner</th><th>Commission</th><th>Status</th><th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && <EmptyRow colSpan={10} loading={loading} text="No affiliate course sales in this range." />}
              {rows.map((row) => (
                <React.Fragment key={row.id}>
                  <tr>
                    <td>{formatDate(row.purchasedAt)}</td>
                    <td><div className="sab-cell-stack"><span className="cc-item-name">{row.orderRef}</span><small>{row.razorpayPaymentId || 'No payment ID'}</small></div></td>
                    <td><div className="sab-cell-stack"><span>{row.student?.name || '—'}</span><small>{row.student?.email || ''}</small></div></td>
                    <td>{row.courseTitle}</td>
                    <td><div className="sab-cell-stack"><Money paise={row.originalAmountPaise} /><small>{row.discountAmountPaise ? `− ${formatInr(row.discountAmountPaise)} coupon` : 'No discount'}</small></div></td>
                    <td><div className="sab-cell-stack"><Money paise={row.eligibleAmountPaise} />{row.refundedAmountPaise > 0 && <small>Refunded {formatInr(row.refundedAmountPaise)}</small>}</div></td>
                    <td><div className="sab-cell-stack"><span>{row.affiliate?.displayName || '—'}</span><small>{sourceLabel(row.attributionSource)}{row.couponCode ? ` · ${row.couponCode}` : row.affiliate?.affiliateCode ? ` · ${row.affiliate.affiliateCode}` : ''}</small></div></td>
                    <td><div className="sab-cell-stack"><Money paise={row.netCommissionPaise} /><small>{formatRate(row.commissionRateBps)}{row.netCommissionPaise !== row.commissionAmountPaise ? ` · was ${formatInr(row.commissionAmountPaise)}` : ''}</small></div></td>
                    <td><StatusPill status={row.status} /></td>
                    <td style={{ textAlign: 'right' }}>
                      {row.eligibleAmountPaise > row.refundedAmountPaise && row.status !== 'rejected' && row.status !== 'cancelled' ? (
                        <button type="button" className="cc-secondary-btn" onClick={() => setOpenId(openId === row.id ? '' : row.id)}>{openId === row.id ? 'Close' : 'Record refund'}</button>
                      ) : <span className="sab-muted">—</span>}
                    </td>
                  </tr>
                  {openId === row.id && (
                    <tr className="sab-detail-row"><td colSpan={10}>
                      <RefundForm sale={row} onAlert={onAlert} onDone={() => { setOpenId(''); load(page); }} />
                    </td></tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
        <Pager page={page} total={total} limit={20} onPage={(next) => load(next)} />
      </div>
    </div>
  );
};

const RefundForm: React.FC<{ sale: SuperSale; onAlert: AlertFn; onDone: () => void }> = ({ sale, onAlert, onDone }) => {
  const remaining = sale.eligibleAmountPaise - sale.refundedAmountPaise;
  const [reference, setReference] = useState('');
  const [amount, setAmount] = useState((remaining / 100).toFixed(2));
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const paise = rupeesToPaise(amount);
    if (!paise || paise > remaining) { onAlert('error', `Enter an amount up to ${formatInr(remaining)}.`); return; }
    if (!window.confirm(`Record a ${formatInr(paise)} refund on ${sale.orderRef}? The partner's commission is reduced in proportion.`)) return;
    setBusy(true);
    try {
      await superAdminApi.refund(sale.id, { reference: reference.trim(), amountPaise: paise });
      onAlert('success', `Refund recorded on ${sale.orderRef}. Commission adjusted with a new ledger row.`);
      onDone();
    } catch (err) {
      onAlert('error', errText(err, 'Could not record the refund.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="cc-form-container">
      <div className="cc-form-header"><div className="cc-form-title"><FontAwesomeIcon icon={faUndo} /><span>Record a refund made in Razorpay</span></div></div>
      <p className="cc-grant-hint">
        Refunds processed in Razorpay are applied automatically by the webhook. Use this only if that did not happen, and enter the Razorpay refund ID (rfnd_…):
        the same ID is never applied twice. This does not send money back to the student.
      </p>
      <form onSubmit={submit}>
        <div className="cc-form-grid">
          <div className="cc-form-group"><label>Razorpay refund ID *</label><input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="rfnd_…" required /></div>
          <div className="cc-form-group"><label>Refunded amount (₹)</label><input value={amount} inputMode="decimal" onChange={(e) => setAmount(e.target.value)} required /><small className="sab-hint">Up to {formatInr(remaining)}</small></div>
        </div>
        <div className="cc-form-actions">
          <button type="submit" className="cc-primary-btn" disabled={busy}><FontAwesomeIcon icon={faUndo} /> {busy ? 'Saving…' : 'Record refund'}</button>
        </div>
      </form>
    </div>
  );
};

/* ---------------------------------------------------------------- courses */

const CoursesTab: React.FC<TabProps> = ({ onAlert, courses, settings, refreshShared }) => (
  <div className="course-coupon-dept-container">
    <div className="cc-content-card" style={{ marginBottom: 14 }}>
      <h3 className="sab-section-title"><FontAwesomeIcon icon={faGraduationCap} /> Which courses partners can promote</h3>
      <p className="sab-muted" style={{ margin: 0 }}>
        Only courses switched on here earn commission. A blank rate uses the partner rate or the global default ({formatRate(settings?.defaultCommissionBps ?? 2500)}).
        Rates must stay between {formatRate(settings?.minCommissionBps ?? 500)} and {formatRate(settings?.maxCommissionBps ?? 5000)}. Changing a rate never changes past sales.
        New courses are created in Courses &amp; Coupons.
      </p>
    </div>
    <div className="cc-content-card">
      <div className="cc-table-wrap">
        <table className="cc-data-table">
          <thead>
            <tr><th>Course</th><th>Price</th><th>Catalog</th><th>Partner promotion</th><th>Course rate %</th><th>Coupon</th><th>Referral link</th><th style={{ textAlign: 'right' }}>Save</th></tr>
          </thead>
          <tbody>
            {courses.length === 0 && <EmptyRow colSpan={8} loading={false} text="No courses in the catalog yet." />}
            {courses.map((course) => <CourseRow key={`${course.courseId}-${course.affiliateEnabled}-${course.commissionRateBps}`} course={course} onAlert={onAlert} onSaved={refreshShared} />)}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

const CourseRow: React.FC<{ course: SuperCourseConfig; onAlert: AlertFn; onSaved: () => Promise<void> }> = ({ course, onAlert, onSaved }) => {
  const [enabled, setEnabled] = useState(course.affiliateEnabled);
  const [rate, setRate] = useState(course.commissionRateBps == null ? '' : String(course.commissionRateBps / 100));
  const [coupon, setCoupon] = useState(course.couponAllowed);
  const [referral, setReferral] = useState(course.referralAllowed);
  const [busy, setBusy] = useState(false);
  const dirty = enabled !== course.affiliateEnabled
    || rate !== (course.commissionRateBps == null ? '' : String(course.commissionRateBps / 100))
    || coupon !== course.couponAllowed || referral !== course.referralAllowed;

  const save = async () => {
    setBusy(true);
    try {
      await superAdminApi.saveCourse({
        courseId: course.courseId,
        affiliateEnabled: enabled,
        ...(rate.trim() ? { commissionPercent: rate.trim() } : { clearCommission: true }),
        couponAllowed: coupon,
        referralAllowed: referral
      });
      onAlert('success', `${course.title}: partner settings saved.`);
      await onSaved();
    } catch (err) {
      onAlert('error', errText(err, 'Could not save the course setting.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <tr>
      <td><div className="cc-item-text"><span className="cc-item-name">{course.title}</span><span className="cc-item-id">{course.courseId}</span></div></td>
      <td><Money paise={course.pricePaise} /></td>
      <td><span className={`cc-status-pill ${course.isActive ? 'active' : 'inactive'}`}>{course.isActive ? 'Live' : 'Hidden'}</span></td>
      <td>
        <button type="button" className={`modern-toggle-btn ${enabled ? 'is-on' : 'is-off'}`} onClick={() => setEnabled(!enabled)} aria-pressed={enabled}>
          {enabled ? 'ON' : 'OFF'}
        </button>
      </td>
      <td><div className="cc-form-group"><input value={rate} inputMode="decimal" onChange={(e) => setRate(e.target.value)} placeholder="Default" style={{ width: 90 }} aria-label={`${course.title} commission percent`} /></div></td>
      <td><label className="sab-checkbox"><input type="checkbox" checked={coupon} onChange={(e) => setCoupon(e.target.checked)} /> Allowed</label></td>
      <td><label className="sab-checkbox"><input type="checkbox" checked={referral} onChange={(e) => setReferral(e.target.checked)} /> Allowed</label></td>
      <td style={{ textAlign: 'right' }}>
        <button type="button" className="cc-primary-btn" disabled={busy || !dirty} onClick={save}><FontAwesomeIcon icon={faSave} /> {busy ? 'Saving…' : 'Save'}</button>
      </td>
    </tr>
  );
};

/* ---------------------------------------------------------------- coupons */

const CouponsTab: React.FC<TabProps> = ({ onAlert, courses }) => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<SuperCoupon[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [openId, setOpenId] = useState('');

  const load = useCallback(async (nextPage = page) => {
    setLoading(true);
    try {
      const data = await superAdminApi.coupons(search, nextPage);
      setRows(data.items || []);
      setTotal(data.total || 0);
      setPage(nextPage);
    } catch (err) {
      onAlert('error', errText(err, 'Could not load coupons.'));
    } finally {
      setLoading(false);
    }
  }, [search, page, onAlert]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(1); }, []);

  const discountText = (row: SuperCoupon) => (row.discountType === 'percentage'
    ? `${formatRate(row.discountBps)} off`
    : row.discountType === 'flat' ? `${formatInr(row.discountPaise)} off` : 'No student discount');

  return (
    <div className="course-coupon-dept-container">
      <div className="cc-fixed-filter-bar">
        <div className="cc-filter-bar-left">
          <div className="cc-search-wrap">
            <FontAwesomeIcon icon={faSearch} className="cc-search-icon" />
            <input className="cc-search-input" placeholder="Search coupon code…" value={search}
              onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') load(1); }} />
          </div>
          <button type="button" className="cc-secondary-btn" onClick={() => load(1)}>Search</button>
        </div>
        <div className="cc-filter-bar-right"><span className="sab-muted">Each partner gets one primary code on approval. Student discount and partner commission are set separately.</span></div>
      </div>
      <div className="cc-content-card">
        <div className="cc-table-wrap">
          <table className="cc-data-table">
            <thead>
              <tr><th>Code</th><th>Partner</th><th>Student discount</th><th>Courses</th><th>Valid</th><th>Uses</th><th>Commission</th><th>Status</th><th style={{ textAlign: 'right' }}>Actions</th></tr>
            </thead>
            <tbody>
              {rows.length === 0 && <EmptyRow colSpan={9} loading={loading} text="No partner coupons yet." />}
              {rows.map((row) => (
                <React.Fragment key={row.id}>
                  <tr>
                    <td><span className="cc-ticket-badge"><FontAwesomeIcon icon={faTicketAlt} /> {row.code}</span></td>
                    <td><div className="sab-cell-stack"><span>{row.affiliateName || '—'}</span>{row.affiliateStatus && <small>{statusLabel(row.affiliateStatus)}</small>}</div></td>
                    <td>{discountText(row)}</td>
                    <td>{!row.appliesTo.length || row.appliesTo.includes('all') ? 'All partner courses' : `${row.appliesTo.length} course${row.appliesTo.length === 1 ? '' : 's'}`}</td>
                    <td>{row.validFrom || row.validTo ? `${formatDate(row.validFrom)} – ${formatDate(row.validTo)}` : 'No end date'}</td>
                    <td className="sab-num">{row.usedCount} / {row.maxUses || '∞'}{row.perUserLimit ? ` · ${row.perUserLimit} per student` : ''}</td>
                    <td>{row.commissionRateBps == null ? 'Rate chain' : formatRate(row.commissionRateBps)}</td>
                    <td><span className={`cc-status-pill ${row.isActive ? 'active' : 'inactive'}`}>{row.isActive ? 'Active' : 'Off'}</span></td>
                    <td style={{ textAlign: 'right' }}><button type="button" className="cc-secondary-btn" onClick={() => setOpenId(openId === row.id ? '' : row.id)}>{openId === row.id ? 'Close' : 'Edit'}</button></td>
                  </tr>
                  {openId === row.id && (
                    <tr className="sab-detail-row"><td colSpan={9}>
                      <CouponForm coupon={row} courses={courses} onAlert={onAlert} onDone={() => { setOpenId(''); load(page); }} />
                    </td></tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
        <Pager page={page} total={total} limit={20} onPage={(next) => load(next)} />
      </div>
    </div>
  );
};

const dateInput = (value: string | null) => (value ? new Date(value).toISOString().slice(0, 10) : '');

const CouponForm: React.FC<{ coupon: SuperCoupon; courses: SuperCourseConfig[]; onAlert: AlertFn; onDone: () => void }> = ({ coupon, courses, onAlert, onDone }) => {
  const allCourses = !coupon.appliesTo.length || coupon.appliesTo.includes('all');
  const [form, setForm] = useState({
    code: coupon.code,
    isActive: coupon.isActive,
    discountType: coupon.discountType,
    discountPercent: coupon.discountType === 'percentage' ? String(coupon.discountBps / 100) : '',
    discountRupees: coupon.discountType === 'flat' ? (coupon.discountPaise / 100).toFixed(2) : '',
    validFrom: dateInput(coupon.validFrom),
    validTo: dateInput(coupon.validTo),
    maxUses: String(coupon.maxUses || ''),
    perUserLimit: String(coupon.perUserLimit || ''),
    commissionPercent: coupon.commissionRateBps == null ? '' : String(coupon.commissionRateBps / 100)
  });
  const [appliesAll, setAppliesAll] = useState(allCourses);
  const [picked, setPicked] = useState<string[]>(allCourses ? [] : coupon.appliesTo);
  const [busy, setBusy] = useState(false);
  const partnerCourses = courses.filter((course) => course.affiliateEnabled || picked.includes(course.courseId));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      await superAdminApi.saveCoupon({
        affiliateId: coupon.affiliateId,
        code: form.code,
        isActive: form.isActive,
        discountType: form.discountType,
        discountPercent: form.discountPercent || 0,
        discountRupees: form.discountRupees || 0,
        appliesTo: appliesAll ? ['all'] : picked,
        validFrom: form.validFrom ? `${form.validFrom}T00:00:00+05:30` : null,
        validTo: form.validTo ? `${form.validTo}T23:59:59+05:30` : null,
        maxUses: Number(form.maxUses || 0),
        perUserLimit: Number(form.perUserLimit || 0),
        commissionPercent: form.commissionPercent
      });
      onAlert('success', `Coupon ${form.code.toUpperCase()} saved.`);
      onDone();
    } catch (err) {
      onAlert('error', errText(err, 'Could not save the coupon.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="cc-form-container">
      <form onSubmit={submit}>
        <div className="cc-form-grid">
          <div className="cc-form-group"><label>Code</label><input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} required /><small className="sab-hint">Changing it also changes the partner code</small></div>
          <div className="cc-form-group"><label>Student discount</label>
            <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value as SuperCoupon['discountType'] })}>
              <option value="none">No discount (commission only)</option>
              <option value="percentage">Percent off</option>
              <option value="flat">Flat ₹ off</option>
            </select>
          </div>
          {form.discountType === 'percentage' && <div className="cc-form-group"><label>Discount %</label><input value={form.discountPercent} inputMode="decimal" onChange={(e) => setForm({ ...form, discountPercent: e.target.value })} required /></div>}
          {form.discountType === 'flat' && <div className="cc-form-group"><label>Discount (₹)</label><input value={form.discountRupees} inputMode="decimal" onChange={(e) => setForm({ ...form, discountRupees: e.target.value })} required /></div>}
          <div className="cc-form-group"><label>Coupon commission %</label><input value={form.commissionPercent} inputMode="decimal" onChange={(e) => setForm({ ...form, commissionPercent: e.target.value })} placeholder="Blank = normal rate" /><small className="sab-hint">Only when this coupon is used</small></div>
          <div className="cc-form-group"><label>Starts</label><input type="date" value={form.validFrom} onChange={(e) => setForm({ ...form, validFrom: e.target.value })} /></div>
          <div className="cc-form-group"><label>Expires</label><input type="date" value={form.validTo} onChange={(e) => setForm({ ...form, validTo: e.target.value })} /></div>
          <div className="cc-form-group"><label>Maximum uses</label><input value={form.maxUses} inputMode="numeric" onChange={(e) => setForm({ ...form, maxUses: e.target.value.replace(/\D/g, '') })} /><small className="sab-hint">Blank = no limit</small></div>
          <div className="cc-form-group"><label>Uses per student</label><input value={form.perUserLimit} inputMode="numeric" onChange={(e) => setForm({ ...form, perUserLimit: e.target.value.replace(/\D/g, '') })} /><small className="sab-hint">Blank = no limit</small></div>
          <div className="cc-form-group cc-form-span">
            <label>Courses</label>
            <label className="sab-checkbox"><input type="checkbox" checked={appliesAll} onChange={(e) => setAppliesAll(e.target.checked)} /> Every partner-enabled course</label>
            {!appliesAll && (
              <div className="sab-links" style={{ marginTop: 6 }}>
                {partnerCourses.map((course) => (
                  <label key={course.courseId} className="sab-checkbox" style={{ marginRight: 12 }}>
                    <input type="checkbox" checked={picked.includes(course.courseId)}
                      onChange={(e) => setPicked((current) => (e.target.checked ? [...current, course.courseId] : current.filter((id) => id !== course.courseId)))} />
                    {course.title}
                  </label>
                ))}
              </div>
            )}
          </div>
          <div className="cc-form-group sab-check-field"><label className="sab-checkbox"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Coupon active</label></div>
        </div>
        <div className="cc-form-actions">
          <button type="submit" className="cc-primary-btn" disabled={busy}><FontAwesomeIcon icon={faSave} /> {busy ? 'Saving…' : 'Save coupon'}</button>
        </div>
      </form>
    </div>
  );
};

/* ---------------------------------------------------------------- course demand */

const DEMAND_STATUSES = ['new', 'reviewing', 'planned', 'launching_soon', 'launched', 'not_planned', 'archived'];

const DemandTab: React.FC<TabProps> = ({ onAlert, courses, refreshShared }) => {
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('most_requested');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<SuperDemand[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [openId, setOpenId] = useState('');

  const load = useCallback(async (nextPage = page) => {
    setLoading(true);
    try {
      const data = await superAdminApi.demands({ status, search, sort, page: nextPage });
      setRows(data.items || []);
      setTotal(data.total || 0);
      setPage(nextPage);
    } catch (err) {
      onAlert('error', errText(err, 'Could not load course demand.'));
    } finally {
      setLoading(false);
    }
  }, [status, search, sort, page, onAlert]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(1); }, [status, sort]);

  return (
    <div className="course-coupon-dept-container">
      <div className="cc-fixed-filter-bar">
        <div className="cc-filter-bar-left">
          <div className="cc-search-wrap">
            <FontAwesomeIcon icon={faSearch} className="cc-search-icon" />
            <input className="cc-search-input" placeholder="Search requested course…" value={search}
              onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') load(1); }} />
          </div>
          <select className="cc-select-filter" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Demand status">
            <option value="">All statuses</option>
            {DEMAND_STATUSES.map((item) => <option key={item} value={item}>{statusLabel(item)}</option>)}
          </select>
          <select className="cc-select-filter" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort demand">
            <option value="most_requested">Most requested</option>
            <option value="fastest">Fastest growing (30 days)</option>
            <option value="newest">Newest</option>
            <option value="student">Student demand</option>
            <option value="affiliate">Teacher demand</option>
            <option value="last_updated">Last updated</option>
          </select>
          <button type="button" className="cc-secondary-btn" onClick={() => load(1)}>Search</button>
        </div>
        <div className="cc-filter-bar-right"><span className="sab-muted">Requests never create a course. You decide what TypingHub builds.</span></div>
      </div>
      <div className="cc-content-card">
        <div className="cc-table-wrap">
          <table className="cc-data-table">
            <thead>
              <tr><th>Requested course</th><th>Students</th><th>Teachers</th><th>Total</th><th>People</th><th>Last 30 days</th><th>Last request</th><th>Status</th><th style={{ textAlign: 'right' }}>Actions</th></tr>
            </thead>
            <tbody>
              {rows.length === 0 && <EmptyRow colSpan={9} loading={loading} text="No course requests yet." />}
              {rows.map((row) => (
                <React.Fragment key={row.id}>
                  <tr>
                    <td><div className="sab-cell-stack"><span className="cc-item-name">{row.canonicalTitle}</span><small>{row.targetExam || 'No exam given'}</small></div></td>
                    <td className="sab-num">{row.studentRequestCount}</td>
                    <td className="sab-num">{row.affiliateRequestCount}</td>
                    <td className="sab-num"><strong>{row.total}</strong></td>
                    <td className="sab-num">{row.uniqueUsers}</td>
                    <td className="sab-num">{row.last30Days > 0 ? `+${row.last30Days}` : '0'}</td>
                    <td>{formatDate(row.lastRequestedAt)}</td>
                    <td><StatusPill status={row.status} /></td>
                    <td style={{ textAlign: 'right' }}><button type="button" className="cc-secondary-btn" onClick={() => setOpenId(openId === row.id ? '' : row.id)}>{openId === row.id ? 'Close' : 'Open'}</button></td>
                  </tr>
                  {openId === row.id && (
                    <tr className="sab-detail-row"><td colSpan={9}>
                      <DemandDetail id={row.id} others={rows.filter((item) => item.id !== row.id)} courses={courses} onAlert={onAlert}
                        onChanged={(closed) => { if (closed) setOpenId(''); load(page); refreshShared(); }} />
                    </td></tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
        <Pager page={page} total={total} limit={20} onPage={(next) => load(next)} />
      </div>
    </div>
  );
};

const DemandDetail: React.FC<{
  id: string;
  others: SuperDemand[];
  courses: SuperCourseConfig[];
  onAlert: AlertFn;
  onChanged: (closed: boolean) => void;
}> = ({ id, others, courses, onAlert, onChanged }) => {
  const navigate = useNavigate();
  const [detail, setDetail] = useState<SuperDemandDetail | null>(null);
  const [form, setForm] = useState({ canonicalTitle: '', targetExam: '', status: 'new', internalNotes: '', linkedCourseId: '' });
  const [mergeInto, setMergeInto] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    superAdminApi.demand(id).then((data) => {
      if (cancelled) return;
      setDetail(data);
      setForm({
        canonicalTitle: data.demand.canonicalTitle,
        targetExam: data.demand.targetExam || '',
        status: data.demand.status,
        internalNotes: data.demand.internalNotes || '',
        linkedCourseId: data.linkedCourse ? data.linkedCourse.courseId : ''
      });
    }).catch((err) => onAlert('error', errText(err, 'Could not open this request.')));
    return () => { cancelled = true; };
  }, [id, onAlert]);

  if (!detail) return <div className="cc-form-container sab-muted">Loading requests…</div>;

  const save = async () => {
    if (form.status === 'launched' && !form.linkedCourseId) {
      onAlert('error', 'Choose the TypingHub course that was launched for this demand.');
      return;
    }
    setBusy(true);
    try {
      await superAdminApi.updateDemand(id, {
        canonicalTitle: form.canonicalTitle,
        targetExam: form.targetExam,
        internalNotes: form.internalNotes,
        ...(form.status !== detail.demand.status ? { status: form.status } : {}),
        ...(form.linkedCourseId && form.linkedCourseId !== (detail.linkedCourse?.courseId || '') ? { linkedCourseId: form.linkedCourseId } : {})
      });
      onAlert('success', form.status === 'launched' ? 'Demand marked launched. Requesting teachers are told the course is available.' : 'Course demand updated.');
      onChanged(false);
    } catch (err) {
      onAlert('error', errText(err, 'Could not update this demand.'));
    } finally {
      setBusy(false);
    }
  };

  const merge = async () => {
    const target = others.find((item) => item.id === mergeInto);
    if (!target || !window.confirm(`Move all ${detail.demand.total} requests into “${target.canonicalTitle}” and remove this duplicate?`)) return;
    setBusy(true);
    try {
      await superAdminApi.mergeDemands(id, target.id);
      onAlert('success', `Merged into “${target.canonicalTitle}”.`);
      onChanged(true);
    } catch (err) {
      onAlert('error', errText(err, 'Could not merge these requests.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="cc-form-container">
      <div className="sab-two-col" style={{ marginBottom: 0 }}>
        <div>
          <div className="cc-form-grid">
            <div className="cc-form-group cc-form-span"><label>Course name shown to you</label><input value={form.canonicalTitle} onChange={(e) => setForm({ ...form, canonicalTitle: e.target.value })} /></div>
            <div className="cc-form-group"><label>Target exam</label><input value={form.targetExam} onChange={(e) => setForm({ ...form, targetExam: e.target.value })} /></div>
            <div className="cc-form-group"><label>Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {DEMAND_STATUSES.map((item) => <option key={item} value={item}>{statusLabel(item)}</option>)}
              </select>
            </div>
            <div className="cc-form-group cc-form-span"><label>Linked TypingHub course (when launched)</label>
              <select value={form.linkedCourseId} onChange={(e) => setForm({ ...form, linkedCourseId: e.target.value })}>
                <option value="">Not linked</option>
                {courses.map((course) => <option key={course.courseId} value={course.courseId}>{course.title}</option>)}
              </select>
            </div>
            <div className="cc-form-group cc-form-span"><label>Internal notes</label><textarea value={form.internalNotes} onChange={(e) => setForm({ ...form, internalNotes: e.target.value })} /></div>
          </div>
          <div className="cc-form-actions">
            <button type="button" className="cc-primary-btn" disabled={busy} onClick={save}><FontAwesomeIcon icon={faSave} /> Save</button>
            <button type="button" className="cc-secondary-btn" onClick={() => navigate('/admin/department/courses-coupons')}><FontAwesomeIcon icon={faPlus} /> Create course in Courses &amp; Coupons</button>
          </div>
          {detail.demand.launchedAt && <p className="sab-muted">Launched {formatDate(detail.demand.launchedAt)}{detail.linkedCourse ? ` as ${detail.linkedCourse.title}` : ''}.</p>}
          {others.length > 0 && (
            <>
              <div className="cc-form-header" style={{ marginTop: 16 }}><div className="cc-form-title"><FontAwesomeIcon icon={faLink} /><span>Duplicate of another request?</span></div></div>
              <div className="cc-form-grid">
                <div className="cc-form-group cc-form-span"><label>Merge into</label>
                  <select value={mergeInto} onChange={(e) => setMergeInto(e.target.value)}>
                    <option value="">Choose the request to keep</option>
                    {others.map((item) => <option key={item.id} value={item.id}>{item.canonicalTitle} ({item.total})</option>)}
                  </select>
                </div>
              </div>
              <div className="cc-form-actions"><button type="button" className="cc-secondary-btn" disabled={busy || !mergeInto} onClick={merge}>Merge</button></div>
            </>
          )}
          {detail.demand.statusHistory && detail.demand.statusHistory.length > 0 && (
            <p className="sab-muted" style={{ marginTop: 12 }}>
              History: {detail.demand.statusHistory.map((entry) => `${statusLabel(entry.status)} (${formatDate(entry.at)})`).join(' → ')}
            </p>
          )}
        </div>
        <div>
          <h4 className="sab-section-title" style={{ fontSize: 13 }}>{detail.requests.length} request{detail.requests.length === 1 ? '' : 's'} (latest first)</h4>
          <ul className="sab-request-list">
            {detail.requests.map((request) => (
              <li key={request.id}>
                <strong>{request.requesterName || 'TypingHub user'}</strong>{' '}
                <span className={`cc-status-pill ${request.requesterType === 'affiliate' ? 'approved' : 'new'}`}>{request.requesterType === 'affiliate' ? 'Teacher' : 'Student'}</span>{' '}
                <span className="sab-muted">{formatDate(request.createdAt)}</span>
                <div>{request.requestedTitle}{request.targetExam ? ` · ${request.targetExam}` : ''}</div>
                {request.reason && <div className="sab-muted">Why: {request.reason}</div>}
                {request.description && <div className="sab-muted">{request.description}</div>}
                {request.audienceDemand && <div className="sab-muted">Audience: {request.audienceDemand}</div>}
                {request.referenceLink && <div className="sab-links"><a href={request.referenceLink} target="_blank" rel="noopener noreferrer nofollow">Reference</a></div>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- payouts */

const PayoutsTab: React.FC<TabProps> = ({ onAlert, refreshShared }) => {
  const [status, setStatus] = useState('open');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<SuperPayout[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [openId, setOpenId] = useState('');

  const load = useCallback(async (nextPage = page) => {
    setLoading(true);
    try {
      const data = await superAdminApi.payouts(status, nextPage);
      setRows(data.items || []);
      setTotal(data.total || 0);
      setPage(nextPage);
    } catch (err) {
      onAlert('error', errText(err, 'Could not load payouts.'));
    } finally {
      setLoading(false);
    }
  }, [status, page, onAlert]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(1); }, [status]);

  const destination = (row: SuperPayout) => {
    const dest = row.destination;
    if (!dest) return row.destinationMasked;
    return row.method === 'upi' ? dest.upiId : `${dest.accountHolderName} · A/C ${dest.bankAccount} · ${dest.ifsc}`;
  };

  return (
    <div className="course-coupon-dept-container">
      <div className="cc-fixed-filter-bar">
        <div className="cc-filter-bar-left">
          <select className="cc-select-filter" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Payout status">
            <option value="open">Open requests</option>
            <option value="paid">Paid (history)</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
            <option value="">All payouts</option>
          </select>
        </div>
        <div className="cc-filter-bar-right"><span className="sab-muted">Pay by UPI or bank transfer outside TypingHub, then record the UTR here.</span></div>
      </div>
      <div className="cc-content-card">
        <div className="cc-table-wrap">
          <table className="cc-data-table">
            <thead>
              <tr><th>Partner</th><th>Requested</th><th>Balance now</th><th>Pay to</th><th>Status</th><th>Payment</th><th style={{ textAlign: 'right' }}>Actions</th></tr>
            </thead>
            <tbody>
              {rows.length === 0 && <EmptyRow colSpan={7} loading={loading} text={status === 'open' ? 'No payout requests are waiting.' : 'No payouts in this list.'} />}
              {rows.map((row) => {
                const open = ['requested', 'under_review', 'approved', 'processing'].includes(row.status);
                return (
                  <React.Fragment key={row.id}>
                    <tr>
                      <td><div className="sab-cell-stack"><span className="cc-item-name">{row.affiliateName || '—'}</span><small>{row.affiliateCode || ''}</small></div></td>
                      <td><div className="sab-cell-stack"><Money paise={row.amountPaise} /><small>{formatDate(row.requestedAt)}</small></div></td>
                      <td>{row.availablePaise === undefined ? '—' : <Money paise={row.availablePaise} />}</td>
                      <td><div className="sab-cell-stack"><span>{row.method === 'upi' ? 'UPI' : 'Bank transfer'}</span><small>{destination(row)}</small></div></td>
                      <td><StatusPill status={row.status} /></td>
                      <td>{row.status === 'paid'
                        ? <div className="sab-cell-stack"><Money paise={row.paidAmountPaise} /><small>UTR {row.utr} · {formatDate(row.paidAt)}</small></div>
                        : row.note ? <span className="sab-muted">{row.note}</span> : '—'}</td>
                      <td style={{ textAlign: 'right' }}>
                        {open ? <button type="button" className="cc-primary-btn" onClick={() => setOpenId(openId === row.id ? '' : row.id)}>{openId === row.id ? 'Close' : 'Process'}</button> : <span className="sab-muted">—</span>}
                      </td>
                    </tr>
                    {openId === row.id && open && (
                      <tr className="sab-detail-row"><td colSpan={7}>
                        <PayoutProcess payout={row} onAlert={onAlert} onDone={() => { setOpenId(''); load(page); refreshShared(); }} />
                      </td></tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pager page={page} total={total} limit={20} onPage={(next) => load(next)} />
      </div>
    </div>
  );
};

const PayoutProcess: React.FC<{ payout: SuperPayout; onAlert: AlertFn; onDone: () => void }> = ({ payout, onAlert, onDone }) => {
  const today = new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
  const [paid, setPaid] = useState((payout.amountPaise / 100).toFixed(2));
  const [paidOn, setPaidOn] = useState(today);
  const [method, setMethod] = useState(payout.method);
  const [utr, setUtr] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const act = async (body: Record<string, unknown>, success: string) => {
    setBusy(true);
    try {
      await superAdminApi.payoutAction(payout.id, body);
      onAlert('success', success);
      onDone();
    } catch (err) {
      onAlert('error', errText(err, 'Could not update the payout.'));
    } finally {
      setBusy(false);
    }
  };

  const markPaid = (event: React.FormEvent) => {
    event.preventDefault();
    const paise = rupeesToPaise(paid);
    if (!paise) { onAlert('error', 'Enter the amount you paid in rupees.'); return; }
    if (!window.confirm(`Mark ${formatInr(paise)} paid to ${payout.affiliateName} with UTR ${utr}? This is added to the ledger and cannot be undone.`)) return;
    act({ action: 'paid', paidAmountPaise: paise, paidAt: `${paidOn}T12:00:00+05:30`, method, utr: utr.trim(), note },
      `Payout to ${payout.affiliateName} marked paid.`);
  };

  const shortBalance = payout.availablePaise !== undefined && payout.availablePaise < payout.amountPaise;

  return (
    <div className="cc-form-container">
      {shortBalance && (
        <p className="cc-grant-hint" style={{ color: '#b91c1c', fontWeight: 700 }}>
          <FontAwesomeIcon icon={faExclamationTriangle} /> The partner's available balance ({formatInr(payout.availablePaise)}) is now lower than this request, usually because of a refund. Pay the lower amount or reject.
        </p>
      )}
      <div className="cc-form-actions" style={{ borderTop: 'none', paddingTop: 0, marginBottom: 12 }}>
        <span className="sab-muted">Move to:</span>
        {payout.status !== 'under_review' && <button type="button" className="cc-secondary-btn" disabled={busy} onClick={() => act({ action: 'review' }, 'Payout under review.')}>Under review</button>}
        {payout.status !== 'approved' && <button type="button" className="cc-secondary-btn" disabled={busy} onClick={() => act({ action: 'approve' }, 'Payout approved.')}>Approved</button>}
        {payout.status !== 'processing' && <button type="button" className="cc-secondary-btn" disabled={busy} onClick={() => act({ action: 'processing' }, 'Payout processing.')}>Processing</button>}
      </div>
      <div className="cc-form-header"><div className="cc-form-title"><FontAwesomeIcon icon={faCheckCircle} /><span>Mark as paid</span></div></div>
      <form onSubmit={markPaid}>
        <div className="cc-form-grid">
          <div className="cc-form-group"><label>Paid amount (₹)</label><input value={paid} inputMode="decimal" onChange={(e) => setPaid(e.target.value)} required /></div>
          <div className="cc-form-group"><label>Payment date</label><input type="date" value={paidOn} max={today} onChange={(e) => setPaidOn(e.target.value)} required /></div>
          <div className="cc-form-group"><label>Method</label>
            <select value={method} onChange={(e) => setMethod(e.target.value)}>
              <option value="upi">UPI</option>
              <option value="bank">Bank transfer</option>
            </select>
          </div>
          <div className="cc-form-group"><label>UTR / transaction reference *</label><input value={utr} onChange={(e) => setUtr(e.target.value)} required /></div>
          <div className="cc-form-group cc-form-span"><label>Internal note</label><input value={note} onChange={(e) => setNote(e.target.value)} /></div>
        </div>
        <div className="cc-form-actions">
          <button type="submit" className="cc-primary-btn" disabled={busy || !utr.trim()}><FontAwesomeIcon icon={faCheckCircle} /> Mark paid</button>
          <button type="button" className="cc-delete-btn" disabled={busy} onClick={() => {
            if (!note.trim()) { onAlert('error', 'Write the rejection reason in the note first.'); return; }
            if (!window.confirm('Reject this payout request? The balance stays with the partner.')) return;
            act({ action: 'reject', note }, 'Payout request rejected.');
          }}><FontAwesomeIcon icon={faBan} /> Reject</button>
        </div>
      </form>
    </div>
  );
};

/* ---------------------------------------------------------------- reports */

const REPORTS: Array<[string, string, string]> = [
  ['sales', 'Affiliate sales', 'Every attributed order with rate, commission and status'],
  ['payouts', 'Payouts', 'Requests, paid amounts and UTRs'],
  ['performance', 'Partner performance', 'Orders, revenue, commission and clicks per partner'],
  ['demand', 'Course demand', 'Requested courses with student and teacher counts']
];

const ReportsTab: React.FC<TabProps> = ({ onAlert }) => {
  const [range, setRange] = useState<RangeState>({ preset: 'this_month', from: '', to: '' });
  const [rows, setRows] = useState<SuperCoursePerformance[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const args = rangeArgs(range);
    if (!args) return;
    let cancelled = false;
    setLoading(true);
    superAdminApi.coursePerformance(...args)
      .then((data) => { if (!cancelled) setRows(data.courses || []); })
      .catch((err) => onAlert('error', errText(err, 'Could not load course performance.')))
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [range, onAlert]);

  const download = async (kind: string) => {
    const args = rangeArgs(range);
    if (!args) { onAlert('error', 'Choose both dates for a custom range.'); return; }
    try {
      await superAdminApi.download(kind, ...args);
    } catch (err) {
      onAlert('error', errText(err, 'Could not download the report.'));
    }
  };

  return (
    <div className="course-coupon-dept-container">
      <div className="cc-fixed-filter-bar">
        <div className="cc-filter-bar-left"><RangeBar range={range} onChange={setRange} /></div>
      </div>
      <div className="cc-metrics-grid">
        {REPORTS.map(([kind, label, sub]) => (
          <div key={kind} className="cc-metric-card sab-report-card">
            <div className="cc-metric-icon blue"><FontAwesomeIcon icon={faFileCsv} /></div>
            <div className="cc-metric-data" style={{ flex: 1 }}>
              <span className="m-label">{label}</span>
              <span className="m-sub">{sub}</span>
              <button type="button" className="cc-secondary-btn sab-report-btn" onClick={() => download(kind)}>
                <FontAwesomeIcon icon={faDownload} /> Download CSV
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="cc-content-card">
        <h3 className="sab-section-title"><FontAwesomeIcon icon={faChartLine} /> Course performance: direct vs partner sales</h3>
        <div className="cc-table-wrap">
          <table className="cc-data-table">
            <thead><tr><th>Course</th><th>Direct orders</th><th>Affiliate orders</th><th>Affiliate revenue</th><th>Commission</th><th>Top partner</th></tr></thead>
            <tbody>
              {rows.length === 0 && <EmptyRow colSpan={6} loading={loading} text="No course sales in this range." />}
              {rows.map((row) => (
                <tr key={row.courseId}>
                  <td>{row.title}</td>
                  <td className="sab-num">{row.directOrders}</td>
                  <td className="sab-num">{row.affiliateOrders}</td>
                  <td><Money paise={row.affiliateRevenuePaise} /></td>
                  <td><Money paise={row.commissionPaise} /></td>
                  <td>{row.topAffiliate || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- settings */

const SettingsTab: React.FC<TabProps> = ({ onAlert, settings, refreshShared }) => {
  const [form, setForm] = useState(() => toForm(settings));
  const [busy, setBusy] = useState(false);

  useEffect(() => { setForm(toForm(settings)); }, [settings]);

  if (!settings || !form) return <div className="cc-content-card sab-empty">Loading settings…</div>;

  const toggle = (key: ToggleKey) =>
    setForm({ ...form, [key]: !form[key] });

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const payout = rupeesToPaise(form.minimumPayout);
    const pct = (value: string) => Math.round(parseFloat(value) * 100);
    if (payout == null) { onAlert('error', 'Minimum payout must be a rupee amount.'); return; }
    if (!window.confirm('Save affiliate program settings? New sales use the new values; past sales keep theirs.')) return;
    setBusy(true);
    try {
      await superAdminApi.saveSettings({
        programEnabled: form.programEnabled,
        applicationsEnabled: form.applicationsEnabled,
        studentCourseRequestsEnabled: form.studentCourseRequestsEnabled,
        affiliateCourseRequestsEnabled: form.affiliateCourseRequestsEnabled,
        selfReferralAllowed: form.selfReferralAllowed,
        defaultCommissionBps: pct(form.defaultPercent),
        defaultStudentDiscountBps: pct(form.defaultDiscountPercent || '0'),
        minCommissionBps: pct(form.minPercent),
        maxCommissionBps: pct(form.maxPercent),
        attributionWindowDays: Number(form.attributionDays),
        holdDays: Number(form.holdDays),
        minimumPayoutPaise: payout,
        partnershipEmail: form.partnershipEmail.trim()
      });
      onAlert('success', 'Affiliate settings saved.');
      await refreshShared();
    } catch (err) {
      onAlert('error', errText(err, 'Could not save settings.'));
    } finally {
      setBusy(false);
    }
  };

  const switches: Array<[ToggleKey, string, string]> = [
    ['programEnabled', 'Affiliate program', 'Off stops new clicks, coupons and commission. History stays.'],
    ['applicationsEnabled', 'Public applications', 'The /partners form accepts new teacher applications.'],
    ['studentCourseRequestsEnabled', 'Student course requests', 'Logged-in students can request a missing course.'],
    ['affiliateCourseRequestsEnabled', 'Teacher course suggestions', 'Partners can suggest courses from their dashboard.'],
    ['selfReferralAllowed', 'Allow self-referral', 'Keep OFF. When on, partners earn on their own purchases.']
  ];

  return (
    <form className="course-coupon-dept-container" onSubmit={save}>
      <div className="cc-content-card" style={{ marginBottom: 14 }}>
        <h3 className="sab-section-title"><FontAwesomeIcon icon={faCog} /> Program switches</h3>
        <div className="toggles-switches-grid">
          {switches.map(([key, title, desc]) => (
            <div key={key} className="toggle-switch-card">
              <div className="toggle-switch-info"><span className="toggle-title">{title}</span><p className="toggle-desc">{desc}</p></div>
              <button type="button" className={`modern-toggle-btn ${form[key] ? 'is-on' : 'is-off'}`} aria-pressed={form[key]} onClick={() => toggle(key)}>{form[key] ? 'ON' : 'OFF'}</button>
            </div>
          ))}
        </div>
        <p className="sab-muted" style={{ marginTop: 10 }}>If the server sets AFFILIATE_PROGRAM_ENABLED or COURSE_REQUESTS_ENABLED, that value wins over these switches.</p>
      </div>
      <div className="cc-content-card">
        <h3 className="sab-section-title"><FontAwesomeIcon icon={faPercent} /> Commission, hold and payout</h3>
        <div className="cc-form-grid">
          <div className="cc-form-group"><label>Default commission %</label><input value={form.defaultPercent} inputMode="decimal" onChange={(e) => setForm({ ...form, defaultPercent: e.target.value })} /><small className="sab-hint">Used when a partner has no own rate</small></div>
          <div className="cc-form-group"><label>Default student discount %</label><input value={form.defaultDiscountPercent} inputMode="decimal" onChange={(e) => setForm({ ...form, defaultDiscountPercent: e.target.value })} /><small className="sab-hint">Put on each new partner coupon; 0 = none</small></div>
          <div className="cc-form-group"><label>Lowest allowed rate %</label><input value={form.minPercent} inputMode="decimal" onChange={(e) => setForm({ ...form, minPercent: e.target.value })} /></div>
          <div className="cc-form-group"><label>Highest allowed rate %</label><input value={form.maxPercent} inputMode="decimal" onChange={(e) => setForm({ ...form, maxPercent: e.target.value })} /></div>
          <div className="cc-form-group"><label>Referral window (days)</label><input value={form.attributionDays} inputMode="numeric" onChange={(e) => setForm({ ...form, attributionDays: e.target.value.replace(/\D/g, '') })} /></div>
          <div className="cc-form-group"><label>Commission hold</label>
            <select value={form.holdDays} onChange={(e) => setForm({ ...form, holdDays: e.target.value })}>
              {['3', '7', '14', '30'].map((days) => <option key={days} value={days}>{days} days</option>)}
            </select>
          </div>
          <div className="cc-form-group"><label>Minimum payout (₹)</label><input value={form.minimumPayout} inputMode="decimal" onChange={(e) => setForm({ ...form, minimumPayout: e.target.value })} /></div>
          <div className="cc-form-group cc-form-span"><label>Partnership contact email (shown to partners)</label><input type="email" value={form.partnershipEmail} onChange={(e) => setForm({ ...form, partnershipEmail: e.target.value })} placeholder="Falls back to PARTNERSHIP_EMAIL on the server" /></div>
        </div>
        <p className="sab-muted">Allowed commission range is {formatRate(settings.minCommissionBps)}–{formatRate(settings.maxCommissionBps)}; the standard rate is {formatRate(settings.defaultCommissionBps)} and new partner coupons give students {formatRate(settings.defaultStudentDiscountBps ?? 0)} off. Each partner's own rate is set in Partners → Manage. Terms version {settings.termsVersion}.</p>
        <div className="cc-form-actions">
          <button type="submit" className="cc-primary-btn" disabled={busy}><FontAwesomeIcon icon={faSave} /> {busy ? 'Saving…' : 'Save settings'}</button>
        </div>
      </div>
    </form>
  );
};

type ToggleKey = 'programEnabled' | 'applicationsEnabled' | 'studentCourseRequestsEnabled' | 'affiliateCourseRequestsEnabled' | 'selfReferralAllowed';

function toForm(settings: ProgramSettings | null) {
  if (!settings) return null;
  return {
    programEnabled: settings.programEnabled,
    applicationsEnabled: settings.applicationsEnabled,
    studentCourseRequestsEnabled: settings.studentCourseRequestsEnabled,
    affiliateCourseRequestsEnabled: settings.affiliateCourseRequestsEnabled,
    selfReferralAllowed: settings.selfReferralAllowed,
    defaultPercent: String(settings.defaultCommissionBps / 100),
    defaultDiscountPercent: String((settings.defaultStudentDiscountBps ?? 0) / 100),
    minPercent: String(settings.minCommissionBps / 100),
    maxPercent: String(settings.maxCommissionBps / 100),
    attributionDays: String(settings.attributionWindowDays),
    holdDays: String(settings.holdDays),
    minimumPayout: (settings.minimumPayoutPaise / 100).toFixed(0),
    partnershipEmail: settings.partnershipEmail || ''
  };
}

/* ---------------------------------------------------------------- audit & flags */

const AUDIT_LABELS: Record<string, string> = {
  affiliate_approved: 'Partner approved',
  affiliate_rejected: 'Application rejected',
  affiliate_created: 'Partner added directly',
  affiliate_updated: 'Partner code / rate changed',
  affiliate_suspended: 'Partner suspended',
  affiliate_reactivated: 'Partner reactivated',
  affiliate_account_linked: 'Partner account linked',
  pair_rate_set: 'Course rate set for partner',
  pair_rate_cleared: 'Course rate removed for partner',
  settings_changed: 'Settings changed',
  course_affiliate_changed: 'Course promotion changed',
  coupon_changed: 'Coupon changed',
  manual_adjustment: 'Manual ledger adjustment',
  payout_status: 'Payout status changed',
  payout_marked_paid: 'Payout marked paid',
  payout_rejected: 'Payout rejected',
  payout_cancelled: 'Payout cancelled',
  refund_commission_adjusted: 'Refund adjusted commission',
  course_demand_updated: 'Course demand updated',
  course_demand_merged: 'Course demand merged',
  flag_reviewed: 'Flag reviewed'
};

const FLAG_LABELS: Record<string, string> = {
  self_referral: 'Self-purchase',
  suspended_traffic: 'Suspended partner traffic',
  click_spike: 'Click spike',
  repeated_refunds: 'Repeated refunds'
};

const compact = (value: unknown) => {
  if (value == null) return '';
  try {
    const text = JSON.stringify(value);
    return text.length > 180 ? `${text.slice(0, 177)}…` : text;
  } catch (err) {
    return String(value);
  }
};

const AuditTab: React.FC<TabProps> = ({ onAlert, refreshShared }) => {
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<SuperAudit[]>([]);
  const [total, setTotal] = useState(0);
  const [flags, setFlags] = useState<SuperFlag[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (nextPage = page) => {
    setLoading(true);
    try {
      const [audit, open] = await Promise.all([superAdminApi.audit(nextPage), superAdminApi.flags('open')]);
      setRows(audit.items || []);
      setTotal(audit.total || 0);
      setFlags(open.items || []);
      setPage(nextPage);
    } catch (err) {
      onAlert('error', errText(err, 'Could not load the audit log.'));
    } finally {
      setLoading(false);
    }
  }, [page, onAlert]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(1); }, []);

  return (
    <div className="course-coupon-dept-container">
      <div className="cc-content-card" style={{ marginBottom: 14 }}>
        <h3 className="sab-section-title"><FontAwesomeIcon icon={faFlag} /> Open review flags ({flags.length})</h3>
        {flags.length === 0 ? <p className="sab-muted" style={{ margin: 0 }}>Nothing needs review. Self-purchases, click spikes, repeated refunds and traffic for suspended partners are flagged here; nobody is accused automatically.</p> : (
          <ul className="sab-alert-list">
            {flags.map((flag) => (
              <li key={flag._id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
                <span><strong>{FLAG_LABELS[flag.type] || flag.type}</strong>{flag.message} <time>{formatDate(flag.createdAt)}</time></span>
                <button type="button" className="cc-secondary-btn" onClick={async () => {
                  try {
                    await superAdminApi.reviewFlag(flag._id);
                    onAlert('success', 'Flag marked reviewed.');
                    load(page);
                    refreshShared();
                  } catch (err) {
                    onAlert('error', errText(err, 'Could not update the flag.'));
                  }
                }}>Mark reviewed</button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="cc-content-card">
        <h3 className="sab-section-title"><FontAwesomeIcon icon={faClipboardList} /> Audit log</h3>
        <div className="cc-table-wrap">
          <table className="cc-data-table">
            <thead><tr><th>When</th><th>Who</th><th>Action</th><th>Before</th><th>After</th><th>Reason</th></tr></thead>
            <tbody>
              {rows.length === 0 && <EmptyRow colSpan={6} loading={loading} text="No money-affecting actions yet." />}
              {rows.map((row) => (
                <tr key={row._id}>
                  <td className="sab-num">{new Date(row.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</td>
                  <td>{row.actorEmail || 'System (webhook)'}</td>
                  <td>{AUDIT_LABELS[row.action] || row.action}</td>
                  <td className="sab-change">{compact(row.previousValue) || '—'}</td>
                  <td className="sab-change">{compact(row.newValue) || '—'}</td>
                  <td>{row.reason || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pager page={page} total={total} limit={25} onPage={(next) => load(next)} />
      </div>
    </div>
  );
};

export default SuperAdminAffiliate;
