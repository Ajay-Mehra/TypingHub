// Offline tests for Complete Typing Course v2 on the server: progress v2
// fields (tracks, practice days, settings), the AI coach and drill endpoints,
// and re-issuing the course certificate on a better Level 30 pass. Models and
// fetch are stubbed; nothing connects to MongoDB or OpenRouter.
require('./testConfigPlaceholders');

const config = require('../config');
const Course = require('../models/Course');
const User = require('../models/User');
const Certificate = require('../models/Certificate');
const CourseLevelAttempt = require('../models/CourseLevelAttempt');
const CourseProgress = require('../models/CourseProgress');
const progress = require('../utils/courseProgress');
const coach = require('../utils/courseCoach');
const courseCertificate = require('../utils/courseCertificate');
const levelAttempts = require('../utils/courseLevelAttempts');
const { TYPING_COACH_TIPS } = require('../data/typingCoachTips');
const { generateCourseCertificate, verifyCertificate } = require('../controllers/certificateController');

const q = (value) => {
  const chain = {
    sort: () => chain,
    limit: () => chain,
    select: () => chain,
    lean: () => chain,
    then: (ok, bad) => Promise.resolve(typeof value === 'function' ? value() : value).then(ok, bad)
  };
  return chain;
};

const makeRes = () => {
  const res = { statusCode: 200, body: null };
  res.headers = {};
  res.setHeader = (key, value) => { res.headers[key] = value; };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => { res.body = body; return res; };
  return res;
};

const answer = (content) => ({ ok: true, status: 200, json: async () => ({ choices: [{ message: { content } }] }) });

