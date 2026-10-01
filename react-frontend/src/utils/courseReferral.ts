const TOKEN_KEY = 'th_course_ref_token';
const SESSION_KEY = 'th_course_sid';

export function getCourseRefToken(): string {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || '';
  } catch (err) {
    return '';
  }
}

export function setCourseRefToken(token: string) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
  } catch (err) {
    // Private browsing can block storage. The httpOnly cookie still applies on the same site.
  }
}

export function getCourseSessionId(): string {
  try {
    const existing = sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const created = typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
    sessionStorage.setItem(SESSION_KEY, created);
    return created;
  } catch (err) {
    return 'session';
  }
}
