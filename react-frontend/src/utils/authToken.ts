let studentToken: string | null = null;
let adminToken: string | null = null;

const getKeys = () => {
  const isAdmin = typeof window !== 'undefined' && (
    window.location.pathname.startsWith('/admin') || 
    window.location.pathname.startsWith('/admin-secret-9382xj')
  );
  return {
    tokenKey: isAdmin ? 'admin_accessToken' : 'accessToken',
    userKey: isAdmin ? 'admin_user' : 'user',
    isAdmin
  };
};

export const setAccessToken = (token: string | null) => {
  const { tokenKey, isAdmin } = getKeys();
  if (isAdmin) {
    adminToken = token || null;
  } else {
    studentToken = token || null;
  }
  
  if (token) {
    localStorage.setItem(tokenKey, token);
  } else {
    localStorage.removeItem(tokenKey);
  }
};

export const getAccessToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  const { tokenKey, isAdmin } = getKeys();
  if (isAdmin) {
    if (!adminToken) {
      adminToken = localStorage.getItem(tokenKey);
    }
    return adminToken;
  } else {
    if (!studentToken) {
      studentToken = localStorage.getItem(tokenKey);
    }
    return studentToken;
  }
};

export const clearAccessToken = () => {
  const { tokenKey, isAdmin } = getKeys();
  if (isAdmin) {
    adminToken = null;
  } else {
    studentToken = null;
  }
  localStorage.removeItem(tokenKey);
};

export const getStoredUser = (): string | null => {
  if (typeof window === 'undefined') return null;
  const { userKey } = getKeys();
  return localStorage.getItem(userKey);
};

export const setStoredUser = (userStr: string) => {
  if (typeof window === 'undefined') return;
  const { userKey } = getKeys();
  localStorage.setItem(userKey, userStr);
};

export const clearStoredUser = () => {
  if (typeof window === 'undefined') return;
  const { userKey } = getKeys();
  localStorage.removeItem(userKey);
};

export const getCsrfToken = (): string | null => {
  if (typeof document === 'undefined') return null;
  const cookie = document.cookie || '';
  const match = cookie.match(/(?:^|;\s*)csrfToken=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
};

/*
 * Admin session seen from a public page. Tokens are stored per realm: the
 * admin panel writes admin_accessToken / admin_user, students write
 * accessToken / user. getAccessToken() above follows the URL, so on a public
 * page it only ever returns the student token and user-only endpoints are
 * never sent an admin token. These helpers read the admin realm explicitly,
 * for the few public features an admin may use (unlocked course pages and
 * course passages, which the backend's passage gate accepts admin tokens for).
 */
const ADMIN_TOKEN_KEY = 'admin_accessToken';
const ADMIN_USER_KEY = 'admin_user';

export const ADMIN_ROLES = ['super_admin', 'sub_admin'];
export const isAdminRole = (role?: string | null): boolean => ADMIN_ROLES.includes(String(role || ''));

/** True on the admin panel's own routes. */
export const isAdminPath = (): boolean => getKeys().isAdmin;

const readStorage = (key: string): string | null => {
  try {
    return typeof window === 'undefined' ? null : localStorage.getItem(key);
  } catch {
    return null;
  }
};

/** The admin realm's token, whatever page this is. */
export const getAdminAccessToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  if (getKeys().isAdmin) return getAccessToken();
  return adminToken || readStorage(ADMIN_TOKEN_KEY);
};

/** The admin realm's cached user JSON, whatever page this is. */
export const getAdminStoredUser = (): string | null => readStorage(ADMIN_USER_KEY);

/** Removes the admin realm's session (used by an explicit logout only). */
export const clearAdminSession = () => {
  adminToken = null;
  try {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(ADMIN_USER_KEY);
  } catch {
    /* storage blocked */
  }
};

/** The student realm's token, whatever page this is. */
export const getStudentAccessToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  if (!getKeys().isAdmin) return getAccessToken();
  return studentToken || readStorage('accessToken');
};

/**
 * Token for course passage requests: the student session, or else an admin
 * session (the passage gate verifies admin tokens with verifyAdmin).
 */
export const getPassageAccessToken = (): string | null => getAccessToken() || getAdminAccessToken();
