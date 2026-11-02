import { API_CONFIG } from '../config/api';
import { getAccessToken } from '../utils/authToken';
import { getCourseRefToken } from '../utils/courseReferral';

export interface AffiliateBalances {
  pendingPaise: number;
  availablePaise: number;
  paidPaise: number;
  lifetimeEarnedPaise: number;
  refundAdjustmentPaise: number;
  outstandingPaise: number;
}

export interface AffiliateCourseRow {
  courseId: string;
  title: string;
  pricePaise: number;
  studentDiscountPaise: number;
  commissionRateBps: number;
  estimatedCommissionPaise: number;
  estimatedReferralCommissionPaise?: number | null;
  estimatedCouponCommissionPaise?: number | null;
  referralCommissionRateBps?: number;
  couponCommissionRateBps?: number | null;
  referralAllowed?: boolean;
  couponAvailable?: boolean;
  couponCode?: string;
  referralUrl: string;
}

export interface AffiliateDashboardData {
  profile: {
    id: string;
    displayName: string;
    email?: string;
    mobile?: string;
    partnerType: string;
    brandName: string;
    youtubeUrl: string;
    instagramUrl: string;
    telegramUrl: string;
    websiteUrl: string;
    primaryAudience: string;
    audienceSize: string;
    niche: string;
    affiliateCode: string;
    status: string;
    commissionRateOverrideBps: number | null;
    payout: { method: string; upiMasked: string; accountMasked: string; configured: boolean; accountHolderName: string; ifsc: string };
    counters: { clicks: number; uniqueVisitors: number; registrations: number };
  };
  program: {
    programEnabled?: boolean;
    affiliateCourseRequestsEnabled?: boolean;
    partnershipEmail: string;
    defaultCommissionBps: number;
    attributionWindowDays: number;
    holdDays: number;
    minimumPayoutPaise: number;
    termsVersion: string;
  };
  referralUrl: string;
  coupon: { code: string; isActive: boolean; availabilityLabel?: string; discountType: string; discountBps: number; discountPaise: number } | null;
  balances: AffiliateBalances;
  salesCount: number;
  revenuePaise: number;
  openPayout: { amountPaise: number; status: string; requestedAt: string } | null;
  courses: AffiliateCourseRow[];
  notifications: Array<{ _id: string; title: string; body: string; createdAt: string }>;
  showOnboarding: boolean;
  termsAccepted: boolean;
}

export interface AffiliateSaleRow {
  id: string;
  orderRef: string;
  courseTitle: string;
  purchasedAt: string;
  eligibleAmountPaise: number;
  commissionRateBps: number;
  netCommissionPaise: number;
  commissionAmountPaise: number;
  refundedAmountPaise: number;
  status: string;
  attributionSource: string;
  customerLabel: string;
  availableAt: string | null;
}

export interface AffiliateAnalytics {
  clicks: number;
  uniqueVisitors: number;
  registrations: number;
  purchases: number;
  revenuePaise: number;
  commissionPaise: number;
  conversionRate: number;
  courses: Array<{ courseId: string; title: string; clicks: number; purchases: number; revenuePaise: number; commissionPaise: number; conversionRate: number }>;
}

export interface AffiliatePayoutRow {
  id: string;
  amountPaise: number;
  paidAmountPaise: number;
  status: string;
  method: string;
  destinationMasked: string;
  requestedAt: string;
  paidAt: string | null;
  utr: string;
}

export interface AffiliateStatement {
  partner: string;
  month: string;
  clicks: number;
  orders: number;
  revenuePaise: number;
  refundAdjustmentPaise: number;
  commissionPaise: number;
  paidPaise: number;
  availablePaise: number;
}

export interface ClaimStatus {
  linked: boolean;
  claimable: boolean;
  email?: string;
}

export class AffiliateApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined)
  };
  const token = getAccessToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const ref = getCourseRefToken();
  if (ref) headers['X-Course-Ref'] = ref;
  const response = await fetch(`${API_CONFIG.BASE_URL}/course-affiliates${path}`, {
    ...options,
    credentials: 'include',
    headers
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new AffiliateApiError(data.error || data.message || 'Request failed', response.status);
  }
  return data as T;
}

