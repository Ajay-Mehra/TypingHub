/// <reference types="jest" />
import React from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import Dashboard from '../UserDashboard';
import { clearAccessToken } from '../../../utils/authToken';

// Mutable test state (CRA resets jest.fn implementations between tests, so
// plain functions and counters are used).
const state: { auth: any; purchased: any[] } = { auth: null, purchased: [] };
const counts = { results: 0, sync: 0 };

jest.mock('../../../contexts/AuthContext', () => ({
  __esModule: true,
  useAuth: () => state.auth,
}));

jest.mock('../../../contexts/CourseContext', () => ({
  __esModule: true,
  useCourse: () => ({
    purchasedCourses: state.purchased,
    purchasesLoaded: true,
    isCoursePurchased: (id: string) => state.purchased.some((c) => c.id === id),
    isCourseExpired: () => false,
    getPurchasedCourse: (id: string) => state.purchased.find((c) => c.id === id) || null,
    getCourseAccess: (id: string) => {
      const row = state.purchased.find((c) => c.id === id);
      return row
        ? { status: 'live', source: 'direct', expiryDate: row.expiryDate, enrolledDate: row.enrolledDate }
        : { status: 'none', source: null, expiryDate: null, enrolledDate: null };
    },
  }),
}));

jest.mock('../../../services/courseService', () => ({
  __esModule: true,
  courseService: {
    getAllCourses: () => Promise.resolve([
      { courseId: 'ssc-cgl', title: 'SSC CGL Typing Course', description: 'SSC CGL DEST practice', discountedPrice: 79, originalPrice: 249, validityMonths: 6, category: 'SSC' },
      { courseId: 'rrb-ntpc', title: 'RRB NTPC Typing Course', description: 'Railway practice', discountedPrice: 79, originalPrice: 249, validityMonths: 6, category: 'Railway' },
    ]),
  },
}));

jest.mock('../../../services/typingResults', () => ({
  __esModule: true,
  fetchTypingResults: () => { counts.results += 1; return Promise.resolve([]); },
}));

jest.mock('../../../utils/courseProgressSync', () => ({
  __esModule: true,
  syncCourseProgress: () => { counts.sync += 1; return Promise.resolve(false); },
}));

jest.mock('../../common/CoursePlanSections', () => ({
  __esModule: true,
  usePlanPricing: () => ({}),
  WhyChooseSection: () => null,
  PricingSection: () => null,
  PlanComparisonSection: () => null,
  CourseFaqSection: () => null,
  CommunitySection: () => null,
}));

jest.mock('../../Auth/UserAuthModal', () => ({
  __esModule: true,
  default: (props: { isOpen: boolean }) => (props.isOpen ? <div role="dialog" aria-label="Sign in" /> : null),
}));

jest.mock('../../Checkout/CourseCheckoutModal', () => ({
  __esModule: true,
  CourseCheckoutModal: () => null,
}));

jest.mock('../../Certificate/CourseCertificateModal', () => ({
  __esModule: true,
  CourseCertificateModal: ({ isOpen }: { isOpen: boolean }) => isOpen ? <div role="dialog" aria-label="Course certificate" /> : null,
}));

const Where: React.FC = () => {
  const loc = useLocation();
  return <span data-testid="where">{loc.pathname + loc.search}</span>;
};

const renderAt = (url: string) => render(
  <HelmetProvider>
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/user/dashboard" element={<><Dashboard /><Where /></>} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>
  </HelmetProvider>
);

beforeEach(() => {
  state.auth = null;
  state.purchased = [];
  counts.results = 0;
  counts.sync = 0;
  // authToken keeps the token in memory as well as in localStorage.
  clearAccessToken();
  localStorage.clear();
});

test('a signed-out visitor gets the sign-in dialog and stays on the dashboard', async () => {
  state.auth = { user: null, isLoading: false, isAdmin: false, logout: async () => {} };
  renderAt('/user/dashboard?view=my-courses');
  expect(await screen.findByRole('dialog', { name: 'Sign in' })).toBeTruthy();
  expect(screen.getByRole('heading', { name: /Sign in to open your dashboard/ })).toBeTruthy();
  expect(screen.getByTestId('where').textContent).toBe('/user/dashboard?view=my-courses');
  expect(counts.results).toBe(0);
});

test('an admin sees a short notice with a link to the admin dashboard and no student requests', async () => {
  state.auth = { user: { id: 'a1', role: 'super_admin', name: 'Owner' }, isLoading: false, isAdmin: true, logout: async () => {} };
  renderAt('/user/dashboard');
  expect(await screen.findByRole('heading', { name: /signed in as an admin/ })).toBeTruthy();
  const link = screen.getByRole('link', { name: /Open the admin dashboard/ });
  expect(link.getAttribute('href')).toBe('/admin/dashboard');
  await new Promise((r) => setTimeout(r, 20));
  expect(counts.results).toBe(0);
  expect(counts.sync).toBe(0);
});

