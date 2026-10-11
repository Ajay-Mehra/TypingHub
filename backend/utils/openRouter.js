/**
 * Shared OpenRouter client (free models only).
 *
 * Used by Create Test's passage generator (controllers/aiController.js) and
 * the Complete Typing Course coach (utils/courseCoach.js). One request goes to
 * one model; firstUseful walks the model list until an answer is accepted.
 *
 * Behaviour Create Test depends on (tests/ai_openrouter.test.js pins it):
 *  - the request body is { model, messages, max_tokens, temperature, top_p }
 *    with only the options given, and the TypingHub referer/title headers;
 *  - each request is aborted after AI_TIMEOUT_MS (default 6000 ms) until its
 *    response headers arrive;
 *  - a non-2xx answer, a thrown error or an empty message yields null, and the
 *    caller moves on to the next model.
 */
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

// 100% free instruct models (clean direct output without thinking preambles).
const FREE_MODELS = [
  'google/gemini-2.0-flash-exp:free',
  'deepseek/deepseek-chat:free',
  'meta-llama/llama-3.2-3b-instruct:free',
  'mistralai/mistral-7b-instruct:free',
  'qwen/qwen-2.5-coder-32b-instruct:free',
  'meta-llama/llama-3.2-1b-instruct:free',
  'openrouter/free'
];

const defaultTimeoutMs = () => Number(process.env.AI_TIMEOUT_MS || 6000);

/** Model list from a comma-separated env value, else the free list. Only ':free' or 'openrouter/free' ids are allowed. */
function modelsFromEnv(value) {
  const list = String(value || '')
    .split(',')
    .map((m) => m.trim())
    .filter((m) => /^[\w.-]+\/[\w.:-]+$/.test(m) && (m.endsWith(':free') || m === 'openrouter/free'));
  return list.length ? list : FREE_MODELS.slice();
}

/**
 * One chat completion. Resolves the message content (raw, untrimmed) or null
 * on any failure. Never rejects.
 */
async function chatCompletion({ apiKey, model, messages, maxTokens, temperature, topP, timeoutMs, fetchImpl }) {
  if (!apiKey || !model) return null;
  const doFetch = fetchImpl || global.fetch;
  if (typeof doFetch !== 'function') return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), Number.isFinite(timeoutMs) ? timeoutMs : defaultTimeoutMs());
  try {
    const body = { model, messages };
    if (maxTokens !== undefined) body.max_tokens = maxTokens;
    if (temperature !== undefined) body.temperature = temperature;
    if (topP !== undefined) body.top_p = topP;
    const response = await doFetch(OPENROUTER_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://typinghub.in',
        'X-Title': 'TypingHub'
      },
      body: JSON.stringify(body)
    });
    clearTimeout(timeout);
    if (!response || !response.ok) return null;
    const data = await response.json();
    const content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    return typeof content === 'string' && content ? content : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Asks the models in order until `accept(content, model)` returns a non-null
 * value; resolves { result, model } or null.
 *  - maxAnswers: how many answers may be rejected by accept() before giving
 *    up (failed requests do not count); default: no limit.
 *  - budgetMs: total wall-clock budget; each request's timeout is cut to what
 *    is left. Default: no budget (each request gets its own timeout).
 * `messages` may be a function of the model (to vary a retry).
 */
async function firstUseful({ apiKey, models = FREE_MODELS, messages, accept, maxAnswers = Infinity, budgetMs, timeoutMs, fetchImpl, ...options }) {
  if (!apiKey) return null;
  const started = Date.now();
  let answers = 0;
  for (const model of models) {
    let perRequest = Number.isFinite(timeoutMs) ? timeoutMs : defaultTimeoutMs();
    if (Number.isFinite(budgetMs)) {
      const left = budgetMs - (Date.now() - started);
      if (left < 300) break;
      perRequest = Math.min(perRequest, left);
    }
    try {
      const content = await chatCompletion({
        ...options,
        apiKey,
        model,
        messages: typeof messages === 'function' ? messages(model, answers) : messages,
        timeoutMs: perRequest,
        fetchImpl
      });
      if (content === null) continue;
      answers += 1;
      const result = accept(content, model);
      if (result !== null && result !== undefined && result !== false) return { result, model };
    } catch {
      // accept() threw: treat as a rejected answer.
    }
    if (answers >= maxAnswers) break;
  }
  return null;
}

module.exports = {
  OPENROUTER_URL,
  FREE_MODELS,
  modelsFromEnv,
  chatCompletion,
  firstUseful,
  defaultTimeoutMs
};