function progressTests(assert) {
  const NOW = Date.UTC(2026, 9, 11, 12);
  assert(progress.TRACK_LEVELS.english === 30 && progress.TRACK_LEVELS['hindi-remington'] === 20 && progress.TRACK_LEVELS['hindi-inscript'] === 16,
    'Track level counts are exported (30 / 20 / 16)');

  const clean = progress.sanitizeProgress({
    completedLevels: [1, 2],
    tracks: {
      english: { completedLevels: [3, 31], stars: { 1: 3, 2: 9, 40: 2, x: 1 }, best: { 1: { wpm: 999, acc: 101 }, 2: { wpm: -5, acc: 'a' } }, keyStats: { f: { hits: 20, errors: 50, totalMs: 1e9 }, '.': { hits: 5, errors: 1, totalMs: 900 }, toolong: { hits: 9 }, constructor: { hits: 3 } } },
      'hindi-remington': { completedLevels: [1, 20, 21], stars: { 20: 2 } },
      'hindi-inscript': { completedLevels: [16, 17] },
      klingon: { completedLevels: [1] }
    },
    practiceDays: ['2026-10-10', '2026-10-10', '2026-02-30', 'yesterday', '2019-01-01', '2026-10-12', '2026-12-25'],
    practiceMsByDay: { '2026-10-10': 99 * 3600000, '2026-10-09': 1200.6, bad: 5, '2026-10-08': -4 },
    dailyGoalMinutes: 25,
    targetExam: '  SSC CHSL (2026) <script> ',
    settingsAt: NOW + 10 * 86400000
  }, { now: NOW });
  const en = clean.tracks.english;
  assert(clean.completedLevels.join() === '1,2,3' && en.completedLevels.join() === '1,2,3',
    'English legacy completedLevels and tracks.english mirror each other, within 30 levels');
  assert(en.stars['1'] === 3 && en.stars['2'] === 3 && !en.stars['40'] && !en.stars.x && en.best['1'].wpm === 250 && en.best['1'].acc === 100 && !en.best['2'],
    'Stars are 0–3 per real level id and best speed/accuracy are bounded');
  assert(en.keyStats.f.hits === 20 && en.keyStats.f.errors === 20 && en.keyStats.f.totalMs === 40000 && en.keyStats['.'].hits === 5
    && !en.keyStats.toolong && !Object.prototype.hasOwnProperty.call(en.keyStats, 'constructor'),
  'Key stats keep valid key ids only, with errors ≤ hits and time ≤ 2 s a hit');
  assert(clean.tracks['hindi-remington'].completedLevels.join() === '1,20' && clean.tracks['hindi-inscript'].completedLevels.join() === '16' && !clean.tracks.klingon,
    'Hindi tracks keep levels within 20 and 16; unknown tracks are dropped');
  assert(clean.practiceDays.join() === '2026-10-10,2026-10-12', 'Practice days are real dates, unique, not before 2020 and not in the future');
  assert(clean.practiceMsByDay['2026-10-10'] === 6 * 3600000 && clean.practiceMsByDay['2026-10-09'] === 1201 && Object.keys(clean.practiceMsByDay).length === 2,
    'Practice time per day is capped at 6 hours and only for real days');
  assert(clean.dailyGoalMinutes === null && clean.targetExam === 'ssc-chsl-2026-script' && clean.settingsAt === NOW + 86400000,
    'The daily goal must be 10/15/20/30, the target exam becomes a short slug and settingsAt cannot be far in the future');

  const manyKeys = {};
  for (let i = 33; i < 127; i += 1) manyKeys[String.fromCharCode(i)] = { hits: i, errors: 0, totalMs: 0 };
  const bounded = progress.sanitizeProgress({ tracks: { english: { keyStats: manyKeys } } }, { now: NOW });
  assert(Object.keys(bounded.tracks.english.keyStats).length === progress.MAX_KEY_STATS && bounded.tracks.english.keyStats['~'] && !bounded.tracks.english.keyStats['!'],
    'At most 80 keys are kept per track, the most practised ones');
  const days = Array.from({ length: 450 }, (_, i) => new Date(Date.UTC(2025, 0, 1) + i * 86400000).toISOString().slice(0, 10));
  const msDays = Object.fromEntries(days.map((d) => [d, 60000]));
  const longRun = progress.sanitizeProgress({ practiceDays: days, practiceMsByDay: msDays }, { now: NOW });
  assert(longRun.practiceDays.length === 400 && longRun.practiceDays[399] === days[449] && Object.keys(longRun.practiceMsByDay).length === 120,
    'The newest 400 practice days and 120 days of practice time are kept');

  // Merge rules.
  const stored = progress.sanitizeProgress({
    completedLevels: [1, 2, 3],
    tracks: { english: { stars: { 1: 3, 2: 1 }, best: { 1: { wpm: 30, acc: 99 } }, keyStats: { f: { hits: 100, errors: 5, totalMs: 20000 }, j: { hits: 10, errors: 1, totalMs: 2000 } } } },
    practiceDays: ['2026-10-01', '2026-10-02'],
    practiceMsByDay: { '2026-10-01': 600000, '2026-10-02': 300000 },
    dailyGoalMinutes: 30,
    targetExam: 'ssc-chsl',
    settingsAt: 5000
  }, { now: NOW });
  const upload = progress.sanitizeProgress({
    completedLevels: [4],
    tracks: {
      english: { stars: { 1: 2, 2: 2 }, best: { 1: { wpm: 35, acc: 95 } }, keyStats: { f: { hits: 40, errors: 0, totalMs: 4000 }, j: { hits: 60, errors: 30, totalMs: 9000 } } },
      'hindi-inscript': { completedLevels: Array.from({ length: 16 }, (_, i) => i + 1), stars: { 16: 3 } }
    },
    practiceDays: ['2026-10-02', '2026-10-03'],
    practiceMsByDay: { '2026-10-02': 200000, '2026-10-03': 100000 },
    dailyGoalMinutes: 15,
    settingsAt: 0
  }, { now: NOW });
  let merged = progress.mergeProgress(stored, upload, { now: NOW });
  const men = merged.tracks.english;
  assert(merged.completedLevels.join() === '1,2,3,4' && men.completedLevels.join() === '1,2,3,4', 'Merging joins English levels in both the legacy field and the track');
  assert(men.stars['1'] === 3 && men.stars['2'] === 2 && men.best['1'].wpm === 35 && men.best['1'].acc === 99, 'Merging keeps the best stars and the best speed and accuracy per level');
  assert(men.keyStats.f.hits === 100 && men.keyStats.f.errors === 5 && men.keyStats.j.hits === 60 && men.keyStats.j.errors === 30,
    'Merging keeps, per key, the side with more hits');
  assert(merged.tracks['hindi-inscript'].completedLevels.length === 16 && merged.tracks['hindi-inscript'].stars['16'] === 3,
    'Finishing every level of a Hindi track is recorded');
  assert(merged.practiceDays.join() === '2026-10-01,2026-10-02,2026-10-03' && merged.practiceMsByDay['2026-10-02'] === 300000 && merged.practiceMsByDay['2026-10-03'] === 100000,
    'Merging joins practice days and keeps the larger practice time per day');
  assert(merged.dailyGoalMinutes === 30 && merged.targetExam === 'ssc-chsl' && merged.settingsAt === 5000,
    'An upload that never changed its settings does not overwrite the stored daily goal or exam');
  merged = progress.mergeProgress(stored, { ...upload, dailyGoalMinutes: 10, targetExam: 'rrb-ntpc', settingsAt: 6000 }, { now: NOW });
  assert(merged.dailyGoalMinutes === 10 && merged.targetExam === 'rrb-ntpc' && merged.settingsAt === 6000, 'Settings changed later win the merge');
  merged = progress.mergeProgress({ ...stored, dailyGoalMinutes: null, targetExam: null }, { ...upload, targetExam: 'cpct' }, { now: NOW });
  assert(merged.dailyGoalMinutes === 15 && merged.targetExam === 'cpct', 'The other side fills a setting that is missing');

  // Stored form and client form.
  const storedForm = progress.storedTracks(merged.tracks);
  assert(Array.isArray(storedForm.english.keyStats) && storedForm.english.keyStats.some((r) => r.k === 'f' && r.h === 100 && r.e === 5 && r.ms === 20000),
    'Key stats are stored as rows, since key ids like "." are not safe field names');
  const client = progress.toClient({ completedLevels: [1, 30], tracks: { ...storedForm, english: { ...storedForm.english, completedLevels: [2] } }, practiceDays: merged.practiceDays, practiceMsByDay: merged.practiceMsByDay, dailyGoalMinutes: 15 }, { now: NOW });
  assert(client.completedLevels.join() === '1,2,30' && client.tracks.english.completedLevels.join() === '1,2,30' && client.tracks.english.keyStats.f.hits === 100
    && client.tracks['hindi-inscript'].completedLevels.length === 16 && client.dailyGoalMinutes === 15 && client.targetExam === null && client.overallProgress === 10,
  'The client copy has the v2 fields with key stats as objects, and English mirrors the legacy levels');
  const empty = progress.toClient(null);
  assert(empty.tracks.english && empty.tracks.english.completedLevels.length === 0 && Array.isArray(empty.practiceDays) && empty.dailyGoalMinutes === null,
    'A learner with no server row gets empty v2 fields');

  // The schema keeps every v2 path (Mixed paths are not cast away).
  const doc = new CourseProgress({ user: '64b000000000000000000001', courseId: 'complete-typing-course', tracks: storedForm, practiceDays: ['2026-10-01'], practiceMsByDay: { '2026-10-01': 5 }, dailyGoalMinutes: 20, targetExam: 'ssc-cgl', settingsAt: 7 }).toObject();
  assert(doc.tracks.english.keyStats.length >= 2 && doc.practiceDays[0] === '2026-10-01' && doc.practiceMsByDay['2026-10-01'] === 5 && doc.dailyGoalMinutes === 20 && doc.targetExam === 'ssc-cgl' && doc.settingsAt === 7,
    'The CourseProgress schema stores the v2 fields');
}

