// Posts daily schedule digest (at 9:00 AM IST) and live test announcements to Telegram.
//
// Configuration (both optional; without them every function is a no-op):
//   TELEGRAM_BOT_TOKEN    token from @BotFather
//   TELEGRAM_CHANNEL_IDS  comma-separated chat ids, e.g. @TypingHubOfficial
//
// Several PM2 instances may run the timer at once. Each claims the day
// atomically with findOneAndUpdate so only one instance sends the digest.

const { examStatus, istNow, istInstant } = require('./liveExamSchedule');

const SITE_URL = 'https://typinghub.in';
const DEFAULT_INTERVAL_MS = 60 * 1000;
const DIGEST_START_MINUTES = 9 * 60; // 09:00 AM IST

const getTelegramConfig = (env = process.env) => {
  const token = String(env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatIds = String(env.TELEGRAM_CHANNEL_IDS || '')
    .split(',').map(id => id.trim()).filter(Boolean);
  return token && chatIds.length ? { token, chatIds } : null;
};

const formatIstTime = (minutes) => {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  const suffix = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')} ${suffix}`;
};

const formatIstDate = (dateStr) => istInstant(dateStr, 12 * 60)
  .toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });

const windowText = (schedule) => (schedule.allDay
  ? 'All Day IST'
  : `${formatIstTime(schedule.startMin)} to ${formatIstTime(Math.min(schedule.endMin, 24 * 60 - 1))} IST`);

const cleanExamTitle = (name) => {
  return String(name || '')
    .replace(/\s*-\s*Daily Live Practice.*$/i, '')
    .replace(/\s*\(Daily Live Practice.*$/i, '')
    .trim();
};

const cleanBaseName = (name) => {
  return cleanExamTitle(name)
    .replace(/\s*(English|Hindi)\s*Typing\s*Test/i, '')
    .replace(/\s*\(Mangal\)/i, '')
    .replace(/\s*Typing\s*Test/i, '')
    .trim();
};

// Short, factual, plain text per-exam announcement.
const buildAnnouncement = (exam, now = new Date()) => {
  const state = examStatus(exam, now);
  const { schedule, status, today } = state;
  let opening;
  if (status === 'live') opening = `${exam.name} live typing test is open now.`;
  else if (status === 'later-today') opening = `${exam.name} live typing test opens today.`;
  else if (status === 'closed-today' || status === 'upcoming') {
    const nextDay = state.opensAt ? istNow(state.opensAt).date : today;
    opening = `${exam.name} live typing test: next window on ${formatIstDate(nextDay)}.`;
  } else return null;

  const lines = [
    opening,
    `Time: ${windowText(schedule)}`,
    `Duration: ${Number(exam.timeLimit) || 0} minutes, ${exam.language === 'Hindi' ? 'Hindi' : 'English'}`
  ];
  if (schedule.endDate && schedule.endDate !== today) lines.push(`Runs daily until ${formatIstDate(schedule.endDate)}.`);
  lines.push('Free. Your report appears as soon as you submit.');
  lines.push(`${SITE_URL}/live-exam/${exam._id}`);
  return lines.join('\n');
};

// Consolidated Daily Schedule Digest for Telegram (Subah 9:00 AM IST)
const buildDailyDigestAnnouncement = (exams, now = new Date()) => {
  const today = istNow(now).date;
  const activeToday = exams.filter(exam => {
    const status = examStatus(exam, now).status;
    return status === 'live' || status === 'later-today' || status === 'closed-today';
  });

  if (!activeToday.length) return null;

  // Group by window
  const byWindow = new Map();
  for (const exam of activeToday) {
    const status = examStatus(exam, now);
    const win = windowText(status.schedule);
    if (!byWindow.has(win)) byWindow.set(win, []);
    byWindow.get(win).push(exam);
  }

  const lines = [
    '🎯 Today\'s Live Typing Tests Schedule | TypingHub',
    `📅 ${formatIstDate(today)}`,
    '',
    'Aaj ke live mock tests ka schedule:'
  ];

  for (const [win, list] of byWindow) {
    lines.push('');
    lines.push(`⏰ Window: ${win}`);

    // Consolidate English and Hindi variants of the same exam
    const byBase = new Map();
    for (const ex of list) {
      const base = cleanBaseName(ex.name);
      if (!byBase.has(base)) {
        byBase.set(base, { name: base, timeLimit: Number(ex.timeLimit) || 10, langs: new Set() });
      }
      byBase.get(base).langs.add(ex.language || 'English');
    }

    for (const [, item] of byBase) {
      const langStr = Array.from(item.langs).join(' / ');
      lines.push(`🔹 ${item.name} — (${item.timeLimit} Min, ${langStr})`);
    }
  }

  lines.push('');
  lines.push('━━━━━━━━━━━━━━━━━━━━━');
  lines.push('✨ Live Test Key Rules:');
  lines.push('• Har exam ka apna authentic exam passage hota hai');
  lines.push('• Us exam ke sabhi students ko us din SAME passage milta hai (Fair Testing)');
  lines.push('• Real exam duration, Backspace rule & TCS iON Net WPM calculation');
  lines.push('• 100% Free — Submit karte hi detailed error report milti hai');
  lines.push('');
  lines.push('👉 Choose your exam & start live mock:');
  lines.push(`${SITE_URL}/live-typing-test`);

  return lines.join('\n');
};

const sendTelegramMessage = async ({ token, chatId, text, fetchImpl = globalThis.fetch }) => {
  if (typeof fetchImpl !== 'function') throw new Error('fetch is not available');
  const response = await fetchImpl(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true })
  });
  let body = null;
  try { body = await response.json(); } catch { body = null; }
  if (!response.ok || !body || body.ok !== true) {
    const error = new Error(`Telegram sendMessage failed (${response.status}): ${body && body.description ? body.description : 'no description'}`);
    error.status = response.status;
    throw error;
  }
  return body;
};