export function formatInr(paise?: number | null): string {
  const value = Math.trunc(Number(paise) || 0);
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  return `${sign}₹${Math.floor(abs / 100).toLocaleString('en-IN')}.${String(abs % 100).padStart(2, '0')}`;
}

export function formatRate(bps?: number | null): string {
  if (bps == null) return 'Default';
  const n = bps / 100;
  return `${Number.isInteger(n) ? String(n) : n.toFixed(2)}%`;
}

export async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    return;
  } catch (err) {
    // Older mobile browsers and in-app webviews block the async clipboard.
  }
  const area = document.createElement('textarea');
  area.value = value;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  const copied = document.execCommand('copy');
  document.body.removeChild(area);
  if (!copied) throw new Error('Copy failed');
}

export const courseAffiliateApi = {
  config: () => request<Record<string, unknown>>('/config'),
  terms: () => request<{ version: string; paragraphs: string[] }>('/terms'),
  apply: (body: Record<string, string>) => request('/apply', { method: 'POST', body: JSON.stringify(body) }),
  dashboard: () => request<AffiliateDashboardData>('/dashboard'),
  claimStatus: () => request<ClaimStatus>('/claim'),
  claimStart: () => request<{ sent: boolean; email: string }>('/claim/start', { method: 'POST', body: '{}' }),
  claimVerify: (code: string) => request<{ linked: boolean }>('/claim/verify', { method: 'POST', body: JSON.stringify({ code }) }),
  acceptTerms: () => request('/me/terms', { method: 'POST', body: '{}' }),
  updateProfile: (body: Record<string, string>) => request('/me', { method: 'PATCH', body: JSON.stringify(body) }),
  savePayout: (body: Record<string, string>) => request<{ payout: AffiliateDashboardData['profile']['payout'] }>('/me/payout-profile', { method: 'PUT', body: JSON.stringify(body) }),
  sales: (query: string) => request<{ items: AffiliateSaleRow[]; total: number; page: number; limit: number }>(`/sales${query}`),
  courses: () => request<{ courses: AffiliateCourseRow[] }>('/courses'),
  link: (body: { courseId?: string; campaign?: string }) => request<{ url: string; campaign: string }>('/links', { method: 'POST', body: JSON.stringify(body) }),
  analytics: (query: string) => request<AffiliateAnalytics>(`/analytics${query}`),
  payouts: () => request<{ items: AffiliatePayoutRow[] }>('/payouts'),
  requestPayout: (amountPaise?: number) => request('/payouts', { method: 'POST', body: JSON.stringify(amountPaise ? { amountPaise } : {}) }),
  suggestCourse: (body: Record<string, string>) => request<{ message?: string }>('/course-requests/affiliate', { method: 'POST', body: JSON.stringify(body) }),
  requestCourse: (body: Record<string, string>) => request<{ message?: string }>('/course-requests', { method: 'POST', body: JSON.stringify(body) }),
  myRequests: () => request<{ items: Array<Record<string, unknown>> }>('/course-requests/mine'),
  statement: (month: string) => request<AffiliateStatement>(`/statement?month=${encodeURIComponent(month)}`),
  superGet: (path: string) => request<Record<string, unknown>>(`/super${path}`),
  superSend: (path: string, method: string, body?: unknown) => request(`/super${path}`, { method, body: body ? JSON.stringify(body) : undefined }),
  async download(path: string, filename: string) {
    const headers: Record<string, string> = {};
    const token = getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(`${API_CONFIG.BASE_URL}/course-affiliates${path}`, { credentials: 'include', headers });
    if (!response.ok) throw new AffiliateApiError('Could not download the report', response.status);
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }
};

/* ---------- Super Admin (owner) types ---------- */

export interface Paged<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
}

export interface SuperOverviewCards {
  totalAffiliates: number;
  activeAffiliates: number;
  pendingApplications: number;
  ordersToday: number;
  ordersThisMonth: number;
  affiliateOrders: number;
  affiliateRevenuePaise: number;
  directOrders: number;
  directRevenuePaise: number;
  commissionPendingPaise: number;
  commissionAvailablePaise: number;
  commissionPaidPaise: number;
  outstandingPaise: number;
  refundAdjustmentPaise: number;
  pendingPayouts: number;
  recentCourseRequests: number;
  pendingCourseDemands: number;
  openFlags: number;
  affiliateRefundedPaise: number;
  affiliateNetRevenuePaise: number;
  affiliateCommissionCostPaise: number;
  affiliateKeptPaise: number;
  uniqueVisitors: number;
  conversionRate: number;
}