async function saveProgressTests(assert) {
  const store = new Map();
  const saved = [[CourseProgress, 'findOne', CourseProgress.findOne], [CourseProgress, 'findOneAndUpdate', CourseProgress.findOneAndUpdate]];
  let lastUpdate = null;
  CourseProgress.findOne = (filter) => q(() => store.get(`${filter.user}:${filter.courseId}`) || null);
  CourseProgress.findOneAndUpdate = (filter, update) => q(() => {
    lastUpdate = update;
    const key = `${filter.user}:${filter.courseId}`;
    const doc = store.get(key) || { user: filter.user, courseId: filter.courseId, completedLevels: [], history: {} };
    for (const [k, v] of Object.entries(update.$set || {})) doc[k] = v;
    for (const [k, v] of Object.entries(update.$max || {})) doc[k] = Math.max(doc[k] || 0, v);
    for (const [k, v] of Object.entries(update.$addToSet || {})) doc[k] = [...new Set([...(doc[k] || []), ...(v.$each || [v])])];
    store.set(key, doc);
    return doc;
  });
  try {
    const now = Date.UTC(2026, 9, 11, 12);
    let r = await progress.saveProgress({ userId: 'u9', courseId: 'complete-typing-course', now, body: { progress: {
      completedLevels: [1], tracks: { english: { keyStats: { '.': { hits: 3, errors: 1, totalMs: 600 } } }, 'hindi-remington': { completedLevels: [1, 2] } },
      practiceDays: ['2026-10-11'], practiceMsByDay: { '2026-10-11': 60000 }, dailyGoalMinutes: 20, settingsAt: now - 1000
    } } });
    assert(r.status === 200 && r.body.progress.tracks['hindi-remington'].completedLevels.join() === '1,2' && r.body.progress.tracks.english.keyStats['.'].hits === 3
      && r.body.progress.practiceDays[0] === '2026-10-11' && r.body.progress.dailyGoalMinutes === 20,
    'A v2 upload is saved and returned');
    assert(Array.isArray(lastUpdate.$set.tracks.english.keyStats) && lastUpdate.$set.tracks.english.keyStats[0].k === '.', 'The database update stores key stats as rows');
    r = await progress.saveProgress({ userId: 'u9', courseId: 'complete-typing-course', now, body: { progress: { completedLevels: [], tracks: { 'hindi-remington': { completedLevels: [3] } }, dailyGoalMinutes: 15 } } });
    assert(r.body.progress.tracks['hindi-remington'].completedLevels.join() === '1,2,3' && r.body.progress.dailyGoalMinutes === 20 && r.body.progress.completedLevels.join() === '1'
      && r.body.progress.tracks.english.keyStats['.'].hits === 3,
    'A second device adds Hindi levels without undoing anything, and its default goal does not replace the chosen one');
  } finally {
    for (const [obj, key, fn] of saved) obj[key] = fn;
  }
}

