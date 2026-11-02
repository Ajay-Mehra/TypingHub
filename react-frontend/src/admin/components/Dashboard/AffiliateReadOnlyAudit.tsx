import React, { useEffect, useState } from 'react';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import { API_CONFIG } from '../../../config/api';
import { getAdminAccessToken } from '../../../utils/authToken';
import './AffiliateReadOnlyAudit.css';

const sections = ['settings', 'partners', 'courses', 'pair-rates', 'coupons', 'sales', 'ledger', 'balances', 'payouts', 'refunds', 'emails', 'webhooks'];
const scoped = new Set(['partners', 'pair-rates', 'coupons', 'sales', 'ledger', 'balances', 'payouts']);
interface AuditData {
  items: Array<Record<string, unknown>>;
  total: number;
  page: number;
  limit: number;
  startedAt: string;
  completedAt: string;
  settingsMissing?: boolean;
  summary?: Record<string, number>;
  emailScope?: string;
}
const display = (value: unknown): string => typeof value === 'string' ? value : JSON.stringify(value, null, 2);

// No AuthProvider, operational affiliate API, automatic sign-in or refresh.
// Every read revalidates the existing token and live super-admin permission.
export default function AffiliateReadOnlyAudit() {
  const [section, setSection] = useState('settings');
  const [filter, setFilter] = useState('');
  const [partner, setPartner] = useState('');
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const [data, setData] = useState<AuditData | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setData(null);
    setError('');
    setLoading(false);
    const token = getAdminAccessToken();
    if (!token) { setError('An existing super-admin session is required. Sign in separately, then return here.'); return; }
    if (section === 'balances' && !partner) { setError('Enter a partner record ID from Partners to inspect its stored ledger balances.'); return; }
    setLoading(true);
    const query = new URLSearchParams({ page: String(page) });
    if (scoped.has(section) && partner) query.set('affiliateId', partner);
    fetch(`${API_CONFIG.BASE_URL}/course-affiliates/read-only-audit/${section}?${query}`, {
      method: 'GET', headers: { Authorization: `Bearer ${token}` },
      credentials: 'omit', cache: 'no-store', signal: controller.signal
    }).then(async response => {
      if (response.status === 401) throw new Error('Session expired or revoked. Sign in separately, then retry; audit does not refresh sessions.');
      if (response.status === 403) throw new Error('Access denied. Only an approved super admin can read this audit.');
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Audit data could not be read.');
      if (!controller.signal.aborted) setData(result);
    }).catch(err => {
      if (!controller.signal.aborted) setError(err.message || 'Audit data could not be read.');
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [section, partner, page, retry]);

  return <HelmetProvider><main className="affiliate-read-audit">
    <Helmet><title>Read-only Affiliate Audit — TypingHub Admin</title><meta name="robots" content="noindex, nofollow, noarchive" /></Helmet>
    <header><h1>Read-only affiliate audit</h1><p>Stored records only · Super Admin</p></header>
    <p>Amounts are in paise; rates are in basis points (2500 = 25%). Historical sales retain their saved rates.
      Balances include stored holds and unfinished settlements. Reads across pages are not one atomic snapshot.</p>
    <p>Personal details, payout destinations, tokens and private notes are omitted. Transaction references use matching SHA-256 fingerprints.
      No recovery, hold release, settings migration or email sending runs here.</p>
    <nav aria-label="Read-only audit sections">{sections.map(item => <button key={item} type="button"
      aria-pressed={section === item} onClick={() => { if (section === item) return; setData(null); setError(''); setPage(1); setSection(item); }}>{item}</button>)}</nav>
    {scoped.has(section) && <form onSubmit={event => { event.preventDefault(); setData(null); setPage(1); setPartner(filter.trim()); setRetry(n => n + 1); }}>
      <label htmlFor="audit-partner">Partner record ID {section !== 'balances' && '(optional)'}</label>
      <input id="audit-partner" value={filter} onChange={event => setFilter(event.target.value)} pattern="[a-fA-F0-9]{24}" maxLength={24} required={section === 'balances'} />
      <button type="submit">Apply filter</button>
    </form>}
    <h2>{section}</h2>
    {loading && <p role="status">Reading stored records…</p>}
    {error && <p role="alert">{error}</p>}
    <button type="button" disabled={loading} onClick={() => setRetry(n => n + 1)}>{error ? 'Retry read' : 'Refresh read'}</button>
    {data && <section aria-label="Stored audit results">
      <p>Read: {data.startedAt} – {data.completedAt}. {data.total} record{data.total === 1 ? '' : 's'}.</p>
      {data.settingsMissing && <p>No stored settings record. No defaults were created or substituted.</p>}
      {data.emailScope && <p>{data.emailScope}</p>}
      {data.summary && <div className="audit-summary"><h3>Stored ledger totals (paise)</h3><dl>{Object.entries(data.summary).map(([key, value]) => <React.Fragment key={key}><dt>{key}</dt><dd>{value}</dd></React.Fragment>)}</dl></div>}
      {data.items.length === 0 && !data.settingsMissing && <p>No stored records in this selection.</p>}
      {data.items.map((row, index) => <details key={typeof row._id === 'string' ? row._id : JSON.stringify(row._id || index)}>
        <summary>{typeof row._id === 'string' ? row._id : `Group ${index + 1}`} {String(row.status || row.commissionStatus || row.affiliateCode || '')}</summary>
        <dl>{Object.entries(row).map(([key, value]) => <React.Fragment key={key}><dt>{key}</dt><dd><pre>{display(value)}</pre></dd></React.Fragment>)}</dl>
      </details>)}
      {section !== 'balances' && <div className="audit-pages">
        <button type="button" disabled={page === 1 || loading} onClick={() => { setData(null); setPage(n => n - 1); }}>Previous</button>
        <span>Page {data.page}</span>
        <button type="button" disabled={page * data.limit >= data.total || page >= 9999 || loading} onClick={() => { setData(null); setPage(n => n + 1); }}>Next</button>
      </div>}
    </section>}
  </main></HelmetProvider>;
}
