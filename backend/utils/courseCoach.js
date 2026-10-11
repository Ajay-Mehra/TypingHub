/**
 * Complete Typing Course AI coach (beta) and AI drill text, for buyers only
 * (routes/courseRoutes.js mounts both behind verifyUser + verifyCourseAccess).
 *
 * Privacy: the model only ever sees numbers and enums from the request (track,
 * level, rounded speed and accuracy, key ids, the most common error kinds) or
 * a character set. Typed text, names and account data never leave the server.
 *
 * Both endpoints always answer: the coach falls back to a deterministic tip
 * built from the same facts ({ source: 'template' }), the drill to
 * { text: null } so the browser uses its own deterministic drill. Answers are
 * cached in memory by the rounded inputs, and each account has a daily quota
 * of model calls (cache hits are free).
 */
const config = require('../config');
const openRouter = require('./openRouter');
const { MemoryCache } = require('./cache');
const { TRACK_LEVELS } = require('./courseProgress');
const { TYPING_COACH_TIPS } = require('../data/typingCoachTips');

const COURSE_ID = 'complete-typing-course';
const TRACKS = Object.keys(TRACK_LEVELS);
const ERROR_KINDS = ['extra', 'missing', 'wrong', 'case', 'punctuation', 'space', 'transposition'];
const ERROR_KIND_LABEL = {
  extra: 'extra letters or words',
  missing: 'missing letters or words',
  wrong: 'wrong letters',
  case: 'capital/small letter mix-ups',
  punctuation: 'punctuation slips',
  space: 'space mistakes',
  transposition: 'swapped letters'
};
const DAILY_LIMITS = { coach: Number(process.env.COURSE_COACH_DAILY_LIMIT || 40), drill: Number(process.env.COURSE_DRILL_DAILY_LIMIT || 20) };
const COACH_BUDGET_MS = 8000;
const DRILL_BUDGET_MS = 12000;
const MAX_COACH_CHARS = 420;
const CACHE_TTL_SECONDS = 24 * 60 * 60;

// US QWERTY key ids and fingers: react-frontend/src/course/fingers.ts.
const FINGER_ROWS = [
  ['`1qaz', 'left little finger'], ['2wsx', 'left ring finger'], ['3edc', 'left middle finger'], ['45rtfgvb', 'left index finger'],
  ['67yuhjnm', 'right index finger'], ['8ik,', 'right middle finger'], ['9ol.', 'right ring finger'], ['0-=p[]\\;\'/', 'right little finger']
];
const FINGER_OF = { space: 'thumb' };
for (const [keys, finger] of FINGER_ROWS) for (const k of keys) FINGER_OF[k] = finger;
const KEY_ROW = {};
for (const k of '`1234567890-=') KEY_ROW[k] = 'numbers';
for (const k of 'qwertyuiop[]\\') KEY_ROW[k] = 'top-row';
for (const k of 'asdfghjkl;\'') KEY_ROW[k] = 'home-row';
for (const k of 'zxcvbnm,./') KEY_ROW[k] = 'bottom-row';
KEY_ROW.space = 'space';

const coachCache = new MemoryCache(1000);
const drillCache = new MemoryCache(500);
const usage = new Map();

const fail = (status, message) => ({ status, body: { success: false, message } });
const isPlainObject = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const finiteIn = (v, min, max) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
const keyLabel = (k) => (k === 'space' ? 'Space' : k.length === 1 && /[a-z]/.test(k) ? k.toUpperCase() : k);

const istDay = (now) => new Date(now + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);

/** Counts one model call for this account; false once today's quota is used. */
function consumeQuota(kind, userId, now = Date.now()) {
  const limit = DAILY_LIMITS[kind];
  const day = istDay(now);
  const key = `${kind}:${userId}`;
  const row = usage.get(key);
  if (!row || row.day !== day) {
    if (usage.size > 20000) usage.clear();
    usage.set(key, { day, count: 1 });
    return true;
  }
  if (row.count >= limit) return false;
  row.count += 1;
  return true;
}

// ── Coach ────────────────────────────────────────────────────────────