async function coachTests(assert) {
  coach.resetCoachState();
  const savedFetch = global.fetch;
  const savedKey = config.OPENROUTER_API_KEY;
  const calls = [];
  let script = [];
  global.fetch = async (url, init) => {
    calls.push(JSON.parse(init.body));
    const next = script.shift();
    return next || { ok: false, status: 503, json: async () => ({}) };
  };
  config.OPENROUTER_API_KEY = 'test-key';
  const base = { track: 'english', levelId: 6, netWpm: 23.4, firstTryAccuracy: 93.6, weakKeys: ['r', 'u'], errorKinds: { wrong: 4, extra: 1, space: 0 } };
  try {
    assert(TYPING_COACH_TIPS.length >= 40 && TYPING_COACH_TIPS.every((t) => t.id && t.en && t.hi && t.tags.length && t.en.length <= 200),
      'The coach tip bank has about 40 short tips, each in English and Hindi');
    assert(new Set(TYPING_COACH_TIPS.map((t) => t.id)).size === TYPING_COACH_TIPS.length, 'Tip ids are unique');

    // Strict validation.
    const bad = [
      { ...base, track: 'french' }, { ...base, levelId: 31 }, { ...base, track: 'hindi-inscript', levelId: 17 }, { ...base, levelId: '6' },
      { ...base, netWpm: '50' }, { ...base, netWpm: 900 }, { ...base, firstTryAccuracy: -1 }, { ...base, weakKeys: ['R'] },
      { ...base, weakKeys: ['constructor'] }, { ...base, weakKeys: ['a', 'b', 'c', 'd', 'e', 'f'] }, { ...base, errorKinds: { typo: 1 } },
      { ...base, errorKinds: { wrong: 1.5 } }, { ...base, typedText: 'my secret passage' }, { ...base, name: 'Asha' }
    ];
    assert(bad.every((b) => coach.validateCoachInput(b).error), 'The coach accepts only known tracks, levels, bounded numbers, US key ids and error kinds');
    let r = await coach.coachTip({ userId: 'u1', body: { ...base, typedText: 'x' } });
    assert(r.status === 400 && calls.length === 0, 'A coach request carrying typed text is refused before any model call');

    // Template, built from the facts.
    const facts = coach.coachFacts(coach.validateCoachInput(base).value);
    assert(facts.wpm === 24 && facts.accuracy === 93 && facts.topErrors.join() === 'wrong,extra', 'Coach facts are rounded and keep the two most common error kinds');
    const tpl = coach.templateTip(facts);
    assert(/24 WPM at 93%/.test(tpl) && /R \(left index finger\), U \(right index finger\)/.test(tpl) && tpl.split(/[.!?] /).length <= 3,
      'The template names the numbers and the right finger for each weak key');
    const hindiTips = coach.pickTips(coach.coachFacts(coach.validateCoachInput({ ...base, track: 'hindi-remington', levelId: 3 }).value));
    const englishTips = coach.pickTips(facts);
    assert(hindiTips.some((t) => t.tags.includes('hindi-remington')) && !hindiTips.some((t) => t.tags.includes('hindi-inscript')) && !englishTips.some((t) => t.tags.includes('hindi')),
      'Hindi layout tips are picked only for their own track');

    // AI path: prompt carries only the facts.
    calls.length = 0;
    script = [answer('**Great effort!** Keep your index fingers on F and J and reach up for R and U with one finger only. Slow down slightly on those keys so they land right the first time.')];
    r = await coach.coachTip({ userId: 'u1', body: base });
    const prompt = calls[0].messages.map((m) => m.content).join('\n');
    assert(r.status === 200 && r.body.source === 'ai' && !/\*/.test(r.body.text) && /^Great effort!/.test(r.body.text),
      'A model answer is returned as plain text with markdown removed');
    assert(/about 24 WPM/.test(prompt) && /93%/.test(prompt) && /R \(left index finger\)/.test(prompt) && !/23\.4|93\.6/.test(prompt) && calls[0].max_tokens === 220,
      'The coach prompt holds only the rounded facts and finger names');
    calls.length = 0;
    r = await coach.coachTip({ userId: 'u2', body: { ...base, netWpm: 24.2, firstTryAccuracy: 93.1 } });
    assert(r.body.source === 'ai' && calls.length === 0, 'Coach answers are cached by the rounded inputs');

    // Unusable answers fall back to the template.
    calls.length = 0;
    script = [answer('You will definitely pass SSC CHSL in two weeks, guaranteed!'), answer('ok'), answer('这是一个提示，继续练习打字。这是一个提示。')];
    r = await coach.coachTip({ userId: 'u1', body: { ...base, levelId: 7 } });
    assert(r.body.source === 'template' && r.body.text === coach.templateTip(coach.coachFacts({ ...base, levelId: 7 })) && calls.length === 3,
      'Promises, too-short and off-script answers are rejected and the template is returned');
    assert(coach.cleanCoachText('Here is my advice: 1. Keep your wrists level.\n2. Look at the screen. Tap space with your thumb. Extra sentence here.') === 'Keep your wrists level. Look at the screen. Tap space with your thumb.',
      'Coach text is cut to three sentences with list markers removed');
    assert(coach.cleanCoachText('Visit https://example.com for drills and practise daily now.') === null, 'Coach text with links is rejected');
    assert(coach.cleanCoachText('Aap bahut accha kar rahe ho, bas F aur J par ungliyan rakho. धीरे टाइप करें।') !== null, 'Hinglish and Devanagari coach text is allowed');

    // Quota: 40 model calls a day per account, then the template.
    coach.resetCoachState();
    const day = Date.UTC(2026, 9, 11, 6);
    let allowed = 0;
    for (let i = 0; i < 45; i += 1) if (coach.consumeQuota('coach', 'u5', day)) allowed += 1;
    assert(allowed === 40 && coach.consumeQuota('coach', 'u6', day), 'The coach quota is 40 model calls a day per account');
    let drills = 0;
    for (let i = 0; i < 25; i += 1) if (coach.consumeQuota('drill', 'u5', day)) drills += 1;
    assert(drills === 20, 'The drill quota is 20 model calls a day per account');
    calls.length = 0;
    r = await coach.coachTip({ userId: 'u5', body: base, now: day });
    assert(r.body.source === 'template' && r.body.limited === true && calls.length === 0, 'Past the quota the coach answers with the template without a model call');
    assert(coach.consumeQuota('coach', 'u5', day + 86400000), 'The quota starts again the next day');

    config.OPENROUTER_API_KEY = '';
    r = await coach.coachTip({ userId: 'u7', body: { ...base, levelId: 9 } });
    assert(r.status === 200 && r.body.source === 'template', 'Without an API key the coach still answers with the template');
    config.OPENROUTER_API_KEY = 'test-key';

    // Drill text.
    coach.resetCoachState();
    const drill = { track: 'english', keys: ['f', 'j'], allowed: 'asdfjkl;' };
    const badDrill = [
      { ...drill, track: 'x' }, { ...drill, keys: [] }, { ...drill, keys: ['f', 'j', 'd', 'k', 's'] }, { ...drill, keys: ['q'] },
      { ...drill, keys: ['fj'] }, { ...drill, allowed: 'a'.repeat(121) }, { ...drill, allowed: 'asdfjkl;क' }, { ...drill, allowed: 12 },
      { track: 'hindi-inscript', keys: ['क'], allowed: 'कखगabc' }, { ...drill, extra: 1 }
    ];
    assert(badDrill.every((b) => coach.validateDrillInput(b).error), 'The drill accepts only a track, 1–4 focus keys from the set and a bounded character set');
    const good = Array.from({ length: 44 }, (_, i) => ['jak', 'fall', 'lass', 'sad', 'flask', 'ask', 'dad', 'salad', 'fad', 'jaffa', 'all'][i % 11]).join(' ');
    calls.length = 0;
    script = [answer('Here is your paragraph:\n\nJAK QUIT ' + good), answer(`"${good.charAt(0).toUpperCase()}${good.slice(1)}."`)];
    r = await coach.drillText({ userId: 'u1', body: drill });
    assert(r.status === 200 && r.body.text === good && calls.length === 2 && /Be strict/.test(calls[1].messages[1].content),
      'A drill answer with a disallowed letter is retried once with another model; capitals and full stops outside the set are repaired');
    assert(calls[0].messages[1].content.includes('Use ONLY these characters, plus spaces between words: ; a d f j k l s') && /focus characters: f j/.test(calls[0].messages[1].content),
      'The drill prompt lists the allowed characters and the focus keys');
    calls.length = 0;
    r = await coach.drillText({ userId: 'u3', body: { ...drill, allowed: ';lkjfdsa' } });
    assert(r.body.text === good && calls.length === 0, 'Drill texts are cached by track, focus keys and character set');
    calls.length = 0;
    script = [answer('sad sad sad sad sad sad sad sad sad sad sad sad sad sad sad sad sad sad sad sad sad sad sad sad sad sad'), answer('ask a lass')];
    r = await coach.drillText({ userId: 'u1', body: { ...drill, keys: ['k'] } });
    assert(r.status === 200 && r.body.text === null && calls.length === 2, 'Without a valid answer after one retry the drill returns { text: null }');
    const lowDensity = Array.from({ length: 30 }, (_, i) => ['sad', 'lass', 'dad', 'salad', 'flask'][i % 5]).join(' ');
    assert(coach.cleanDrillText(lowDensity, coach.validateDrillInput({ ...drill, keys: ['k'] }).value) === null, 'A drill with too few focus-key words is rejected');
    assert(coach.cleanDrillText(lowDensity, coach.validateDrillInput({ ...drill, keys: ['s'] }).value) === lowDensity, 'A drill with enough focus-key words passes');

    const hindiAllowed = 'कमलघरनतपसदबहरजइउएआािीुेों';
    const hindiWords = ['कमल', 'घर', 'नल', 'जल', 'पत', 'सब', 'दस', 'बस', 'हम', 'तब'];
    const hindiText = Array.from({ length: 40 }, (_, i) => hindiWords[i % hindiWords.length]).join(' ');
    calls.length = 0;
    script = [answer(`${hindiText}।`)];
    r = await coach.drillText({ userId: 'u1', body: { track: 'hindi-remington', keys: ['ल', 'स'], allowed: hindiAllowed } });
    assert(r.body.text === hindiText && /Devanagari/.test(calls[0].messages[1].content), 'Hindi drills ask for Devanagari words and are checked against the Devanagari set');
  } finally {
    global.fetch = savedFetch;
    config.OPENROUTER_API_KEY = savedKey;
    coach.resetCoachState();
  }
}

