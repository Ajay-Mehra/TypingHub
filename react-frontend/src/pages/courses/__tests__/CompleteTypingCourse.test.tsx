/// <reference types="jest" />
import React from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import CompleteTypingCourse from '../CompleteTypingCourse';
import { dayKey } from '../../../course/streak';

// Auth and course access come from mutable test state (CRA resets jest.fn
// implementations between tests, so plain functions are used here).
const state: { user: any; purchased: boolean } = { user: null, purchased: false };

jest.mock('../../../contexts/AuthContext', () => ({
  __esModule: true,
  useAuth: () => ({ user: state.user, isAuthenticated: !!state.user }),
}));

jest.mock('../../../contexts/CourseContext', () => ({
  __esModule: true,
  useCourse: () => ({
    purchasesLoaded: true,
    purchasedCourses: state.purchased ? [{ id: 'complete-typing-course', expiryDate: '2027-10-11T00:00:00.000Z' }] : [],
    isCoursePurchased: () => state.purchased,
    isCourseExpired: () => false,
    getPurchasedCourse: () => (state.purchased ? { id: 'complete-typing-course', expiryDate: '2027-10-11T00:00:00.000Z' } : null),
    getCourseAccess: () => (state.purchased
      ? { status: 'live', source: 'direct', expiryDate: '2027-10-11T00:00:00.000Z', enrolledDate: null }
      : { status: 'none', source: null, expiryDate: null, enrolledDate: null }),
  }),
}));

jest.mock('../../../services/courseService', () => ({
  __esModule: true,
  courseService: {
    getAllCourses: () => Promise.resolve([
      { courseId: 'complete-typing-course', title: 'Complete Typing Course', discountedPrice: 199, originalPrice: 599, validityMonths: 12, features: [] },
    ]),
  },
}));

jest.mock('../../../components/Auth/UserAuthModal', () => ({
  __esModule: true,
  default: (props: { isOpen: boolean }) => (props.isOpen ? <div role="dialog" aria-label="Sign in" /> : null),
}));

jest.mock('../../../components/Checkout/CourseCheckoutModal', () => ({
  __esModule: true,
  CourseCheckoutModal: (props: { isOpen: boolean }) => (props.isOpen ? <div role="dialog" aria-label="Checkout" /> : null),
}));

jest.mock('../../../components/Certificate/CourseCertificateModal', () => ({
  __esModule: true,
  CourseCertificateModal: (props: { isOpen: boolean }) => (props.isOpen ? <div role="dialog" aria-label="Certificate" /> : null),
}));

// The chart library is loaded lazily; a stand-in keeps jsdom out of SVG layout.
jest.mock('recharts', () => {
  const Box = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>;
  const Nothing = () => null;
  return {
    __esModule: true,
    ResponsiveContainer: Box,
    LineChart: Box,
    Line: Nothing,
    XAxis: Nothing,
    YAxis: Nothing,
    Tooltip: Nothing,
    CartesianGrid: Nothing,
  };
});

const renderPage = () => render(
  <HelmetProvider>
    <MemoryRouter>
      <CompleteTypingCourse />
    </MemoryRouter>
  </HelmetProvider>
);

const seedProgress = () => {
  const today = dayKey();
  localStorage.setItem('completeTypingCourseProgress', JSON.stringify({
    completedLevels: [1, 2],
    currentLevel: 3,
    tracks: {
      english: {
        completedLevels: [1, 2],
        stars: { 1: 3, 2: 2 },
        best: { 1: { wpm: 12, acc: 96 }, 2: { wpm: 14, acc: 97 } },
        keyStats: {},
      },
    },
    practiceDays: [today],
    practiceMsByDay: { [today]: 5 * 60000 },
    dailyGoalMinutes: 15,
  }));
};

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  state.user = null;
  state.purchased = false;
});

