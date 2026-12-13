const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isLoopbackOrigin = (targetUrl) => {
  try {
    const { hostname } = new URL(targetUrl);
    return hostname === '127.0.0.1' || hostname === 'localhost';
  } catch {
    return false;
  }
};

const fetchWithTimeout = async (url, ms = 15000, fetchImpl = fetch, bufferBody = false) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const response = await fetchImpl(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal
    });
    // fetch resolves at headers. Keep the same abort signal/deadline through
    // the successful JSON body, otherwise a stalled chunk can hang prerender.
    if (bufferBody && response.ok && response.body) {
      const body = await response.arrayBuffer();
      return new Response(body, { status: response.status, statusText: response.statusText, headers: response.headers });
    }
    return response;
  } finally {
    clearTimeout(timer);
  }
};

/**
 * Fetches a prerender JSON endpoint with retries on transient remote failures.
 * Loopback origins fail fast (single short attempt); remote origins retry on
 * timeout/network errors, HTTP 429, and 5xx while returning 401/403/404 as-is.
 */
const fetchJsonEndpoint = async (url, label = 'resource', options = {}) => {
  const fetchImpl = options.fetchImpl || fetch;
  const retryDelayMs = typeof options.retryDelayMs === 'number' ? options.retryDelayMs : 750;
  const local = isLoopbackOrigin(url);
  const attempts = local ? 1 : (options.remoteAttempts || 3);
  const timeoutMs = local ? (options.localTimeoutMs || 4000) : (options.remoteTimeoutMs || 15000);
  let lastResponse = null;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetchWithTimeout(url, timeoutMs, fetchImpl, true);
      if (response.ok || (response.status >= 400 && response.status < 500 && response.status !== 429)) {
        return response;
      }
      lastResponse = response;
      if (attempt < attempts) {
        console.warn(`[Prerender] ${label} (${url}) returned HTTP ${response.status}; retrying (${attempt}/${attempts - 1})...`);
      }
    } catch (error) {
      if (attempt >= attempts) throw error;
      console.warn(`[Prerender] ${label} (${url}) attempt ${attempt} failed (${error.message}); retrying...`);
    }
    if (retryDelayMs > 0) await delay(retryDelayMs * attempt);
  }
  return lastResponse;
};

module.exports = { fetchWithTimeout, fetchJsonEndpoint, isLoopbackOrigin };
