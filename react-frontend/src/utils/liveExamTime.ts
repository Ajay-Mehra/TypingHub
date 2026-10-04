// Display helpers for the free daily Live Typing Test. The server decides the
// status in India Standard Time; the browser only formats instants in
// Asia/Kolkata and counts down using the server's clock offset, so a wrong
// device clock or time zone does not change what the page says.

export type LiveExamStatus = 'live' | 'later-today' | 'closed-today' | 'upcoming' | 'ended' | 'inactive';

export interface PublicLiveExam {
  _id: string;
  name: string;
  language: 'English' | 'Hindi';
  timeLimit: number;
  startTime: string;
  endTime: string;
  allDay: boolean;
  startDate: string | null;
  endDate: string | null;
  practicePath: string;
  /** Admin rule; older API responses omit it, which means allowed. */
  backspaceAllowed?: boolean;
  status: LiveExamStatus;
  opensAt: string | null;
  closesAt: string | null;
  passage?: string;
}

const IST = 'Asia/Kolkata';

export const formatClock = (hhmm: string): string => {
  const [h, m] = hhmm.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')} ${suffix}`;
};

export const formatWindow = (exam: Pick<PublicLiveExam, 'startTime' | 'endTime' | 'allDay'>): string =>
  (exam.allDay ? 'All day' : `${formatClock(exam.startTime)} – ${formatClock(exam.endTime)}`);

// 'YYYY-MM-DD' (an IST calendar date) -> '20 Oct 2026'.
export const formatIstDate = (dateStr: string | null | undefined): string => {
  if (!dateStr) return '';
  const instant = new Date(`${dateStr}T12:00:00+05:30`);
  if (Number.isNaN(instant.getTime())) return dateStr;
  return instant.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: IST });
};

export const formatIstInstantDate = (iso: string | null): string => {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: IST });
};

export const formatCountdown = (ms: number): string => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`;
  return `${s}s`;
};

// Offset to add to Date.now() to approximate the server clock.
export const clockOffset = (serverNow: unknown): number => {
  const t = typeof serverNow === 'string' ? Date.parse(serverNow) : NaN;
  return Number.isFinite(t) ? t - Date.now() : 0;
};

// One-line, human status for a row or a page.
export const describeStatus = (exam: PublicLiveExam, nowMs: number): string => {
  const opens = exam.opensAt ? Date.parse(exam.opensAt) : NaN;
  const closes = exam.closesAt ? Date.parse(exam.closesAt) : NaN;
  switch (exam.status) {
    case 'live':
      return Number.isFinite(closes) ? `Open now · closes in ${formatCountdown(closes - nowMs)}` : 'Open now';
    case 'later-today':
      return `Opens today at ${formatClock(exam.startTime)} IST${Number.isFinite(opens) ? ` · in ${formatCountdown(opens - nowMs)}` : ''}`;
    case 'closed-today':
      return `Closed for today · opens ${formatIstInstantDate(exam.opensAt)} at ${formatClock(exam.startTime)} IST`;
    case 'upcoming':
      return `Starts ${formatIstInstantDate(exam.opensAt)} at ${formatClock(exam.startTime)} IST`;
    case 'ended':
      return 'This live test has ended';
    default:
      return 'Not available';
  }
};

// True once the countdown has crossed a boundary and the server should be asked again.
export const boundaryPassed = (exam: PublicLiveExam, nowMs: number): boolean => {
  if (exam.status === 'live') return Boolean(exam.closesAt) && Date.parse(exam.closesAt as string) <= nowMs;
  if (exam.status === 'later-today' || exam.status === 'closed-today' || exam.status === 'upcoming') {
    return Boolean(exam.opensAt) && Date.parse(exam.opensAt as string) <= nowMs;
  }
  return false;
};
