// Pure scheduling rules for the free daily Live Typing Test.
//
// Every time comparison here is done in India Standard Time by shifting the
// UTC clock by +05:30. IST has no daylight saving, so a fixed offset is exact
// and the result never depends on the server's own TZ setting (the VPS runs
// in UTC, a developer laptop may not).

const IST_OFFSET_MS = 330 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
const OBJECT_ID_RE = /^[a-f0-9]{24}$/i;
const PRACTICE_PATH_RE = /^\/[a-z0-9][a-z0-9-]{0,80}$/;
const LANGUAGES = ['English', 'Hindi'];

const LIMITS = {
  name: 120,
  passage: 20000,
  // One passage a day: up to 150 lets a live test run about five months
  // without repeating (owner, 17 Oct 2026: at least 50 per test).
  passages: 150,
  minDuration: 1,
  maxDuration: 60
};

const isValidObjectId = (value) => typeof value === 'string' && OBJECT_ID_RE.test(value);

// IST calendar date ('YYYY-MM-DD') and minutes since IST midnight.
const istNow = (now = new Date()) => {
  const shifted = new Date(now.getTime() + IST_OFFSET_MS);
  const date = shifted.toISOString().slice(0, 10);
  return { date, minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes() };
};

const isValidDateString = (value) => {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

const parseTime = (value) => {
  if (typeof value !== 'string') return null;
  const match = value.match(TIME_RE);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
};

const addDays = (dateStr, days) => new Date(Date.parse(`${dateStr}T00:00:00Z`) + days * DAY_MS)
  .toISOString().slice(0, 10);

// Absolute instant for an IST calendar date plus minutes after IST midnight.
const istInstant = (dateStr, minutes) => new Date(Date.parse(`${dateStr}T00:00:00Z`) + minutes * 60000 - IST_OFFSET_MS);

const dayNumber = (dateStr) => Math.floor(Date.parse(`${dateStr}T00:00:00Z`) / DAY_MS);

const legacyDateToIst = (value) => {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : istNow(parsed).date;
};

// Resolve a stored exam (new or pre-redesign document) into one shape.
// Old documents had only `date` (labelled "Official Exam Date"), `passage`
// and optional HH:mm times where an empty or equal pair meant "all day".
const normalizeSchedule = (exam = {}) => {
  let startMin = parseTime(exam.startTime);
  let endMin = parseTime(exam.endTime);
  if (startMin === null || endMin === null || endMin <= startMin) {
    startMin = 0;
    endMin = 24 * 60;
  }
  const endDate = isValidDateString(exam.endDate) ? exam.endDate : legacyDateToIst(exam.date);
  const startDate = isValidDateString(exam.startDate) ? exam.startDate
    : legacyDateToIst(exam.createdAt) || endDate;
  return { startDate, endDate, startMin, endMin, allDay: startMin === 0 && endMin === 24 * 60 };
};

const passagesOf = (exam = {}) => {
  const list = Array.isArray(exam.passages)
    ? exam.passages.filter(p => typeof p === 'string' && p.trim())
    : [];
  if (list.length) return list;
  return typeof exam.passage === 'string' && exam.passage.trim() ? [exam.passage] : [];
};

// One passage per IST day, rotating deterministically so everyone who opens
// the test on the same day types the same text.
const passageForDate = (exam, dateStr) => {
  const list = passagesOf(exam);
  if (!list.length) return '';
  const index = ((dayNumber(dateStr) % list.length) + list.length) % list.length;
  return list[index];
};

// Status of an exam at `now`:
//  inactive      admin switched it off
//  upcoming      the date range has not started yet
//  later-today   today is in range, window has not opened yet
//  live          window is open right now
//  closed-today  today's window is over, another day is still in range
//  ended         past the last day (or the last window has closed)
const examStatus = (exam, now = new Date()) => {
  const schedule = normalizeSchedule(exam);
  const { date: today, minutes } = istNow(now);
  const result = { today, schedule, status: 'ended', opensAt: null, closesAt: null };
  if (!exam || exam.isLive !== true) {
    result.status = 'inactive';
    return result;
  }
  const { startDate, endDate, startMin, endMin } = schedule;
  if (!endDate) return result;
  const firstDay = startDate && startDate <= endDate ? startDate : endDate;

  if (today < firstDay) {
    result.status = 'upcoming';
    result.opensAt = istInstant(firstDay, startMin);
    result.closesAt = istInstant(firstDay, endMin);
    return result;
  }
  if (today > endDate) return result;

  if (minutes < startMin) {
    result.status = 'later-today';
    result.opensAt = istInstant(today, startMin);
    result.closesAt = istInstant(today, endMin);
  } else if (minutes < endMin) {
    result.status = 'live';
    result.opensAt = istInstant(today, startMin);
    result.closesAt = istInstant(today, endMin);
  } else if (today < endDate) {
    const tomorrow = addDays(today, 1);
    result.status = 'closed-today';
    result.opensAt = istInstant(tomorrow, startMin);
    result.closesAt = istInstant(tomorrow, endMin);
  }
  return result;
};

const formatHHMM = (minutes) => {
  const clamped = Math.min(minutes, 24 * 60 - 1);
  return `${String(Math.floor(clamped / 60)).padStart(2, '0')}:${String(clamped % 60).padStart(2, '0')}`;
};

// Public shape. Never carries passage text.
const publicExamView = (exam, now = new Date()) => {
  const { status, schedule, opensAt, closesAt } = examStatus(exam, now);
  return {
    _id: String(exam._id),
    name: exam.name,
    language: LANGUAGES.includes(exam.language) ? exam.language : 'English',
    timeLimit: Number(exam.timeLimit) || 0,
    startTime: formatHHMM(schedule.startMin),
    endTime: schedule.allDay ? '23:59' : formatHHMM(schedule.endMin),
    allDay: schedule.allDay,
    startDate: schedule.startDate,
    endDate: schedule.endDate,
    practicePath: PRACTICE_PATH_RE.test(exam.practicePath || '') ? exam.practicePath : '',
    // Older documents have no field: they keep the old behaviour (allowed).
    backspaceAllowed: exam.backspaceAllowed !== false,
    priority: Number.isInteger(exam.priority) ? exam.priority : 999,
    status,
    opensAt: opensAt ? opensAt.toISOString() : null,
    closesAt: closesAt ? closesAt.toISOString() : null
  };
};

// The passage is exposed only while today's window is open.
const publicExamDetail = (exam, now = new Date()) => {
  const view = publicExamView(exam, now);
  if (view.status === 'live') {
    view.passage = passageForDate(exam, istNow(now).date);
  }
  return view;
};

const STATUS_ORDER = { live: 0, 'later-today': 1, 'closed-today': 2, upcoming: 3 };

const publicExamList = (exams, now = new Date()) => (Array.isArray(exams) ? exams : [])
  .map(exam => publicExamView(exam, now))
  .filter(view => view.status in STATUS_ORDER)
  .sort((a, b) => (STATUS_ORDER[a.status] - STATUS_ORDER[b.status])
    || (a.priority - b.priority)
    || String(a.opensAt).localeCompare(String(b.opensAt))
    || String(a.name).localeCompare(String(b.name)));

const cleanText = (value) => (typeof value === 'string' ? value.replace(/\r\n/g, '\n').trim() : '');

// Admin input -> stored fields. Returns { value, errors }.
const validateExamInput = (body = {}) => {
  const errors = [];
  const name = cleanText(body.name).replace(/\s+/g, ' ');
  if (!name) errors.push('Exam name is required.');
  else if (name.length > LIMITS.name) errors.push(`Exam name must be at most ${LIMITS.name} characters.`);

  const language = LANGUAGES.includes(body.language) ? body.language : 'English';

  const timeLimit = Number(body.timeLimit);
  if (!Number.isInteger(timeLimit) || timeLimit < LIMITS.minDuration || timeLimit > LIMITS.maxDuration) {
    errors.push(`Duration must be a whole number of minutes between ${LIMITS.minDuration} and ${LIMITS.maxDuration}.`);
  }

  const startMin = parseTime(body.startTime);
  const endMin = parseTime(body.endTime);
  if (startMin === null || endMin === null) errors.push('Daily window start and end times (IST, HH:mm) are required.');
  else if (endMin <= startMin) errors.push('The daily window must end after it starts (same IST day).');

  const startDate = body.startDate;
  const endDate = body.endDate;
  if (!isValidDateString(startDate)) errors.push('Start date is required (YYYY-MM-DD).');
  if (!isValidDateString(endDate)) errors.push('Last day is required (YYYY-MM-DD).');
  if (isValidDateString(startDate) && isValidDateString(endDate) && endDate < startDate) {
    errors.push('The last day cannot be before the start date.');
  }

  const rawPassages = Array.isArray(body.passages) ? body.passages
    : typeof body.passage === 'string' ? [body.passage] : [];
  const passages = rawPassages.map(cleanText).filter(Boolean);
  if (!passages.length) errors.push('At least one passage is required.');
  if (passages.length > LIMITS.passages) errors.push(`At most ${LIMITS.passages} passages are allowed.`);
  if (passages.some(p => p.length > LIMITS.passage)) errors.push(`Each passage must be at most ${LIMITS.passage} characters.`);

  const practicePath = cleanText(body.practicePath);
  if (practicePath && !PRACTICE_PATH_RE.test(practicePath)) {
    errors.push('Practice page must be a site path such as /ssc-cgl-test.');
  }

  if (body.backspaceAllowed !== undefined && typeof body.backspaceAllowed !== 'boolean') {
    errors.push('Backspace allowed must be true or false.');
  }

  return {
    errors,
    value: {
      name,
      language,
      timeLimit,
      startTime: body.startTime,
      endTime: body.endTime,
      startDate,
      endDate,
      // Kept in sync for any older reader of the legacy fields.
      date: isValidDateString(endDate) ? istInstant(endDate, 0) : undefined,
      passages,
      passage: passages[0] || '',
      practicePath,
      announceOnTelegram: body.announceOnTelegram !== false,
      // Set only when sent, so an edit that omits it keeps the stored rule;
      // new exams fall back to the schema default (allowed).
      ...(typeof body.backspaceAllowed === 'boolean' ? { backspaceAllowed: body.backspaceAllowed } : {}),
      // Page order (1 = first); sent only when the admin sets it.
      ...(Number.isInteger(Number(body.priority)) && Number(body.priority) >= 1 && Number(body.priority) <= 999
        ? { priority: Number(body.priority) } : {}),
      // Only an explicit boolean changes the active switch, so an edit that
      // omits it does not take a running exam offline.
      ...(typeof body.isLive === 'boolean' ? { isLive: body.isLive } : {})
    }
  };
};

module.exports = {
  IST_OFFSET_MS,
  LANGUAGES,
  LIMITS,
  isValidObjectId,
  isValidDateString,
  istNow,
  istInstant,
  parseTime,
  addDays,
  normalizeSchedule,
  passagesOf,
  passageForDate,
  examStatus,
  publicExamView,
  publicExamDetail,
  publicExamList,
  validateExamInput
};
