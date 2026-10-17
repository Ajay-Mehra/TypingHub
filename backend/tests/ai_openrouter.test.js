// Create Test's AI passage endpoint (controllers/aiController.js) and the
// shared OpenRouter helper it uses (utils/openRouter.js). fetch is stubbed;
// nothing leaves the machine. These pin the requests and responses Create
// Test depends on, so the shared helper cannot change them.
require('./testConfigPlaceholders');

const config = require('../config');

const makeRes = () => {
  const res = { statusCode: 200, body: null };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => { res.body = body; return res; };
  return res;
};

const LONG_PASSAGE = Array.from({ length: 220 }, (_, i) => (i % 12 === 11 ? 'records.' : 'public')).join(' ');

const okResponse = (content) => ({
  ok: true,
  status: 200,
  json: async () => ({ choices: [{ message: { content } }] })
});

async function runAiOpenRouterTests(assert) {
  console.log('\n\x1b[33m%s\x1b[0m', '--- Create Test AI Passage & OpenRouter Helper Tests ---');
  const savedFetch = global.fetch;
  const savedKey = config.OPENROUTER_API_KEY;
  const savedTimeout = process.env.AI_TIMEOUT_MS;
  const calls = [];
  let script = [];
  global.fetch = async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    const next = script.shift();
    if (typeof next === 'function') return next(url, init);
    if (next instanceof Error) throw next;
    return next || { ok: false, status: 503, json: async () => ({}) };
  };
  config.OPENROUTER_API_KEY = 'test-openrouter-key';
  delete process.env.AI_TIMEOUT_MS;
  const { generateText } = require('../controllers/aiController');
  const openRouter = require('../utils/openRouter');

  const call = async (body) => {
    const res = makeRes();
    await generateText({ body }, res);
    return res;
  };

  try {
    // 1. First model answers: same request shape, same response.
    calls.length = 0;
    script = [okResponse(`Here is the passage: ${LONG_PASSAGE}\n\nThe end.`)];
    let res = await call({ searchText: 'Indian Railways', textLength: '150-200' });
    const first = calls[0];
    assert(calls.length === 1 && first.url === 'https://openrouter.ai/api/v1/chat/completions' && first.init.method === 'POST',
      'Create Test asks OpenRouter chat completions once when the first model answers');
    assert(first.init.headers.Authorization === 'Bearer test-openrouter-key' && first.init.headers['HTTP-Referer'] === 'https://typinghub.in'
      && first.init.headers['X-Title'] === 'TypingHub' && first.init.headers['Content-Type'] === 'application/json' && first.init.signal,
      'Create Test sends the same headers and an abort signal');
    assert(first.body.model === 'google/gemini-2.0-flash-exp:free' && first.body.max_tokens === 800 && first.body.temperature === 0.5 && first.body.top_p === 0.9,
      'Create Test uses the first free model, token budget, temperature and top_p as before');
    assert(first.body.messages.length === 2 && first.body.messages[0].role === 'system'
      && /professional government typing exam passage generator for TypingHub/.test(first.body.messages[0].content)
      && first.body.messages[1].content === 'Topic: "Indian Railways"\nTarget Length: 150 to 200 words.\nWrite an informative, continuous English passage on this topic suitable for government typing examinations (SSC CGL, CHSL, RRB, High Court).',
    'Create Test keeps its system and user prompts word for word');
    assert(res.statusCode === 200 && res.body.model === 'google/gemini-2.0-flash-exp:free' && res.body.wordCount === 200
      && /^public public/.test(res.body.text) && res.body.text.endsWith('.'),
    'Create Test returns the cleaned passage trimmed to the maximum words, with its word count and model');

    // 2. A failing model is skipped; a thrown error too.
    calls.length = 0;
    script = [{ ok: false, status: 429, json: async () => ({}) }, new Error('network'), okResponse(LONG_PASSAGE)];
    res = await call({ prompt: 'Digital India', textLength: '250-300' });
    assert(calls.length === 3 && calls.map((c) => c.body.model).join() === 'google/gemini-2.0-flash-exp:free,deepseek/deepseek-chat:free,meta-llama/llama-3.2-3b-instruct:free'
      && res.body.model === 'meta-llama/llama-3.2-3b-instruct:free' && calls[0].body.max_tokens === 900,
    'Create Test falls through the free models in the same order');

    // 3. Short answers are not accepted; every model failing gives the built-in passage.
    calls.length = 0;
    script = Array.from({ length: 7 }, () => okResponse('Too short to use.'));
    res = await call({ searchText: 'Space research', textLength: '100-150' });
    assert(calls.length === 7 && res.statusCode === 200 && res.body.model === 'TypingHub Intelligence Engine'
      && /^Space research has emerged/.test(res.body.text) && res.body.wordCount >= 100 && res.body.wordCount <= 151,
    'Create Test falls back to the built-in passage when no model gives a usable one');

    // 4. Validation and configuration errors are unchanged.
    res = await call({});
    assert(res.statusCode === 400 && res.body.message === 'Either prompt or searchText is required', 'Create Test still requires a topic');
    res = await call({ searchText: '"' });
    assert(res.statusCode === 400 && /at least 2 characters/.test(res.body.message), 'Create Test still rejects a one-character topic');
    config.OPENROUTER_API_KEY = '';
    calls.length = 0;
    res = await call({ searchText: 'Banking' });
    assert(res.statusCode === 500 && /OPENROUTER_API_KEY/.test(res.body.message) && calls.length === 0, 'Create Test reports a missing API key without calling out');
    config.OPENROUTER_API_KEY = 'test-openrouter-key';

    // 5. Thinking blocks are removed from model output.
    calls.length = 0;
    script = [okResponse(`<think>plan the passage</think>${LONG_PASSAGE}`)];
    res = await call({ searchText: 'Forests', textLength: '150-200' });
    assert(!/think|plan the passage/.test(res.body.text) && res.body.wordCount === 200, 'Create Test still strips thinking blocks');

    // 6. Hindi: Devanagari prompt and budget, purna viram ending, longer timeout.
    const HINDI_PASSAGE = Array.from({ length: 220 }, (_, i) => (i % 12 === 11 ? 'है।' : 'रेलवे')).join(' ');
    calls.length = 0;
    script = [okResponse(`Here is your passage:\n\n${HINDI_PASSAGE}`)];
    res = await call({ searchText: 'भारतीय रेलवे', textLength: '150-200', language: 'hindi' });
    assert(calls.length === 1 && calls[0].body.max_tokens === 1600
      && /Devanagari/.test(calls[0].body.messages[0].content) && /Hindi \(Devanagari script only\)/.test(calls[0].body.messages[1].content),
    'Create Test asks for a Devanagari passage with a larger token budget in Hindi');
    assert(res.statusCode === 200 && res.body.wordCount <= 200 && !/[A-Za-z]/.test(res.body.text) && res.body.text.endsWith('।'),
      'Create Test returns a Hindi passage without the English preamble, ending with a purna viram');

    // 7. Hindi answers in English, or with numbered words, are refused; the
    // fallback is Hindi and does not weave in an English topic.
    calls.length = 0;
    script = [okResponse(LONG_PASSAGE), okResponse(HINDI_PASSAGE.split(' ').map((w, i) => `${w} ${i + 1}`).join(' '))]
      .concat(Array.from({ length: 5 }, () => okResponse('Too short to use.')));
    res = await call({ searchText: 'Indian Railways', textLength: '100-150', language: 'hindi' });
    assert(res.body.model === 'TypingHub Intelligence Engine' && !/[A-Za-z]/.test(res.body.text)
      && res.body.wordCount >= 100 && res.body.wordCount <= 151,
    'Create Test refuses English or numbered Hindi answers and falls back to a Hindi passage');

    // The helper itself.
    assert(openRouter.FREE_MODELS.length === 7 && openRouter.FREE_MODELS[6] === 'openrouter/free', 'The shared helper keeps the free model list');
    calls.length = 0;
    script = [okResponse('  hello  ')];
    let out = await openRouter.chatCompletion({ apiKey: 'k', model: 'm', messages: [{ role: 'user', content: 'x' }], maxTokens: 50, temperature: 0.2 });
    assert(out === '  hello  ' && calls[0].body.max_tokens === 50 && calls[0].body.temperature === 0.2 && calls[0].body.top_p === undefined,
      'chatCompletion returns the raw content and sends only the options given');
    script = [{ ok: true, status: 200, json: async () => ({ choices: [] }) }];
    out = await openRouter.chatCompletion({ apiKey: 'k', model: 'm', messages: [] });
    assert(out === null, 'chatCompletion gives null for an empty answer');
    out = await openRouter.chatCompletion({ apiKey: '', model: 'm', messages: [] });
    assert(out === null, 'chatCompletion gives null without an API key');

    // A model that never answers is aborted at the timeout.
    let aborted = false;
    script = [(url, init) => new Promise((resolve, reject) => {
      init.signal.addEventListener('abort', () => { aborted = true; reject(new Error('aborted')); });
    })];
    const t0 = Date.now();
    out = await openRouter.chatCompletion({ apiKey: 'k', model: 'm', messages: [], timeoutMs: 30 });
    assert(out === null && aborted && Date.now() - t0 < 1000, 'chatCompletion aborts a request at its timeout');

    // firstUseful: walks models until accept() returns something, within limits.
    calls.length = 0;
    script = [{ ok: false, status: 404, json: async () => ({}) }, okResponse('bad'), okResponse('good one')];
    const found = await openRouter.firstUseful({
      apiKey: 'k', models: ['a', 'b', 'c', 'd'], messages: [], accept: (text) => (text.startsWith('good') ? text.toUpperCase() : null)
    });
    assert(found && found.result === 'GOOD ONE' && found.model === 'c' && calls.length === 3, 'firstUseful returns the first accepted answer and its model');
    calls.length = 0;
    script = [okResponse('bad'), okResponse('bad'), okResponse('good')];
    const limited = await openRouter.firstUseful({ apiKey: 'k', models: ['a', 'b', 'c'], messages: [], maxAnswers: 2, accept: (text) => (text === 'good' ? text : null) });
    assert(limited === null && calls.length === 2, 'firstUseful stops after the allowed number of rejected answers');
  } finally {
    global.fetch = savedFetch;
    config.OPENROUTER_API_KEY = savedKey;
    if (savedTimeout === undefined) delete process.env.AI_TIMEOUT_MS; else process.env.AI_TIMEOUT_MS = savedTimeout;
  }
}

module.exports = { runAiOpenRouterTests };
