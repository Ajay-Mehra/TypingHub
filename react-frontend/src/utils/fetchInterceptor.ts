import { getAccessToken, setAccessToken, clearAccessToken, getCsrfToken, getStoredUser, clearStoredUser, getAdminAccessToken } from './authToken';

const originalFetch = window.fetch;

type RefreshWaiter = (token: string | null) => void;

let isRefreshing = false;
let refreshWaiters: RefreshWaiter[] = [];

/** Resolves every queued waiter exactly once, then empties the queue. */
function flushWaiters(token: string | null) {
  const waiters = refreshWaiters;
  refreshWaiters = [];
  waiters.forEach((cb) => cb(token));
}

function waitForRefresh(): Promise<string | null> {
  return new Promise((resolve) => {
    refreshWaiters.push(resolve);
  });
}

function getBackendBaseUrl(): string {
  if (process.env.REACT_APP_API_URL) return process.env.REACT_APP_API_URL;
  const hostname = window.location.hostname;
  if (hostname === 'localhost' || hostname === '127.0.0.1') return 'http://localhost:9501';
  if (hostname === 'typinghub.in' || hostname === 'www.typinghub.in') return 'https://typinghub.in';
  return `https://${hostname}`;
}

function isAdminContext(): boolean {
  return window.location.pathname.startsWith('/admin')
    || window.location.pathname.startsWith('/admin-secret-9382xj');
}

/**
 * Performs the refresh call. Returns the new access token, or null when the
 * session is genuinely gone.
 */
async function performRefresh(): Promise<string | null> {
  const refreshEndpoint = isAdminContext()
    ? '/api/admin/auth/refresh-token'
    : '/api/auth/refresh-token';

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  // The backend protects the refresh endpoint with a double-submit CSRF check,
  // so the cookie value must be echoed back in this header.
  const csrfToken = getCsrfToken();
  if (csrfToken) headers['X-CSRF-Token'] = csrfToken;

  const refreshResponse = await originalFetch(`${getBackendBaseUrl()}${refreshEndpoint}`, {
    method: 'POST',
    credentials: 'include',
    headers
  });

  if (!refreshResponse.ok) return null;

  const data = await refreshResponse.json().catch(() => null);
  if (!data || !data.success || !data.accessToken) return null;

  // Persist it. Without this the new token was used for the single retried
  // request and then thrown away, so every subsequent call 401'd and rotated
  // the refresh token again — a refresh storm, and a race that could revoke a
  // still-valid session.
  setAccessToken(data.accessToken);
  return data.accessToken as string;
}

/**
 * Pages where a hard navigation would destroy work in progress. A background
 * request failing with 401 must not throw away a typing attempt the candidate
 * is halfway through — the session is cleared, but the page is left alone.
 */
const isDestructiveToNavigateAway = () => {
  const path = window.location.pathname.toLowerCase();
  return path.includes('test')
    || path.includes('exam')
    || path.includes('competition')
    || path.includes('practice')
    || path.includes('certificate')
    || path.includes('checkout');
};

function handleRefreshFailure() {
  clearAccessToken();
  clearStoredUser();

  if (isDestructiveToNavigateAway()) {
    // Let the page keep running; the UI will surface the signed-out state on
    // its next explicit action.
    return;
  }

  if (isAdminContext()) {
    window.location.href = '/admin-secret-9382xj';
    return;
  }

  const path = window.location.pathname;
  if (!path.startsWith('/login') && path !== '/' && path !== '/typing-test') {
    window.location.href = '/';
  }
}

/**
 * Only our own API may receive the bearer token on a retry.
 *
 * The patch is installed on the global window.fetch, so it also sees calls to
 * Google Identity, Razorpay, analytics and any other third party. Blindly
 * setting an Authorization header on a retried cross-origin 401 would hand a
 * TypingHub session token to those hosts.
 */
function isOwnApiRequest(urlString: string): boolean {
  try {
    const url = new URL(urlString, window.location.origin);
    if (url.origin === window.location.origin) return true;
    if (url.origin === getBackendBaseUrl()) return true;
    return false;
  } catch {
    // Relative URL that failed to parse — treat as same-origin.
    return true;
  }
}