export interface SuperNotification {
  _id: string;
  type: string;
  title: string;
  body: string;
  createdAt: string;
}

export interface SuperOverview {
  cards: SuperOverviewCards;
  notifications: SuperNotification[];
}

export interface SuperApplication {
  _id: string;
  fullName: string;
  email: string;
  mobile: string;
  partnerType: string;
  youtubeUrl: string;
  instagramUrl: string;
  telegramUrl: string;
  websiteUrl: string;
  brandName: string;
  primaryAudience: string;
  audienceSize: string;
  niche: string;
  preferredCode: string;
  message: string;
  status: string;
  internalNotes: string;
  createdAt: string;
}

export interface SuperPartner {
  id: string;
  displayName: string;
  email: string;
  mobile: string;
  partnerType: string;
  brandName: string;
  youtubeUrl: string;
  instagramUrl: string;
  telegramUrl: string;
  websiteUrl: string;
  audienceSize: string;
  affiliateCode: string;
  status: string;
  commissionRateOverrideBps: number | null;
  source: string;
  internalNotes: string;
  userLinked: boolean;
  termsAcceptedAt: string | null;
  counters: { clicks: number; uniqueVisitors: number; registrations: number };
  payout: { method: string; upiMasked: string; accountMasked: string; configured: boolean };
  orders: number;
  revenuePaise: number;
  commissionPaise: number;
  paidPaise: number;
  pendingPaise: number;
  availablePaise: number;
  outstandingPaise: number;
  conversionRate: number;
  createdAt: string;
}

export interface SuperSale {
  id: string;
  orderRef: string;
  courseTitle: string;
  courseId: string;
  purchasedAt: string;
  originalAmountPaise: number;
  discountAmountPaise: number;
  eligibleAmountPaise: number;
  refundedAmountPaise: number;
  commissionRateBps: number;
  commissionAmountPaise: number;
  netCommissionPaise: number;
  status: string;
  attributionSource: string;
  couponCode: string;
  razorpayPaymentId: string;
  student: { name?: string; email?: string } | null;
  affiliate: { displayName?: string; affiliateCode?: string } | null;
}

export interface SuperCourseConfig {
  id: string;
  courseId: string;
  title: string;
  pricePaise: number;
  isActive: boolean;
  affiliateEnabled: boolean;
  commissionRateBps: number | null;
  couponAllowed: boolean;
  referralAllowed: boolean;
}

export interface SuperCoupon {
  id: string;
  code: string;
  affiliateId: string;
  isActive: boolean;
  discountType: 'none' | 'percentage' | 'flat';
  discountBps: number;
  discountPaise: number;
  appliesTo: string[];
  validFrom: string | null;
  validTo: string | null;
  maxUses: number;
  perUserLimit: number;
  usedCount: number;
  commissionRateBps: number | null;
  affiliateName?: string;
  affiliateStatus?: string;
}

export interface SuperDemand {
  id: string;
  canonicalTitle: string;
  targetExam: string;
  studentRequestCount: number;
  affiliateRequestCount: number;
  total: number;
  uniqueUsers: number;
  last30Days: number;
  status: string;
  lastRequestedAt: string;
  linkedCourseId: string | null;
  internalNotes: string;
}

export interface SuperDemandDetail {
  demand: SuperDemand & { statusHistory: Array<{ status: string; at: string }>; launchedAt: string | null };
  requests: Array<{
    id: string;
    requesterType: string;
    requestedTitle: string;
    targetExam: string;
    description: string;
    reason: string;
    audienceDemand: string;
    referenceLink: string;
    createdAt: string;
    requesterName: string;
  }>;
  linkedCourse: { courseId: string; title: string } | null;
}