test('?view=my-courses opens My Courses with the purchase history', async () => {
  localStorage.setItem('accessToken', 'student-token');
  state.auth = { user: { id: 'u1', role: 'user', name: 'Asha' }, isLoading: false, isAdmin: false, logout: async () => {} };
  state.purchased = [{
    id: 'ssc-cgl', title: 'SSC CGL Typing Course', description: '', category: 'SSC', color: '#000', price: '₹79',
    purchaseDate: '2026-09-01T00:00:00.000Z', enrolledDate: '2026-09-01T00:00:00.000Z', expiryDate: '2027-03-01T00:00:00.000Z',
    amountPaid: 79, validityMonths: 6, progress: 0, transactionId: 'x',
  }];
  renderAt('/user/dashboard?view=my-courses');
  expect(await screen.findByRole('heading', { name: /My Enrolled Courses/ })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Purchase history' })).toBeTruthy();
  expect(screen.getByRole('cell', { name: '₹79' })).toBeTruthy();
  await waitFor(() => expect(counts.results).toBe(1));
});

test('saved results are not requested without a student token', async () => {
  state.auth = { user: { id: 'u1', role: 'user', name: 'Asha' }, isLoading: false, isAdmin: false, logout: async () => {} };
  renderAt('/user/dashboard');
  expect(await screen.findByRole('heading', { name: /Our Premium Courses/ })).toBeTruthy();
  await new Promise((r) => setTimeout(r, 20));
  expect(counts.results).toBe(0);
});

test('shared categories and search filter the dashboard catalog together', async () => {
  state.auth = { user: { id: 'u1', role: 'user', name: 'Asha' }, isLoading: false, isAdmin: false, logout: async () => {} };
  renderAt('/user/dashboard');
  await screen.findByRole('heading', { name: 'SSC CGL Typing Course' });
  const categories = screen.getByRole('navigation', { name: 'Course categories' });
  expect(screen.getAllByRole('navigation', { name: 'Course categories' })).toHaveLength(1);
  fireEvent.click(within(categories).getByRole('button', { name: 'Railway NTPC' }));
  expect(screen.queryByRole('heading', { name: 'SSC CGL Typing Course' })).toBeNull();
  expect(screen.getByRole('heading', { name: 'RRB NTPC Typing Course' })).toBeTruthy();
  expect((screen.getByLabelText('Select course category') as HTMLSelectElement).value).toBe('Railway');
  fireEvent.change(screen.getByRole('searchbox', { name: 'Search courses' }), { target: { value: 'SSC' } });
  expect(screen.queryByRole('heading', { name: 'RRB NTPC Typing Course' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Clear course search' }));
  expect(screen.getByRole('heading', { name: 'RRB NTPC Typing Course' })).toBeTruthy();
});

test('account controls keep profile access and close with Escape; no mocks shortcut or unearned download', async () => {
  state.auth = { user: { id: 'u1', role: 'user', name: 'Asha' }, isLoading: false, isAdmin: false, logout: async () => {} };
  renderAt('/user/dashboard');
  await screen.findByRole('heading', { name: 'Our Premium Courses' });
  expect(screen.queryByRole('button', { name: 'Download Certificate' })).toBeNull();
  expect(screen.getByRole('button', { name: /Certificate after course completion/ })).toBeTruthy();
  const account = screen.getByRole('button', { name: /Hello, Asha My Account/ });
  fireEvent.click(account);
  expect(screen.queryByText('Exam Typing Mocks')).toBeNull();
  expect(screen.getByRole('button', { name: 'View Profile' })).toBeTruthy();
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(account.getAttribute('aria-expanded')).toBe('false');
  expect(document.activeElement).toBe(account);
  fireEvent.click(account);
  fireEvent.click(screen.getByRole('button', { name: 'View Profile' }));
  expect(screen.getByRole('dialog', { name: 'View Profile' })).toBeTruthy();
});

test('a completed course exposes the certificate shortcut and opens the existing certificate flow', async () => {
  state.auth = { user: { id: 'u1', role: 'user', name: 'Asha' }, isLoading: false, isAdmin: false, logout: async () => {} };
  localStorage.setItem('completeTypingCourseProgress', JSON.stringify({ level30Result: { wpm: 40, accuracy: 98 } }));
  renderAt('/user/dashboard?view=my-courses');
  fireEvent.click(await screen.findByRole('button', { name: 'Download Certificate' }));
  expect(screen.getByRole('dialog', { name: 'Course certificate' })).toBeTruthy();
});