/**
 * The bearer token this request was sent with, or '' when it carried none.
 * Callers that build `Bearer ${token}` from a missing token send the literal
 * strings "null"/"undefined"; those count as no token.
 */
export function sentBearerToken(input: RequestInfo | URL, init?: RequestInit): string {
  let value: string | null = null;
  try {
    const source = init && init.headers !== undefined
      ? init.headers
      : (input instanceof Request ? input.headers : undefined);
    if (source) value = new Headers(source).get('Authorization');
  } catch {
    value = null;
  }
  const match = /^Bearer\s+(.+)$/i.exec(String(value || '').trim());
  const token = match ? match[1].trim() : '';
  return token && token !== 'null' && token !== 'undefined' ? token : '';
}

/** Re-issues the original request with a fresh bearer token. */
function retryWithToken(input: RequestInfo | URL, init: RequestInit | undefined, token: string) {
  const newInit: RequestInit = { ...init };
  const newHeaders = new Headers(newInit.headers || (input instanceof Request ? input.headers : undefined));
  newHeaders.set('Authorization', `Bearer ${token}`);
  newInit.headers = newHeaders;
  return originalFetch(input, newInit);
}

window.fetch = async function (input: RequestInfo | URL, init?: RequestInit) {
  const response = await originalFetch(input, init);

  if (response.status !== 401) return response;

  const urlString = typeof input === 'string'
    ? input
    : (input instanceof Request ? input.url : String(input));

  // A read-only audit must surface expiry, never rotate a refresh token or
  // redirect into an operational page. Server authorization is unchanged.
  try {
    if (new URL(urlString, window.location.origin).pathname.startsWith('/api/course-affiliates/read-only-audit/')) return response;
  } catch { /* existing URL validation below handles malformed URLs */ }

  // A 401 from somebody else's API is none of our business, and retrying it
  // with our bearer token would leak the session to a third-party host.
  if (!isOwnApiRequest(urlString)) return response;

  // Never try to refresh off the auth endpoints themselves — that recurses.
  if (
    urlString.includes('/auth/check-auth') ||
    urlString.includes('/auth/refresh-token') ||
    urlString.includes('/auth/login') ||
    urlString.includes('/auth/logout') ||
    urlString.includes('/users/google-login')
  ) {
    return response;
  }

  // A request body can only be read once; if this request carried a stream we
  // cannot safely replay it, so surface the 401 as-is.
  if (input instanceof Request && input.bodyUsed) return response;

  const sentToken = sentBearerToken(input, init);
  // An admin token used from a public page (course passages for an admin
  // preview) cannot be renewed by the student refresh endpoint, and its 401
  // must not sign anybody out: the admin panel refreshes its own session.
  if (sentToken && !isAdminContext() && sentToken === getAdminAccessToken() && sentToken !== getAccessToken()) {
    return response;
  }
  // A request that went out without a session only learns that it needs one.
  // A refresh may still find a session cookie (then the request is retried),
  // but a failed refresh must never clear storage or navigate away: a signed-
  // out visitor, or an admin browsing public pages, has nothing to lose here.
  const hadSession = Boolean(sentToken);

  // Another request is already refreshing — queue behind it. Previously the
  // request that STARTED the refresh also queued, but it did so after the
  // queue had already been flushed, so its promise never settled and the call
  // hung forever. A failed refresh had the same effect on everyone waiting.
  if (isRefreshing) {
    const token = await waitForRefresh();
    if (!token) return response;
    return retryWithToken(input, init, token);
  }

  isRefreshing = true;
  let newToken: string | null = null;
  try {
    newToken = await performRefresh();
  } catch {
    newToken = null;
  } finally {
    isRefreshing = false;
    flushWaiters(newToken);
  }

  if (!newToken) {
    if (hadSession) handleRefreshFailure();
    return response;
  }

  return retryWithToken(input, init, newToken);
};

// Re-exported so callers can keep importing these from here.
export { getAccessToken, setAccessToken, getStoredUser };
