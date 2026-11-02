/// <reference types="jest" />
export {};
// The global fetch wrapper: a 401 on a request sent WITHOUT a session must
// never sign anybody out or navigate away, and an admin token used from a
// public page is never "refreshed" through the student endpoint.

type Call = { url: string; init?: RequestInit };
const calls: Call[] = [];
const fakeResponse = (status: number, body: unknown = {}) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

// Every API call answers 401; the refresh endpoint answers 401 too (session gone).
const backend = (input: any, init?: RequestInit) => {
  const url = typeof input === 'string' ? input : String(input && input.url);
  calls.push({ url, init });
  return Promise.resolve(fakeResponse(401));
};

let wrappedFetch: typeof window.fetch;

beforeAll(() => {
  (window as any).fetch = backend;
  jest.isolateModules(() => {
    require('../fetchInterceptor');
  });
  wrappedFetch = window.fetch;
});

beforeEach(() => {
  calls.length = 0;
  localStorage.clear();
  window.history.pushState({}, '', '/courses/ssc-cgl');
});

const refreshCalls = () => calls.filter((c) => c.url.includes('/refresh-token'));

test('expired audit credentials return 401 without refresh, storage changes or navigation', async () => {
  window.history.pushState({}, '', '/admin/affiliate-business?mode=read-only');
  localStorage.setItem('admin_accessToken', 'admin-token');
  localStorage.setItem('admin_user', JSON.stringify({ id: 'a1', role: 'super_admin' }));
  const res = await wrappedFetch('/api/course-affiliates/read-only-audit/settings?page=1', {
    headers: { Authorization: 'Bearer admin-token' }
  });
  expect(res.status).toBe(401);
  expect(calls).toHaveLength(1);
  expect(refreshCalls()).toHaveLength(0);
  expect(localStorage.getItem('admin_accessToken')).toBe('admin-token');
  expect(localStorage.getItem('admin_user')).not.toBeNull();
  expect(window.location.pathname + window.location.search).toBe('/admin/affiliate-business?mode=read-only');
});

test('a 401 on a request sent without Authorization keeps every session and the page', async () => {
  localStorage.setItem('user', JSON.stringify({ id: 'u1', role: 'user' }));
  localStorage.setItem('admin_accessToken', 'admin-token');
  localStorage.setItem('admin_user', JSON.stringify({ id: 'a1', role: 'super_admin' }));
  const res = await wrappedFetch('/api/users/u1/purchased-courses');
  expect(res.status).toBe(401);
  expect(localStorage.getItem('user')).not.toBeNull();
  expect(localStorage.getItem('admin_accessToken')).toBe('admin-token');
  expect(localStorage.getItem('admin_user')).not.toBeNull();
  expect(window.location.pathname).toBe('/courses/ssc-cgl');
});

test('"Bearer null" counts as no Authorization header', async () => {
  localStorage.setItem('user', JSON.stringify({ id: 'u1', role: 'user' }));
  await wrappedFetch('/api/users/typing-results', { headers: { Authorization: 'Bearer null' } });
  expect(localStorage.getItem('user')).not.toBeNull();
});

test('an admin token used from a public page is not refreshed and the admin session is kept', async () => {
  localStorage.setItem('admin_accessToken', 'admin-token');
  localStorage.setItem('admin_user', JSON.stringify({ id: 'a1', role: 'super_admin' }));
  const res = await wrappedFetch('/api/passages/test/SSC%20CGL%20Course', { headers: { Authorization: 'Bearer admin-token' } });
  expect(res.status).toBe(401);
  expect(refreshCalls()).toHaveLength(0);
  expect(localStorage.getItem('admin_accessToken')).toBe('admin-token');
  expect(localStorage.getItem('admin_user')).not.toBeNull();
});

test('a student session that fails to refresh is still cleared (unchanged behaviour)', async () => {
  localStorage.setItem('accessToken', 'student-token');
  localStorage.setItem('user', JSON.stringify({ id: 'u1', role: 'user' }));
  localStorage.setItem('admin_accessToken', 'admin-token');
  // A test page: the session is cleared but the page is left alone.
  window.history.pushState({}, '', '/ssc-cgl-test');
  await wrappedFetch('/api/users/u1/purchased-courses', { headers: { Authorization: 'Bearer student-token' } });
  expect(refreshCalls()).toHaveLength(1);
  expect(localStorage.getItem('accessToken')).toBeNull();
  expect(localStorage.getItem('user')).toBeNull();
  // The admin realm is never touched from a public page.
  expect(localStorage.getItem('admin_accessToken')).toBe('admin-token');
});
