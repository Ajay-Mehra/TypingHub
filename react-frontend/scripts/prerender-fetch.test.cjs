const assert = require('node:assert/strict');
const { fetchJsonEndpoint, fetchWithTimeout, isLoopbackOrigin } = require('./prerender-fetch');

(async () => {
  assert.equal(isLoopbackOrigin('http://127.0.0.1:9501/api/passages/test/SSC'), true);
  assert.equal(isLoopbackOrigin('http://localhost:9501/api/courses'), true);
  assert.equal(isLoopbackOrigin('https://typinghub.in/api/courses'), false);

  // Loopback fails fast after 1 attempt.
  let localCalls = 0;
  await assert.rejects(
    () => fetchJsonEndpoint('http://127.0.0.1:9501/api/passages/test/Test', 'local-passages', {
      retryDelayMs: 0,
      fetchImpl: async () => {
        localCalls += 1;
        throw new Error('fetch failed');
      }
    }),
    /fetch failed/
  );
  assert.equal(localCalls, 1, 'loopback endpoint must not retry');

  // Remote retries transient errors / AbortError and succeeds on retry.
  let remoteAbortCalls = 0;
  const recovered = await fetchJsonEndpoint('https://typinghub.in/api/passages/test/2min', 'remote-passages', {
    retryDelayMs: 0,
    fetchImpl: async () => {
      remoteAbortCalls += 1;
      if (remoteAbortCalls < 3) {
        const err = new Error('This operation was aborted');
        err.name = 'AbortError';
        throw err;
      }
      return { ok: true, status: 200, json: async () => ([{ title: 'ok' }]) };
    }
  });
  assert.equal(remoteAbortCalls, 3);
  assert.equal(recovered.status, 200);

  // Remote retries HTTP 503 and returns 200.
  let remote503Calls = 0;
  const res503 = await fetchJsonEndpoint('https://typinghub.in/api/courses', 'remote-courses', {
    retryDelayMs: 0,
    fetchImpl: async () => {
      remote503Calls += 1;
      if (remote503Calls === 1) return { ok: false, status: 503 };
      return { ok: true, status: 200 };
    }
  });
  assert.equal(remote503Calls, 2);
  assert.equal(res503.status, 200);

  // Auth denials (401/403) must return immediately without retrying.
  let deniedCalls = 0;
  const res403 = await fetchJsonEndpoint('https://typinghub.in/api/passages/test/Course', 'course-gate', {
    retryDelayMs: 0,
    fetchImpl: async () => {
      deniedCalls += 1;
      return { ok: false, status: 403 };
    }
  });
  assert.equal(deniedCalls, 1);
  assert.equal(res403.status, 403);

  // fetchWithTimeout aborts slow requests cleanly.
  await assert.rejects(
    () => fetchWithTimeout('https://typinghub.in/slow', 20, (_url, init) => new Promise((_, reject) => {
      init.signal.addEventListener('abort', () => reject(new Error('This operation was aborted')));
    })),
    /aborted/
  );

  console.log('PASS prerender-fetch: loopback fast-fail, remote retry on abort/503, 403 immediate exit, timeout abort.');
})();