const sendToAll = async ({ config, text, fetchImpl, logger }) => {
  const results = await Promise.allSettled(config.chatIds.map(chatId =>
    sendTelegramMessage({ token: config.token, chatId, text, fetchImpl })));
  const failed = results.filter(r => r.status === 'rejected');
  failed.forEach(r => logger.error('[LiveExamTelegram]', r.reason && r.reason.message));
  return { sent: results.length - failed.length, failed: failed.length, results };
};

const isRetryable = (reason) => !reason || !reason.status || reason.status === 429 || reason.status >= 500;

// Posts Daily Schedule Digest at 9:00 AM IST (or on demand)
const announceDailySchedule = async ({ Model, now = new Date(), force = false, fetchImpl, env = process.env, logger = console } = {}) => {
  const config = getTelegramConfig(env);
  if (!config || !Model) return { ok: false, reason: 'not-configured' };

  const today = istNow(now).date;
  const exams = await Model.find({
    isLive: true,
    announceOnTelegram: { $ne: false }
  }).sort({ priority: 1 }).select('-passage -passages').lean();

  if (!exams.length) return { ok: false, reason: 'no-active-exams' };

  if (!force) {
    // Atomically claim today's digest lock
    const claim = await Model.findOneAndUpdate(
      { isLive: true, lastDigestAnnouncedOn: { $ne: today } },
      { $set: { lastDigestAnnouncedOn: today } },
      { new: false }
    );
    if (!claim) return { ok: false, reason: 'already-announced' };
  }

  const text = buildDailyDigestAnnouncement(exams, now);
  if (!text) {
    if (!force) {
      await Model.updateMany({ isLive: true, lastDigestAnnouncedOn: today }, { $set: { lastDigestAnnouncedOn: '' } });
    }
    return { ok: false, reason: 'no-active-exams' };
  }

  const outcome = await sendToAll({ config, text, fetchImpl, logger });
  if (outcome.sent === 0) {
    if (!force && outcome.results.every(r => isRetryable(r.reason))) {
      await Model.updateMany({ isLive: true, lastDigestAnnouncedOn: today }, { $set: { lastDigestAnnouncedOn: '' } });
    }
    return { ok: false, reason: 'send-failed' };
  }

  // Update all participating exams
  await Model.updateMany({ isLive: true }, { $set: { lastDigestAnnouncedOn: today } });
  return { ok: true, sent: outcome.sent, failed: outcome.failed };
};