/** Strict check of the coach body: enums and bounded numbers only. */
function validateCoachInput(body) {
  const src = isPlainObject(body) ? body : {};
  const allowed = new Set(['track', 'levelId', 'netWpm', 'firstTryAccuracy', 'weakKeys', 'errorKinds']);
  if (Object.keys(src).some((k) => !allowed.has(k))) return { error: 'Unknown field in the request.' };
  const { track, levelId, netWpm, firstTryAccuracy } = src;
  if (!TRACKS.includes(track)) return { error: 'Unknown track.' };
  if (!Number.isInteger(levelId) || levelId < 1 || levelId > TRACK_LEVELS[track]) return { error: 'Unknown level.' };
  if (!finiteIn(netWpm, 0, 250)) return { error: 'netWpm must be a number from 0 to 250.' };
  if (!finiteIn(firstTryAccuracy, 0, 100)) return { error: 'firstTryAccuracy must be a number from 0 to 100.' };
  const weakKeys = src.weakKeys === undefined ? [] : src.weakKeys;
  if (!Array.isArray(weakKeys) || weakKeys.length > 5 || weakKeys.some((k) => typeof k !== 'string' || !Object.prototype.hasOwnProperty.call(FINGER_OF, k))) {
    return { error: 'weakKeys must be up to 5 US key ids (single lowercase keys or "space").' };
  }
  const kinds = src.errorKinds === undefined ? {} : src.errorKinds;
  if (!isPlainObject(kinds)) return { error: 'errorKinds must be an object of counts.' };
  const errorKinds = {};
  for (const [kind, count] of Object.entries(kinds)) {
    if (!ERROR_KINDS.includes(kind)) return { error: `Unknown error kind "${String(kind).slice(0, 20)}".` };
    if (!Number.isInteger(count) || count < 0 || count > 10000) return { error: 'Error counts must be whole numbers from 0 to 10000.' };
    errorKinds[kind] = count;
  }
  return { value: { track, levelId, netWpm, firstTryAccuracy, weakKeys: [...new Set(weakKeys)], errorKinds } };
}

/** The rounded facts the prompt, the template and the cache key all use. */
function coachFacts(input) {
  const topErrors = Object.entries(input.errorKinds)
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 2)
    .map(([kind]) => kind);
  return {
    track: input.track,
    levelId: input.levelId,
    wpm: Math.round(input.netWpm / 2) * 2,
    accuracy: Math.min(100, Math.floor(input.firstTryAccuracy)),
    weakKeys: input.weakKeys.slice().sort(),
    topErrors
  };
}

const factsKey = (f) => [f.track, f.levelId, f.wpm, f.accuracy, f.weakKeys.join(''), f.topErrors.join('+')].join('|');

/** Two or three tips that fit the facts, best first; deterministic. */
function pickTips(facts, max = 3) {
  const wanted = [];
  if (facts.accuracy < 92) wanted.push('accuracy');
  wanted.push(...facts.topErrors);
  if (facts.track === 'hindi-remington' || facts.track === 'hindi-inscript') wanted.push(facts.track);
  for (const k of facts.weakKeys) {
    if (KEY_ROW[k]) wanted.push(KEY_ROW[k]);
    if (/little/.test(FINGER_OF[k] || '')) wanted.push('pinky');
  }
  if (facts.accuracy >= 96) wanted.push('speed');
  wanted.push('rhythm', 'habit');
  const picked = [];
  for (const tag of wanted) {
    const tip = TYPING_COACH_TIPS.find((t) => t.tags.includes(tag) && !picked.includes(t)
      // Hindi layout tips only for their own track.
      && (!t.tags.includes('hindi') || facts.track !== 'english')
      && (!t.tags.includes('hindi-remington') || facts.track === 'hindi-remington')
      && (!t.tags.includes('hindi-inscript') || facts.track === 'hindi-inscript'));
    if (tip) picked.push(tip);
    if (picked.length >= max) break;
  }
  return picked;
}

const trackName = (track) => ({ english: 'English', 'hindi-remington': 'Hindi (Remington GAIL)', 'hindi-inscript': 'Hindi (Inscript)' }[track]);
const weakKeyText = (keys) => keys.map((k) => `${keyLabel(k)} (${FINGER_OF[k]})`).join(', ');

