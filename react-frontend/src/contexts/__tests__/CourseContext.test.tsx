/// <reference types="jest" />
import React, { useState } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CourseProvider, useCourse } from '../CourseContext';

// Auth comes from a test context so a sign-in can happen mid-test.
jest.mock('../AuthContext', () => {
  const ReactLib = require('react');
  const Ctx = ReactLib.createContext({ user: null, isLoading: false });
  return { __esModule: true, MockAuthCtx: Ctx, useAuth: () => ReactLib.useContext(Ctx) };
});

const catalog = [
  { courseId: 'ssc-cgl', title: 'SSC CGL Typing Course', discountedPrice: 79, validityMonths: 6 },
  { courseId: 'all-courses-access', title: 'All Courses Access', discountedPrice: 299, validityMonths: 12 },
];
jest.mock('../../services/courseService', () => ({
  __esModule: true,
  courseService: { getAllCourses: () => Promise.resolve(catalog) },
}));

const { MockAuthCtx } = jest.requireMock('../AuthContext');

const future = new Date(Date.now() + 60 * 86400000).toISOString();
const past = new Date(Date.now() - 5 * 86400000).toISOString();

/** Records what every render saw, so a one-render glitch is caught. */
const seen: Array<{ hasUser: boolean; loaded: boolean; owned: boolean }> = [];
const Probe: React.FC<{ hasUser: boolean }> = ({ hasUser }) => {
  const { purchasesLoaded, isCoursePurchased, isCourseExpired, getCourseAccess } = useCourse();
  seen.push({ hasUser, loaded: purchasesLoaded, owned: isCoursePurchased('ssc-cgl') });
  const access = getCourseAccess('ssc-cgl');
  return (
    <div>
      <span data-testid="loaded">{String(purchasesLoaded)}</span>
      <span data-testid="owned">{String(isCoursePurchased('ssc-cgl'))}</span>
      <span data-testid="expired">{String(isCourseExpired('ssc-cgl'))}</span>
      <span data-testid="source">{String(access.source)}</span>
    </div>
  );
};

let signIn: (u: any) => void = () => {};
const Harness: React.FC<{ initialUser?: any }> = ({ initialUser = null }) => {
  const [user, setUser] = useState<any>(initialUser);
  signIn = setUser;
  return (
    <MemoryRouter>
      <MockAuthCtx.Provider value={{ user, isLoading: false }}>
        <CourseProvider>
          <Probe hasUser={!!user} />
        </CourseProvider>
      </MockAuthCtx.Provider>
    </MemoryRouter>
  );
};

// jsdom has no Response; the provider only reads ok, status and json().
const fakeResponse = (status: number, body: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
const okJson = (body: unknown) => Promise.resolve(fakeResponse(200, body));

const originalFetch = window.fetch;
afterEach(() => {
  window.fetch = originalFetch;
  seen.length = 0;
  localStorage.clear();
});

test('purchasesLoaded is false in the very render a user signs in, until their list loads', async () => {
  localStorage.setItem('accessToken', 'student-token');
  window.fetch = jest.fn(() => okJson([{ courseId: 'ssc-cgl', title: 'SSC CGL Typing Course', purchasedAt: past, expiresAt: future, amountPaid: 79 }])) as any;
  render(<Harness />);
  await waitFor(() => expect(screen.getByTestId('loaded').textContent).toBe('true'));
  expect(screen.getByTestId('owned').textContent).toBe('false');

  act(() => signIn({ id: 'u1', role: 'user', email: 'a@example.com' }));
  // No render with a user may report "loaded" before the list arrived: that
  // stale flag let the intended-course effects open checkout for an owner.
  await waitFor(() => expect(screen.getByTestId('owned').textContent).toBe('true'));
  const withUser = seen.filter((r) => r.hasUser);
  const firstLoaded = withUser.findIndex((r) => r.loaded);
  expect(firstLoaded).toBeGreaterThan(0);
  expect(withUser[0].loaded).toBe(false);
  expect(withUser.slice(0, firstLoaded).every((r) => !r.owned)).toBe(true);
  expect(withUser[firstLoaded].owned).toBe(true);
});

test('a failed purchase-list request is retried once', async () => {
  localStorage.setItem('accessToken', 'student-token');
  let calls = 0;
  window.fetch = jest.fn(() => {
    calls += 1;
    if (calls === 1) return Promise.resolve(fakeResponse(500, {}));
    return okJson([{ courseId: 'ssc-cgl', title: 'SSC CGL Typing Course', purchasedAt: past, expiresAt: future }]);
  }) as any;
  render(<Harness initialUser={{ id: 'u1', role: 'user' }} />);
  await waitFor(() => expect(screen.getByTestId('owned').textContent).toBe('true'), { timeout: 3000 });
  expect(calls).toBe(2);
});

test('an expired pass with no course row of its own shows the course as expired, renewable as the pass', async () => {
  localStorage.setItem('accessToken', 'student-token');
  window.fetch = jest.fn(() => okJson([{ courseId: 'all-courses-access', title: 'All Courses Access', purchasedAt: past, expiresAt: past }])) as any;
  render(<Harness initialUser={{ id: 'u1', role: 'user' }} />);
  await waitFor(() => expect(screen.getByTestId('loaded').textContent).toBe('true'));
  expect(screen.getByTestId('owned').textContent).toBe('false');
  expect(screen.getByTestId('expired').textContent).toBe('true');
  expect(screen.getByTestId('source').textContent).toBe('pass');
});

test('a super admin (admin session on a public page) has every course open without a student request', async () => {
  const fetchSpy = jest.fn(() => okJson([]));
  window.fetch = fetchSpy as any;
  render(<Harness initialUser={{ id: 'a1', role: 'super_admin' }} />);
  await waitFor(() => expect(screen.getByTestId('loaded').textContent).toBe('true'));
  expect(screen.getByTestId('owned').textContent).toBe('true');
  expect(fetchSpy).not.toHaveBeenCalled();
});