describe('Complete Typing Course overview', () => {
  it('shows the sales view with the live price to visitors without the course', async () => {
    seedProgress(); // leftover local progress must not show on the public page
    renderPage();

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Complete Typing Course');
    expect(screen.getByText('Zero to exam-ready — English + Hindi')).toBeTruthy();
    expect(screen.getByRole('heading', { name: /What you get/ })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Three tracks, one purchase/ })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Sample of the lesson map/ })).toBeTruthy();
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(screen.queryByText(/Continue Level/)).toBeNull();

    const enroll = await screen.findByRole('button', { name: /Enroll now • ₹199 for/ });
    fireEvent.click(enroll);
    expect(screen.getByRole('dialog', { name: 'Sign in' })).toBeTruthy();
    expect(sessionStorage.getItem('intendedCourseId')).toBe('complete-typing-course');

    // Claims the rebuild removed.
    const text = document.body.textContent || '';
    expect(text).not.toMatch(/expert instructors|40\+ WPM|45\+ WPM|2.3 weeks|30 days|numpad|Finger Simulator/i);
  });

  it('opens checkout for a signed-in visitor', async () => {
    state.user = { id: 'u1', name: 'Asha', role: 'user', email: 'a@example.com' };
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: /Enroll now • ₹199/ }));
    expect(screen.getByRole('dialog', { name: 'Checkout' })).toBeTruthy();
  });

  it('shows the learning dashboard with tracks, units and the next level', async () => {
    state.user = { id: 'u1', name: 'Asha', role: 'user', email: 'a@example.com' };
    state.purchased = true;
    seedProgress();
    renderPage();

    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(3);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[0].textContent).toContain('2/30 levels');

    const cont = screen.getByRole('link', { name: /Continue Level 3/ });
    expect(cont.getAttribute('href')).toBe('/courses/complete-typing-course/level/3');

    const map = screen.getByRole('heading', { name: /Lesson map/ }).closest('section') as HTMLElement;
    expect(within(map).getByRole('heading', { name: /^Unit 1/ })).toBeTruthy();
    // Cleared and next levels are links; the one after the next is locked.
    expect(within(map).getByRole('link', { name: /Level 1.*cleared, 3 of 3 stars/ }).getAttribute('href')).toBe('/courses/complete-typing-course/level/1');
    expect(within(map).getByRole('link', { name: /Level 3.*next level/ })).toBeTruthy();
    const locked = within(map).getByRole('button', { name: /Level 4.*locked/ });
    expect(locked.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(locked);
    expect(screen.getByRole('status').textContent).toContain('Level 4 is locked');

    expect(screen.getByRole('img', { name: '5 of 15 minutes practised today' })).toBeTruthy();
    expect(screen.getByText('1 day')).toBeTruthy();
    expect(document.querySelector('.ctc-stars-big')?.textContent).toBe('5 of 90 stars');
    expect(screen.queryByRole('link', { name: /Go to Level 30/ })).toBeNull();
  });

  it('switches tracks and saves the daily goal', async () => {
    state.user = { id: 'u1', name: 'Asha', role: 'user', email: 'a@example.com' };
    state.purchased = true;
    seedProgress();
    renderPage();

    fireEvent.click(screen.getByRole('tab', { name: /Remington/ }));
    expect(screen.getByRole('tab', { name: /Remington/ }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('link', { name: /Start Level 1/ }).getAttribute('href'))
      .toBe('/courses/complete-typing-course/hindi-remington/level/1');

    act(() => { fireEvent.click(screen.getByRole('button', { name: '20 min' })); });
    await waitFor(() => expect(screen.getByRole('button', { name: '20 min' }).getAttribute('aria-pressed')).toBe('true'));
    expect(JSON.parse(localStorage.getItem('completeTypingCourseProgress') || '{}').dailyGoalMinutes).toBe(20);

    fireEvent.change(screen.getByLabelText(/exam-skills unit/), { target: { value: 'rrb-ntpc' } });
    await waitFor(() => expect((screen.getByLabelText(/exam-skills unit/) as HTMLSelectElement).value).toBe('rrb-ntpc'));
  });

  it('greets a new learner with Level 1 and empty states', () => {
    state.user = { id: 'u1', name: 'Asha', role: 'user', email: 'a@example.com' };
    state.purchased = true;
    renderPage();
    expect(screen.getByRole('link', { name: /Start Level 1/ }).getAttribute('href')).toBe('/courses/complete-typing-course/level/1');
    expect(screen.getByText(/Clear two levels in this track/)).toBeTruthy();
    expect(screen.getByText(/Your weakest keys appear here/)).toBeTruthy();
    expect(screen.getByText('Start today')).toBeTruthy();
  });
});