export interface SuperPayout {
  id: string;
  affiliateId: string;
  affiliateName?: string;
  affiliateCode?: string;
  amountPaise: number;
  paidAmountPaise: number;
  status: string;
  method: string;
  destinationMasked: string;
  destination?: { upiId: string; accountHolderName: string; bankAccount: string; ifsc: string };
  requestedAt: string;
  paidAt: string | null;
  utr: string;
  note: string;
  availablePaise?: number;
}

export interface SuperAudit {
  _id: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  previousValue: unknown;
  newValue: unknown;
  reason: string;
  createdAt: string;
}

export interface SuperFlag {
  _id: string;
  affiliateId: string | null;
  type: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface SuperCoursePerformance {
  courseId: string;
  title: string;
  directOrders: number;
  affiliateOrders: number;
  affiliateRevenuePaise: number;
  commissionPaise: number;
  topAffiliate: string;
}

export interface ProgramSettings {
  programEnabled: boolean;
  applicationsEnabled: boolean;
  studentCourseRequestsEnabled: boolean;
  affiliateCourseRequestsEnabled: boolean;
  partnershipEmail: string;
  defaultCommissionBps: number;
  /** Student discount put on each new partner coupon (basis points). */
  defaultStudentDiscountBps?: number;
  minCommissionBps: number;
  maxCommissionBps: number;
  attributionWindowDays: number;
  holdDays: number;
  minimumPayoutPaise: number;
  selfReferralAllowed: boolean;
  termsVersion: string;
}

const qs = (params: Record<string, string | number | undefined>) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') search.set(key, String(value));
  });
  const text = search.toString();
  return text ? `?${text}` : '';
};

const superPath = (path: string) => `/super${path}`;
const send = <T>(path: string, method: string, body?: unknown) =>
  request<T>(superPath(path), { method, body: body === undefined ? undefined : JSON.stringify(body) });

export const superAdminApi = {
  overview: (range: string, from?: string, to?: string) => request<SuperOverview>(superPath(`/overview${qs({ range, from, to })}`)),
  markAlertsRead: () => send<{ success: boolean }>('/notifications/read', 'POST', {}),
  applications: (status: string, search: string, page: number) =>
    request<Paged<SuperApplication>>(superPath(`/applications${qs({ status, search, page, limit: 20 })}`)),
  approve: (id: string, body: { affiliateCode: string; commissionPercent?: string; notes?: string }) =>
    send<{ profile: SuperPartner }>(`/applications/${id}/approve`, 'POST', body),
  reject: (id: string, notes: string) => send(`/applications/${id}/reject`, 'POST', { notes }),
  partners: (params: { status?: string; search?: string; sort?: string; page?: number; limit?: number }) =>
    request<Paged<SuperPartner>>(superPath(`/affiliates${qs({ ...params, limit: params.limit || 20 })}`)),
  createPartner: (body: Record<string, string>) => send<{ profile: SuperPartner }>('/affiliates', 'POST', body),
  updatePartner: (id: string, body: Record<string, unknown>) => send<{ profile: SuperPartner }>(`/affiliates/${id}`, 'PATCH', body),
  suspend: (id: string, notes: string) => send(`/affiliates/${id}/suspend`, 'POST', { notes }),
  reactivate: (id: string, notes: string) => send(`/affiliates/${id}/reactivate`, 'POST', { notes }),
  linkAccount: (id: string) => send(`/affiliates/${id}/link-account`, 'POST', {}),
  pairRate: (id: string, body: { courseId: string; commissionPercent?: string; clear?: boolean }) =>
    send(`/affiliates/${id}/pair-rate`, 'POST', body),
  adjustment: (body: { affiliateId: string; type: string; amountPaise: number; reason: string }) =>
    send('/adjustments', 'POST', body),
  sales: (params: Record<string, string | number | undefined>) =>
    request<Paged<SuperSale>>(superPath(`/sales${qs({ ...params, limit: 20 })}`)),
  refund: (id: string, body: { reference: string; amountPaise: number }) => send(`/sales/${id}/refund`, 'POST', body),
  courses: () => request<{ courses: SuperCourseConfig[] }>(superPath('/courses')),
  saveCourse: (body: Record<string, unknown>) => send('/courses', 'PUT', body),
  coupons: (search: string, page: number) => request<Paged<SuperCoupon>>(superPath(`/coupons${qs({ search, page, limit: 20 })}`)),
  saveCoupon: (body: Record<string, unknown>) => send<{ coupon: SuperCoupon }>('/coupons', 'PUT', body),
  demands: (params: { status?: string; search?: string; sort?: string; page?: number }) =>
    request<Paged<SuperDemand>>(superPath(`/demands${qs({ ...params, limit: 20 })}`)),
  demand: (id: string) => request<SuperDemandDetail>(superPath(`/demands/${id}`)),
  updateDemand: (id: string, body: Record<string, unknown>) => send(`/demands/${id}`, 'PATCH', body),
  mergeDemands: (sourceId: string, targetId: string) => send('/demands/merge', 'POST', { sourceId, targetId }),
  payouts: (status: string, page: number) => request<Paged<SuperPayout>>(superPath(`/payouts${qs({ status, page, limit: 20 })}`)),
  payoutAction: (id: string, body: Record<string, unknown>) => send<{ payout: SuperPayout }>(`/payouts/${id}`, 'POST', body),
  settings: () => request<ProgramSettings>(superPath('/settings')),
  saveSettings: (body: Partial<ProgramSettings>) => send<{ settings: ProgramSettings }>('/settings', 'PATCH', body),
  audit: (page: number) => request<Paged<SuperAudit>>(superPath(`/audit${qs({ page, limit: 25 })}`)),
  flags: (status: string) => request<Paged<SuperFlag>>(superPath(`/flags${qs({ status, limit: 50 })}`)),
  reviewFlag: (id: string) => send(`/flags/${id}/review`, 'POST', {}),
  coursePerformance: (range: string, from?: string, to?: string) =>
    request<{ courses: SuperCoursePerformance[] }>(superPath(`/course-performance${qs({ range, from, to })}`)),
  download: (kind: string, range: string, from?: string, to?: string) =>
    courseAffiliateApi.download(`/super/reports/${kind}${qs({ range, from, to })}`, `${kind}-${range}.csv`)
};

