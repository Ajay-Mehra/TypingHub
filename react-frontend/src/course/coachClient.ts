/**
 * Browser side of the Complete Typing Course AI coach (beta) and AI drill
 * text (backend/utils/courseCoach.js). Both need a signed-in buyer; anything
 * else (signed out, not bought, offline, slow, over the daily quota for the
 * drill) resolves null and the caller shows its own deterministic content.
 *
 * Only numbers, enums, key ids and a character set are sent: never typed
 * text or personal data. The body is cleaned here to exactly what the server
 * accepts, because the server refuses anything else.
 */
import { API_CONFIG } from '../config/api';
import { getAccessToken } from '../utils/authToken';
import { COMPLETE_COURSE_ID, TRACK_LEVEL_COUNTS } from '../utils/courseProgressSync';
import type { CourseTrack } from './types';

export const COACH_ERROR_KINDS = ['extra', 'missing', 'wrong', 'case', 'punctuation', 'space', 'transposition'] as const;
export type CoachErrorKind = (typeof COACH_ERROR_KINDS)[number];

export interface CoachInput {
  track: CourseTrack;
  levelId: number;
  netWpm: number;
  firstTryAccuracy: number;
  /** Weakest US key ids (fingers.ts), weakest first; up to 5 are sent. */
  weakKeys?: string[];
  /** Aligner error counts; kinds the coach does not know are left out. */
  errorKinds?: Partial<Record<string, number>>;
}

export interface CoachTip {
  text: string;
  /** 'ai' when a model wrote it, 'template' for the built-in tip. */
  source: string;
}

const COACH_TIMEOUT_MS = 10000;
const DRILL_TIMEOUT_MS = 14000;
// A US key id from fingers.ts: one unshifted key character, or 'space'.
const KEY_ID = /^(?:[a-z0-9`=[\]\\;',./-]|space)$/;

const clampNum = (v: unknown, min: number, max: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
};

/** Exactly the body the coach endpoint accepts, or null when the input cannot be sent. */
export function coachRequestBody(input: CoachInput) {
  const levels = TRACK_LEVEL_COUNTS[input.track];
  if (!levels || !Number.isInteger(input.levelId) || input.levelId < 1 || input.levelId > levels) return null;
  const weakKeys = Array.from(new Set((input.weakKeys || []).filter((k) => typeof k === 'string' && KEY_ID.test(k)))).slice(0, 5);
  const errorKinds: Partial<Record<CoachErrorKind, number>> = {};
  for (const kind of COACH_ERROR_KINDS) {
    const n = Math.round(clampNum(input.errorKinds?.[kind], 0, 10000));
    if (n > 0) errorKinds[kind] = n;
  }
  return {
    track: input.track,
    levelId: input.levelId,
    netWpm: Math.round(clampNum(input.netWpm, 0, 250) * 10) / 10,
    firstTryAccuracy: Math.round(clampNum(input.firstTryAccuracy, 0, 100) * 10) / 10,
    weakKeys,
    errorKinds,
  };
}

async function postCourseJson(path: string, body: unknown, timeoutMs: number): Promise<any | null> {
  const token = getAccessToken();
  if (!token) return null;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const response = await fetch(`${API_CONFIG.BASE_URL}/courses/${COMPLETE_COURSE_ID}/${path}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller ? controller.signal : undefined,
    });
    if (!response.ok) return null;
    const data = await response.json().catch(() => null);
    return data && data.success ? data : null;
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** A short coach tip for a finished level, or null. */
export async function fetchCoachTip(input: CoachInput): Promise<CoachTip | null> {
  const body = coachRequestBody(input);
  if (!body) return null;
  const data = await postCourseJson('coach', body, COACH_TIMEOUT_MS);
  if (!data || typeof data.text !== 'string' || !data.text.trim()) return null;
  return { text: data.text.trim(), source: typeof data.source === 'string' ? data.source : 'template' };
}

/**
 * A 25–80 word practice paragraph that uses only `allowed` characters (plus
 * spaces) and stresses `keys`, or null (use the deterministic drill then).
 * For Hindi tracks, `keys` and `allowed` are Devanagari characters.
 */
export async function fetchDrillText({ track, keys, allowed }: { track: CourseTrack; keys: string[]; allowed: string }): Promise<string | null> {
  if (!TRACK_LEVEL_COUNTS[track]) return null;
  const chars: string[] = Array.from(new Set(Array.from(typeof allowed === 'string' ? allowed : '').filter((c) => c !== ' ')));
  const focus = Array.from(new Set((keys || []).filter((k) => typeof k === 'string' && Array.from(k).length === 1 && k !== ' '))).slice(0, 4);
  if (!chars.length || chars.length > 120 || !focus.length) return null;
  const data = await postCourseJson('drill-text', { track, keys: focus, allowed: chars.join('') }, DRILL_TIMEOUT_MS);
  if (!data || typeof data.text !== 'string') return null;
  const text: string = data.text.trim();
  // The server already checked it; a last guard that nothing outside the set slipped in.
  const set = new Set(chars);
  return text && Array.from(text).every((c) => c === ' ' || set.has(c)) ? text : null;
}
