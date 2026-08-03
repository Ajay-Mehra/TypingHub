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
