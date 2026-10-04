// Posts "this live test is open now" to Telegram once per exam per IST day.
//
// Configuration (both optional; without them every function is a no-op):
//   TELEGRAM_BOT_TOKEN    token from @BotFather
//   TELEGRAM_CHANNEL_IDS  comma-separated chat ids, e.g. @TypingHubOfficial
//
// Several PM2 instances may run the timer at once. Each one claims the day
// with a single findOneAndUpdate on `lastAnnouncedOn != today`, so only the
// instance whose update matched sends the message.

const { examStatus, istNow, istInstant } = require('./liveExamSchedule');

const SITE_URL = 'https://typinghub.in';
const DEFAULT_INTERVAL_MS = 60 * 1000;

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
  ? 'all day'
  : `${formatIstTime(schedule.startMin)} to ${formatIstTime(Math.min(schedule.endMin, 24 * 60 - 1))} IST`);

// Short, factual, plain text (no parse_mode, so nothing needs escaping).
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

// A retryable failure (network, 429, 5xx) on every chat releases the claim so
// a later tick can try again. Permanent errors (bad token, bot not admin) keep
// the claim, so a misconfiguration does not retry every minute all day.
const isRetryable = (reason) => !reason || !reason.status || reason.status === 429 || reason.status >= 500;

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
    if (!claimed) continue; // another instance won the race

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

// Admin "Announce now". Sends regardless of the daily claim; when the window
// is open it also records today so the automatic post does not repeat it.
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
      await announceDueExams({ Model, env, logger });
    } catch (err) {
      logger.error('[LiveExamTelegram] announce tick failed:', err && err.message);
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
  sendTelegramMessage,
  announceDueExams,
  announceExamNow,
  startLiveExamAnnouncer
};