export const PARTNER_TYPES: Array<{ id: string; label: string }> = [
  { id: 'teacher', label: 'Teacher' },
  { id: 'youtuber', label: 'YouTuber' },
  { id: 'coaching', label: 'Coaching teacher' },
  { id: 'telegram', label: 'Telegram educator' },
  { id: 'instagram', label: 'Instagram creator' },
  { id: 'typing_teacher', label: 'Typing teacher' },
  { id: 'exam_educator', label: 'Government exam educator' },
  { id: 'website', label: 'Educational website' },
  { id: 'other', label: 'Other educator or promoter' }
];

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  suspended: 'Suspended',
  pending_terms: 'Awaiting terms',
  active: 'Active',
  available: 'Available',
  paid: 'Paid',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
  reversed: 'Reversed',
  requested: 'Requested',
  under_review: 'Under review',
  processing: 'Processing',
  new: 'New',
  reviewing: 'Reviewing',
  planned: 'Planned',
  launching_soon: 'Launching soon',
  launched: 'Launched',
  not_planned: 'Not planned',
  archived: 'Archived',
  open: 'Open',
  reviewed: 'Reviewed'
};

const SOURCE_LABELS: Record<string, string> = {
  REFERRAL_LINK: 'Referral link',
  AFFILIATE_COUPON: 'Coupon',
  ADMIN_ADJUSTMENT: 'Admin adjustment',
  public_application: 'Application',
  super_admin: 'Added by owner',
  invite: 'Invite'
};

export const statusLabel = (status?: string | null) => STATUS_LABELS[String(status || '')] || String(status || '—');
export const sourceLabel = (source?: string | null) => SOURCE_LABELS[String(source || '')] || String(source || '—');
export const partnerTypeLabel = (id?: string | null) =>
  PARTNER_TYPES.find((type) => type.id === id)?.label || String(id || '—');

export function formatDate(value?: string | Date | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

/** Rupee text such as "399" or "379.05" into integer paise; null when not a valid amount. */
export function rupeesToPaise(value: string): number | null {
  const text = String(value || '').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null;
  const [whole, fraction = ''] = text.split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}