// Kept for backward compatibility and test runner
const announceDueExams = async ({ Model, now = new Date(), fetchImpl, env = process.env, logger = console } = {}) => {
  const config = getTelegramConfig(env);
  if (!config || !Model) return { skipped: 'not-configured', announced: [] };
  const today = istNow(now).date;
  const candidates = await Model.find({
    isLive: true,
    announceOnTelegram: { $ne: false },
    lastAnnouncedOn: { $ne: today }
  }).select('-passage -passages').lean();

  const announced = [];
  for (const exam of candidates) {
    if (examStatus(exam, now).status !== 'live') continue;
    const claimed = await Model.findOneAndUpdate(
      { _id: exam._id, isLive: true, lastAnnouncedOn: { $ne: today } },
      { $set: { lastAnnouncedOn: today } },
      { new: false, projection: { lastAnnouncedOn: 1 } }
    ).lean();
    if (!claimed) continue;

    const text = buildAnnouncement(exam, now);
    const outcome = await sendToAll({ config, text, fetchImpl, logger });
    if (outcome.sent === 0 && outcome.results.every(r => isRetryable(r.reason))) {
      await Model.updateOne(
        { _id: exam._id, lastAnnouncedOn: today },
        { $set: { lastAnnouncedOn: claimed.lastAnnouncedOn || '' } }
      );
      continue;
    }
    announced.push(String(exam._id));
  }
  return { announced };
};

// Admin "Announce now" for a single exam.
const announceExamNow = async ({ Model, exam, now = new Date(), fetchImpl, env = process.env, logger = console }) => {
  const config = getTelegramConfig(env);
  if (!config) return { ok: false, reason: 'not-configured' };
  const text = buildAnnouncement(exam, now);
  if (!text) return { ok: false, reason: 'not-schedulable' };
  const outcome = await sendToAll({ config, text, fetchImpl, logger });
  if (outcome.sent === 0) return { ok: false, reason: 'send-failed' };
  if (Model && examStatus(exam, now).status === 'live') {
    await Model.updateOne({ _id: exam._id }, { $set: { lastAnnouncedOn: istNow(now).date } });
  }
  return { ok: true, sent: outcome.sent, failed: outcome.failed };
};

let timer = null;

const startLiveExamAnnouncer = ({ Model, intervalMs = DEFAULT_INTERVAL_MS, env = process.env, logger = console } = {}) => {
  if (timer) return timer;
  if (env.DISABLE_BACKGROUND_JOBS === 'true' || env.NODE_ENV === 'test') return null;
  if (!getTelegramConfig(env)) return null;
  let running = false;
  const tick = async () => {
    if (running) return;
    running = true;
    try {
      const now = new Date();
      const ist = istNow(now);
      // Run daily digest at 09:00 AM IST or later
      if (ist.minutes >= DIGEST_START_MINUTES) {
        await announceDailySchedule({ Model, now, env, logger });
      }
    } catch (err) {
      logger.error('[LiveExamTelegram] daily digest tick failed:', err && err.message);
    } finally {
      running = false;
    }
  };
  timer = setInterval(tick, intervalMs);
  if (typeof timer.unref === 'function') timer.unref();
  const kickoff = setTimeout(tick, 10 * 1000);
  if (typeof kickoff.unref === 'function') kickoff.unref();
  return timer;
};

module.exports = {
  getTelegramConfig,
  buildAnnouncement,
  buildDailyDigestAnnouncement,
  sendTelegramMessage,
  announceDueExams,
  announceExamNow,
  announceDailySchedule,
  startLiveExamAnnouncer
};