async function certificateUpgradeTests(assert) {
  const saved = [];
  const stub = (obj, key, fn) => { saved.push([obj, key, obj[key]]); obj[key] = fn; };
  const certs = [];
  const attempts = [{ _id: 'a1', user: 'u1', level: 30, passed: true, netSpeed: 34, accuracy: 97, mistakes: 3, certificateId: null }];
  const course = { _id: 'course1', courseId: 'complete-typing-course', title: 'Complete Typing Course' };
  const buyer = { _id: 'u1', purchasedCourses: ['course1'], courseEntitlements: [] };
  stub(Course, 'findOne', (filter) => q(() => (filter.courseId === course.courseId ? course : null)));
  stub(User, 'findById', () => q(() => buyer));
  stub(CourseLevelAttempt, 'findOne', () => q(() => attempts.filter((a) => a.passed).sort((a, b) => b.netSpeed - a.netSpeed)[0] || null));
  stub(CourseLevelAttempt, 'updateOne', async () => ({}));
  stub(Certificate, 'findOne', async (filter) => certs.find((c) => (filter.$or
    ? filter.$or.some((cond) => (cond.verificationCode && c.verificationCode === cond.verificationCode) || (cond.certificateId && c.certificateId === cond.certificateId))
    : c.userId === filter.userId && c.courseId === filter.courseId)) || null);
  stub(Certificate, 'create', async (row) => { const doc = { _id: `c${certs.length + 1}`, isActive: true, ...row }; certs.push(doc); return doc; });
  stub(Certificate, 'findOneAndUpdate', async (filter, update) => {
    const doc = certs.find((c) => c._id === filter._id && c.typingSpeed === filter.typingSpeed && c.isActive !== false);
    if (!doc) return null;
    Object.assign(doc, update.$set);
    doc.revisions = [...(doc.revisions || []), ...update.$push.revisions.$each].slice(update.$push.revisions.$slice);
    return doc;
  });
  const claim = async (body = {}) => {
    const res = makeRes();
    await generateCourseCertificate({ user: { _id: 'u1' }, body: { userName: 'Asha Verma', fatherName: 'Ravi Verma', courseId: 'complete-typing-course', ...body } }, res);
    return res;
  };
  const verify = async (code) => {
    const res = makeRes();
    await verifyCertificate({ params: { verificationCode: code }, query: { name: 'asha verma' } }, res);
    return res;
  };
  try {
    let res = await claim();
    const first = res.body.certificate;
    assert(res.statusCode === 201 && first.typingSpeed === 34, 'The first course certificate prints the best Level 30 pass');
    res = await claim({ typingSpeed: 99 });
    assert(res.statusCode === 200 && !res.body.upgraded && res.body.certificate.typingSpeed === 34, 'Without a better pass, claiming again returns the same certificate unchanged');

    const issuedAt = certs[0].testDate;
    attempts.push({ _id: 'a2', user: 'u1', level: 30, passed: true, netSpeed: 41, accuracy: 96, mistakes: 4, certificateId: null });
    res = await claim({ userName: 'Someone Else' });
    const second = res.body.certificate;
    assert(res.statusCode === 200 && res.body.upgraded === true && second.typingSpeed === 41 && second.accuracy === 96,
      'A faster server-scored pass re-issues the certificate with the better numbers');
    assert(second.certificateId === first.certificateId && second.verificationCode === first.verificationCode && second.userName === 'Asha Verma' && certs.length === 1,
      'The re-issued certificate keeps its id, verification code and name');
    assert(certs[0].revisions.length === 1 && certs[0].revisions[0].typingSpeed === 34 && certs[0].revisions[0].testDate === issuedAt && certs[0].testDate !== issuedAt,
      'The replaced numbers and issue date are kept as a revision, and the issue date is renewed');
    res = await verify(first.verificationCode);
    assert(res.statusCode === 200 && res.body.certificate.typingSpeed === 41 && res.body.certificate.previousResults.length === 1 && res.body.certificate.previousResults[0].typingSpeed === 34,
      'Verification shows the current numbers and lists the earlier ones, so an older printout still verifies');

    attempts.push({ _id: 'a3', user: 'u1', level: 30, passed: true, netSpeed: 41, accuracy: 100, mistakes: 0, certificateId: null });
    res = await claim();
    assert(!res.body.upgraded && certs[0].revisions.length === 1, 'An equal speed does not re-issue the certificate');

    // Right after a faster pass (courseLevelAttempts.finishAttempt), without a new claim.
    const after = await courseCertificate.upgradeAfterPass({ userId: 'u1', attempt: { _id: 'a5', passed: true, netSpeed: 45, accuracy: 97, mistakes: 2 } });
    assert(after && after.typingSpeed === 45 && certs[0].revisions.length === 2 && certs[0].verificationCode === first.verificationCode,
      'A faster Level 30 pass re-issues an already-claimed certificate straight away');
    assert(await courseCertificate.upgradeAfterPass({ userId: 'u1', attempt: { _id: 'a6', passed: false, netSpeed: 60, accuracy: 80 } }) === null
      && await courseCertificate.upgradeAfterPass({ userId: 'u1', attempt: { _id: 'a7', passed: true, netSpeed: 60, accuracy: 94 } }) === null
      && await courseCertificate.upgradeAfterPass({ userId: 'nobody', attempt: { _id: 'a8', passed: true, netSpeed: 60, accuracy: 99 } }) === null,
    'A failed attempt, an accuracy under 95% or a learner without a certificate changes nothing');
    assert(courseCertificate.COURSE_ID === levelAttempts.COURSE_ID && courseCertificate.LEVEL === levelAttempts.LEVEL && courseCertificate.MIN_ACCURACY === levelAttempts.PASS.minAccuracy,
      'The certificate re-issue rule uses the Level 30 course, level and pass accuracy');
    certs[0].isActive = false;
    attempts.push({ _id: 'a4', user: 'u1', level: 30, passed: true, netSpeed: 50, accuracy: 98, mistakes: 1, certificateId: null });
    res = await claim();
    assert(!res.body.upgraded && certs[0].typingSpeed === 45, 'A revoked certificate is not re-issued');
  } finally {
    for (const [obj, key, fn] of saved.reverse()) obj[key] = fn;
  }
}

function routeTests(assert) {
  const router = require('../routes/courseRoutes');
  const authMiddleware = require('../middleware/authMiddleware');
  const find = (path) => router.stack.find((l) => l.route && l.route.path === path && l.route.methods.post);
  for (const path of ['/:courseId/coach', '/:courseId/drill-text']) {
    const layer = find(path);
    const handles = layer ? layer.route.stack.map((s) => s.handle) : [];
    assert(layer && handles.length === 5 && handles[1] === authMiddleware.verifyUser,
      `POST /api/courses${path} is signed-in, rate limited and gated on course access`);
  }
}

async function runCourseV2Tests(assert) {
  console.log('\n\x1b[33m%s\x1b[0m', '--- Course v2: Progress, AI Coach, Drill Text & Certificate Re-issue ---');
  progressTests(assert);
  await saveProgressTests(assert);
  await coachTests(assert);
  await certificateUpgradeTests(assert);
  routeTests(assert);
}

module.exports = { runCourseV2Tests };