/** The no-AI answer: 2–3 sentences from the same facts. */
function templateTip(facts) {
  const sentences = [];
  if (facts.accuracy < 90) {
    sentences.push(`At ${facts.accuracy}% first-try accuracy, slow down a little so that most keys are right the first time.`);
  } else if (facts.accuracy < 97) {
    sentences.push(`${facts.wpm} WPM at ${facts.accuracy}% first-try accuracy is a good base; a little more care will lift your accuracy.`);
  } else {
    sentences.push(`${facts.accuracy}% first-try accuracy at ${facts.wpm} WPM is clean typing, so you can now raise your pace gently.`);
  }
  if (facts.weakKeys.length) {
    sentences.push(`Give extra care to ${weakKeyText(facts.weakKeys.slice(0, 3))}.`);
  } else if (facts.topErrors.length) {
    sentences.push(`Your most common slips were ${facts.topErrors.map((k) => ERROR_KIND_LABEL[k]).join(' and ')}.`);
  }
  const [tip] = pickTips(facts, 1);
  if (tip) sentences.push(tip.en);
  return sentences.slice(0, 3).join(' ');
}

function coachMessages(facts) {
  const tips = pickTips(facts, 3);
  const lines = [
    `Track: ${trackName(facts.track)} typing, level ${facts.levelId}.`,
    `Net speed: about ${facts.wpm} WPM. First-try accuracy: ${facts.accuracy}%.`,
    facts.weakKeys.length ? `Weakest keys (US keyboard key and the finger that should press it): ${weakKeyText(facts.weakKeys)}.` : 'No clearly weak keys yet.',
    facts.topErrors.length ? `Most common mistakes: ${facts.topErrors.map((k) => ERROR_KIND_LABEL[k]).join(', ')}.` : 'No common mistake type.',
    'Technique tips you may use (rephrase, use at most two):',
    ...tips.map((t) => `- ${t.en}`)
  ];
  return [
    {
      role: 'system',
      content: [
        'You are the friendly typing coach of an online touch-typing course for Indian learners.',
        'Reply with 2 or 3 short sentences of plain, simple English. A few common Hinglish words are fine.',
        'Give practical technique advice based only on the facts given. Use the finger names exactly as given.',
        'Never predict future speed, never promise or guarantee results, exams, jobs or selection, and never invent numbers.',
        'No markdown, no lists, no emojis, no greeting, no sign-off. Start directly with the advice.'
      ].join(' ')
    },
    { role: 'user', content: lines.join('\n') }
  ];
}

const BANNED = /(guarantee|promise|100\s*%|sure to|surely|definitely|will pass|crack|selection|selected|\bjob\b|\brank\b|certif|https?:|www\.|\b(?:will|can) (?:reach|hit|achieve|get to|cross)\b|\bin (?:a|one|two|three|\d+) (?:days?|weeks?|months?)\b)/i;

