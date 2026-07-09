const ACCESS_TOKEN_KEY = 'accessToken';

let accessToken: string | null = null;

export const setAccessToken = (token: string | null) => {
  accessToken = token || null;
  if (token) {
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
  }
};

export const getAccessToken = (): string | null => {
  if (!accessToken && typeof window !== 'undefined') {
    accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
  }
  return accessToken;
};

export const clearAccessToken = () => {
  accessToken = null;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
};

export const getCsrfToken = (): string | null => {
  if (typeof document === 'undefined') return null;
  const cookie = document.cookie || '';
  const match = cookie.match(/(?:^|;\s*)csrfToken=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
};
