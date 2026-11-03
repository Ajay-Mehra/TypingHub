// Shared by the browser, public HTML and server. No random choices or locale clock.
const GENERAL_PRACTICE_CATEGORY = 'General Daily Practice';
const GENERAL_PRACTICE_BANK = 'general-practice-v1';
const LEVELS = ['easy', 'medium', 'hard'];
const DAY_MS = 86400000;
const IST_MS = 330 * 60000;
function practiceDay(now = Date.now()) {
  return new Date(now + IST_MS).toISOString().slice(0, 10);
}
function dayNumber(day) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error('Invalid practice date');
  const date = Date.parse(`${day}T00:00:00Z`);
  if (!Number.isFinite(date) || new Date(date).toISOString().slice(0, 10) !== day) throw new Error('Invalid practice date');
  return Math.floor(date / DAY_MS);
}
function dailyPassages(passages, day = practiceDay()) {
  const n = dayNumber(day);
  return LEVELS.flatMap((level, offset) => {
    const list = passages.filter(p => p.difficulty === level)
      .sort((a, b) => String(a.contentHash || a.title).localeCompare(String(b.contentHash || b.title), 'en'));
    return list.length ? [list[((n + offset * 5) % list.length + list.length) % list.length]] : [];
  });
}
function millisecondsToNextDay(now = Date.now()) {
  return DAY_MS - ((now + IST_MS) % DAY_MS);
}
module.exports = { GENERAL_PRACTICE_CATEGORY, GENERAL_PRACTICE_BANK, LEVELS, practiceDay, dayNumber, dailyPassages, millisecondsToNextDay };