/** Cleans a model answer into 2–3 plain sentences, or null when it is unusable. */
function cleanCoachText(raw) {
  if (typeof raw !== 'string') return null;
  let text = raw
    .replace(/<think>[\s\S]*?<\/think>/gi, ' ')
    .replace(/<thought>[\s\S]*?<\/thought>/gi, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s*(?:[-*\u2022]|\d+[.)])\s+/gm, '')
    .replace(/[*_#`>~]+/g, '')
    .replace(/[\u2018\u2019]/g, '\'')
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^["']+|["']+$/g, '')
    .replace(/^(?:sure|certainly|okay|ok|here(?:'s| is)[^:]*:)[,!.:\s]+/i, '')
    .replace(/^(?:[-\u2022]|\d+[.)])\s+/, '')
    .trim();
  if (!text || text.length < 25) return null;
  // Latin, Devanagari and ordinary punctuation only (some free models drift into other scripts).
  if (/[^\x20-\x7E\u0900-\u097F\u200C\u200D]/.test(text)) return null;
  if (BANNED.test(text)) return null;
  const sentences = text.match(/[^.!?\u0964]+[.!?\u0964]+/g) || [text];
  let out = '';
  for (const s of sentences.slice(0, 3)) {
    const next = (out ? `${out} ` : '') + s.trim();
    if (next.length > MAX_COACH_CHARS) break;
    out = next;
  }
  if (!out) {
    const cut = text.slice(0, MAX_COACH_CHARS);
    out = `${cut.slice(0, cut.lastIndexOf(' ') > 0 ? cut.lastIndexOf(' ') : cut.length).replace(/[,;:\s]+$/, '')}.`;
  }
  return out.length >= 25 ? out : null;
}

async function coachTip({ userId, body, now = Date.now(), fetchImpl } = {}) {
  const checked = validateCoachInput(body);
  if (checked.error) return fail(400, checked.error);
  const facts = coachFacts(checked.value);
  const key = factsKey(facts);
  const cached = coachCache.get(key);
  if (cached) return { status: 200, body: { success: true, ...cached } };
  const template = { text: templateTip(facts), source: 'template' };
  const apiKey = config.OPENROUTER_API_KEY;
  if (!apiKey) return { status: 200, body: { success: true, ...template } };
  if (!consumeQuota('coach', String(userId), now)) return { status: 200, body: { success: true, ...template, limited: true } };
  const found = await openRouter.firstUseful({
    apiKey,
    models: openRouter.modelsFromEnv(process.env.OPENROUTER_COACH_MODELS),
    messages: coachMessages(facts),
    maxTokens: 220,
    temperature: 0.4,
    maxAnswers: 3,
    budgetMs: COACH_BUDGET_MS,
    fetchImpl,
    accept: cleanCoachText
  });
  const answer = found ? { text: found.result, source: 'ai' } : template;
  // Templates are cheap to rebuild; only model answers are worth caching.
  if (found) coachCache.set(key, answer, CACHE_TTL_SECONDS);
  return { status: 200, body: { success: true, ...answer } };
}

// ── Drill text ───────────────────────────────────────────────────────

const DEVANAGARI = /^[\u0900-\u097F\u200C\u200D]$/;
const HINDI_EXTRA = new Set([',', '.', '?', '!', '-']);
const isHindiTrack = (track) => track === 'hindi-remington' || track === 'hindi-inscript';

function validateDrillInput(body) {
  const src = isPlainObject(body) ? body : {};
  if (Object.keys(src).some((k) => !['track', 'keys', 'allowed'].includes(k))) return { error: 'Unknown field in the request.' };
  const { track, keys, allowed } = src;
  if (!TRACKS.includes(track)) return { error: 'Unknown track.' };
  if (typeof allowed !== 'string') return { error: 'allowed must be a string of characters.' };
  const chars = [...new Set(Array.from(allowed).filter((c) => c !== ' '))];
  if (!chars.length || Array.from(allowed).length > 120) return { error: 'allowed must hold 1 to 120 characters.' };
  const hindi = isHindiTrack(track);
  const okChar = (c) => (hindi ? DEVANAGARI.test(c) || HINDI_EXTRA.has(c) : /^[\x21-\x7E]$/.test(c));
  if (!chars.every(okChar)) return { error: hindi ? 'allowed must be Devanagari characters.' : 'allowed must be printable US keyboard characters.' };
  const set = new Set(chars);
  if (!Array.isArray(keys) || keys.length < 1 || keys.length > 4) return { error: 'keys must list 1 to 4 focus keys.' };
  const focus = [];
  for (const k of keys) {
    if (typeof k !== 'string' || Array.from(k).length !== 1 || k === ' ') return { error: 'Each focus key must be one character.' };
    const inSet = set.has(k) || (!hindi && (set.has(k.toLowerCase()) || set.has(k.toUpperCase())));
    if (!inSet) return { error: 'Each focus key must be one of the allowed characters.' };
    if (!focus.includes(k)) focus.push(k);
  }
  return { value: { track, keys: focus, chars: chars.sort() } };
}

function drillMessages(input, attempt) {
  const hindi = isHindiTrack(input.track);
  const hasUpper = input.chars.some((c) => /[A-Z]/.test(c));
  const lines = [
    `Write one paragraph of 40 to 60 words for ${hindi ? 'Hindi typing practice, in Hindi words written in Devanagari' : 'English typing practice'}.`,
    `Use ONLY these characters, plus spaces between words: ${input.chars.join(' ')}`,
    'A word with any other character is not allowed. Do not use digits, quotes or line breaks unless they are in that list.',
    `At least half of the words must contain one of these focus characters: ${input.keys.join(' ')}`,
    hindi ? 'Use real, common Hindi words; repeating words is fine.' : `Use real, common English words${hasUpper ? '' : ' in lowercase'}; repeating words is fine.`
  ];
  if (attempt > 0) lines.push('Be strict: check every single letter of every word against the list. Short words are fine.');
  return [
    { role: 'system', content: 'You write short practice paragraphs for a typing course. Output only the paragraph as plain text: no title, no quotes, no list, no markdown, no explanation.' },
    { role: 'user', content: lines.join('\n') }
  ];
}

/** Checks (and lightly repairs) a drill paragraph; the text or null. */
function cleanDrillText(raw, input) {
  if (typeof raw !== 'string') return null;
  const hindi = isHindiTrack(input.track);
  const set = new Set(input.chars);
  const stripped = raw
    .replace(/<think>[\s\S]*?<\/think>/gi, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_#`]+/g, '');
  // The longest line is the paragraph; a preamble or note is dropped.
  let text = stripped.split(/\r?\n/).map((l) => l.trim()).sort((a, b) => b.length - a.length)[0] || '';
  text = text.replace(/^["'\u201C\u2018]+|["'\u201D\u2019]+$/g, '');
  if (!hindi && !input.chars.some((c) => /[A-Z]/.test(c))) text = text.toLowerCase();
  // Sentence punctuation that is not in the set is dropped rather than failing the text.
  text = Array.from(text).map((c) => {
    if (c === ' ' || set.has(c)) return c;
    if (/[.,!?;:"'()\u2018\u2019\u201C\u201D\u0964\u0965]/.test(c)) return '';
    if (/[-\u2013\u2014]/.test(c)) return ' ';
    return c;
  }).join('').replace(/\s+/g, ' ').trim();
  if (!text) return null;
  if (!Array.from(text).every((c) => c === ' ' || set.has(c))) return null;
  const words = text.split(' ');
  if (words.length < 25 || words.length > 80) return null;
  if (new Set(words).size < 5) return null;
  const focus = hindi ? input.keys : input.keys.map((k) => k.toLowerCase());
  const withFocus = words.filter((w) => {
    const word = hindi ? w : w.toLowerCase();
    return focus.some((k) => word.includes(k));
  }).length;
  if (withFocus / words.length < 0.3) return null;
  return text;
}

async function drillText({ userId, body, now = Date.now(), fetchImpl } = {}) {
  const checked = validateDrillInput(body);
  if (checked.error) return fail(400, checked.error);
  const input = checked.value;
  const key = `${input.track}|${input.keys.slice().sort().join('')}|${input.chars.join('')}`;
  const cached = drillCache.get(key);
  if (cached) return { status: 200, body: { success: true, text: cached, source: 'ai' } };
  const apiKey = config.OPENROUTER_API_KEY;
  if (!apiKey) return { status: 200, body: { success: true, text: null } };
  if (!consumeQuota('drill', String(userId), now)) return { status: 200, body: { success: true, text: null, limited: true } };
  const found = await openRouter.firstUseful({
    apiKey,
    models: openRouter.modelsFromEnv(process.env.OPENROUTER_COACH_MODELS),
    messages: (model, attempt) => drillMessages(input, attempt),
    maxTokens: 400,
    temperature: 0.7,
    // One answer and one retry with the next model.
    maxAnswers: 2,
    budgetMs: DRILL_BUDGET_MS,
    fetchImpl,
    accept: (content) => cleanDrillText(content, input)
  });
  if (!found) return { status: 200, body: { success: true, text: null } };
  drillCache.set(key, found.result, CACHE_TTL_SECONDS);
  return { status: 200, body: { success: true, text: found.result, source: 'ai' } };
}

/** Test hook: forget cached answers and today's counts. */
function resetCoachState() {
  coachCache.clear();
  drillCache.clear();
  usage.clear();
}

module.exports = {
  COURSE_ID,
  ERROR_KINDS,
  DAILY_LIMITS,
  validateCoachInput,
  coachFacts,
  pickTips,
  templateTip,
  coachMessages,
  cleanCoachText,
  coachTip,
  validateDrillInput,
  drillMessages,
  cleanDrillText,
  drillText,
  consumeQuota,
  resetCoachState
};
