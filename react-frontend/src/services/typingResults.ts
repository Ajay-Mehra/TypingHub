import { API_CONFIG } from '../config/api';
import { getAccessToken } from '../utils/authToken';

/**
 * Saved typing results (POST/GET /api/users/typing-results). Only summary
 * figures are sent: no typed text, passage or personal data. The figures are
 * the browser's own report, so they are a practice history, not a verified
 * score (certificates and competitions re-score on the server).
 */
export interface TypingResultPayload {
  attemptId: string;
  testName: string;
  pagePath: string;
  language: 'english' | 'hindi';
  layout?: string;
  durationSeconds: number;
  netWpm: number;
  grossWpm: number;
  accuracy: number;
  wordAccuracy: number;
  mistakes: number;
  qualified: boolean;
}

export interface SavedTypingResult extends Omit<TypingResultPayload, 'attemptId'> {
  id: string;
  createdAt: string;
}

const authHeaders = (): Record<string, string> => {
  const token = getAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const newAttemptId = (): string => {
  try {
    const c = (typeof window !== 'undefined' ? window.crypto : undefined) as Crypto | undefined;
    if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  } catch {
    /* fall through */
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
};

export const saveTypingResult = async (payload: TypingResultPayload): Promise<boolean> => {
  try {
    const res = await fetch(`${API_CONFIG.BASE_URL}/users/typing-results`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return false;
    const body = await res.json().catch(() => ({}));
    return !!body.success;
  } catch {
    return false;
  }
};

export const fetchTypingResults = async (): Promise<SavedTypingResult[]> => {
  try {
    const res = await fetch(`${API_CONFIG.BASE_URL}/users/typing-results`, {
      credentials: 'include',
      headers: authHeaders(),
    });
    if (!res.ok) return [];
    const body = await res.json().catch(() => ({}));
    return Array.isArray(body.results) ? body.results : [];
  } catch {
    return [];
  }
};
