/// <reference types="jest" />
import React, { useState } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TypingReportModal from '../TypingReportModal';
import { saveTypingResult } from '../../../services/typingResults';
import { resetReportOfferCache } from '../../../utils/reportOffer';

// Auth comes from a test context so a sign-in can flip it while the sheet is open.
jest.mock('../../../contexts/AuthContext', () => {
  const ReactLib = require('react');
  const Ctx = ReactLib.createContext(null);
  return { __esModule: true, MockAuthCtx: Ctx, useAuth: () => ReactLib.useContext(Ctx) };
});

// The real sign-in dialog loads Google's script; a stand-in signs in on click.
jest.mock('../../Auth/UserAuthModal', () => ({
  __esModule: true,
  default: (props: { isOpen: boolean; onClose: () => void }) =>
    props.isOpen ? (
      <div role="dialog" aria-label="Sign in">
        <button type="button" onClick={() => { (globalThis as any).__signIn(); props.onClose(); }}>Fake sign in</button>
      </div>
    ) : null,
}));

jest.mock('../../../services/typingResults', () => ({
  __esModule: true,
  newAttemptId: () => 'attempt-0001-test',
  saveTypingResult: jest.fn(async () => true),
}));

// Course access comes from a global so each test can set ownership.
jest.mock('../../../contexts/CourseContext', () => ({
  __esModule: true,
  useOptionalCourse: () => (globalThis as any).__course,
}));

jest.mock('../../../services/courseService', () => ({
  __esModule: true,
  courseService: { getAllCourses: jest.fn(), getActiveCoupons: jest.fn() },
}));

const { MockAuthCtx } = jest.requireMock('../../../contexts/AuthContext');
const { courseService: mockCourses } = jest.requireMock('../../../services/courseService');

const report: any = {
  summary: {
    grossWpm: 42, netWpm: 38, characterAccuracy: 96.5, wordAccuracy: 94, totalMistakes: 3,
    fullMistakes: 2, halfMistakes: 2, backspaces: 4, durationSeconds: 600, isQualified: true,
    minDurationSeconds: 0, totalTypedChars: 2000, correctChars: 1950, totalTypedWords: 400,
    correctWords: 390, incorrectWords: 10,
  },
  errorBreakdown: {
    missingChars: 0, extraChars: 0, wrongChars: 0, missingWords: 0, extraWords: 0, wrongWords: 0,
    missingSpaces: 0, extraSpaces: 0, punctuationErrors: 0, capitalizationErrors: 0,
  },
  errorLog: [],
};
const config = { testName: 'SSC CHSL', timeLimit: 600, passageCategory: 'SSC', qualificationCriteria: { minWpm: 35, minAccuracy: 90 } };

const Harness: React.FC<{
  signedIn: boolean;
  path?: string;
  result?: typeof report;
  testConfig?: typeof config & { evaluation?: { practiceTarget?: boolean } };
  language?: 'english' | 'hindi';
  admin?: boolean;
  typedText?: string;
  passageText?: string;
}> = ({ signedIn, path = '/', result = report, testConfig = config, language = 'english', admin = false, typedText, passageText }) => {
  const [auth, setAuth] = useState(signedIn);
  const [open, setOpen] = useState(false);
  (globalThis as any).__signIn = () => setAuth(true);
  return (
    <MockAuthCtx.Provider value={{ isAuthenticated: auth, isAdmin: admin, isLoading: false }}>
      <MemoryRouter initialEntries={[path]}>
        <button type="button" onClick={() => setOpen(true)}>Open report</button>
        <TypingReportModal report={result} isOpen={open} onClose={() => setOpen(false)} config={testConfig} language={language} layout={language} typedText={typedText} passageText={passageText} />
      </MemoryRouter>
    </MockAuthCtx.Provider>
  );
};

const gtag = jest.fn();
const originalRects = Element.prototype.getClientRects;

beforeEach(() => {
  resetReportOfferCache();
  gtag.mockClear();
  // CRA's jest config resets mock implementations before every test.
  (saveTypingResult as jest.Mock).mockReset();
  (saveTypingResult as jest.Mock).mockImplementation(async () => true);
  (window as any).gtag = gtag;
  // jsdom has no layout; treat every element as visible for the focus trap.
  Element.prototype.getClientRects = function () { return [{}] as unknown as DOMRectList; };
});

afterEach(() => {
  Element.prototype.getClientRects = originalRects;
  delete (window as any).gtag;
});

const events = () => gtag.mock.calls.filter((c) => c[0] === 'event').map((c) => c[1]);

const openSheet = () => {
  const opener = screen.getByRole('button', { name: 'Open report' });
  opener.focus();
  fireEvent.click(opener);
  return opener;
};


test('renders interactive paragraph review when typedText and passageText are provided', () => {
  const passage = 'The supreme court of india declared results.';
  const typed = 'The suprme court of declared results.'; // 'suprme' is wrong, 'india' skipped
  render(<Harness signedIn={false} typedText={typed} passageText={passage} />);
  openSheet();

  expect(screen.getByText('Typed Passage & Mistake Review')).toBeTruthy();
  expect(screen.getByText('Your Typed Text')).toBeTruthy();
  expect(screen.getByText('Original Exam Passage')).toBeTruthy();
  expect(screen.getAllByText('suprme').length).toBeGreaterThanOrEqual(1);
});

test('hovering a misspelled word applies smart bottom placement without clipping near the top', () => {
  const passage = 'The supreme court of india declared results.';
  const typed = 'The suprme court of declared results.';
  render(<Harness signedIn={false} typedText={typed} passageText={passage} />);
  openSheet();

  const wrongWord = screen.getAllByText('suprme')[0].closest('.rep-tok');
  expect(wrongWord).toBeTruthy();
  fireEvent.mouseEnter(wrongWord!);
  expect(wrongWord!.className).toContain('has-active-tooltip');
  const tooltip = wrongWord!.querySelector('.rep-tooltip');
  expect(tooltip).toBeTruthy();
  expect(tooltip!.className).toContain('rep-tooltip--bottom');
});
test('a practice-target report never labels its outcome as official qualification', () => {
  render(<Harness signedIn={false} testConfig={{ ...config, testName: 'SSC CGL', evaluation: { practiceTarget: true } }} />);
  openSheet();
  expect(screen.getByText('Practice target met')).toBeTruthy();
  expect(screen.queryByText('Qualified')).toBeNull();
});

test('is a labelled modal dialog that takes focus, traps Tab, closes on Escape and restores focus', async () => {
  const { container } = render(<Harness signedIn={false} />);
  const opener = openSheet();
  const dialog = screen.getByRole('dialog');
  expect(dialog.getAttribute('aria-modal')).toBe('true');
  const title = document.getElementById(dialog.getAttribute('aria-labelledby') || '');
  expect(title?.textContent).toContain('SSC CHSL');
  expect(dialog.contains(document.activeElement)).toBe(true);

  // The page behind is inert and hidden from assistive tech.
  expect(container.hasAttribute('inert')).toBe(true);
  expect(container.getAttribute('aria-hidden')).toBe('true');

  // Tab from the last control wraps to the first, Shift+Tab the other way.
  const lastBtn = screen.getByRole('button', { name: 'Download PDF' });
  const firstBtn = screen.getByRole('button', { name: 'Close evaluation sheet' });
  lastBtn.focus();
  fireEvent.keyDown(document, { key: 'Tab' });
  expect(document.activeElement).toBe(firstBtn);
  fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
  expect(document.activeElement).toBe(lastBtn);

  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).toBeNull();
  // The page is given back right after the closing paint.
  await waitFor(() => expect(container.hasAttribute('inert')).toBe(false));
  expect(container.hasAttribute('aria-hidden')).toBe(false);
  expect(document.activeElement).toBe(opener);
  expect(events().some((e) => e === 'report_view')).toBe(true);
});

test('signed out: the result is shown, Save this score opens sign-in and then saves once', async () => {
  render(<Harness signedIn={false} />);
  openSheet();
  expect(screen.getByText('Qualified')).toBeTruthy();
  expect(saveTypingResult).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole('button', { name: /Save this score/ }));
  expect(events()).toContain('save_score_click');
  // Escape belongs to the sign-in dialog while it is open.
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.getByRole('dialog', { name: 'Sign in' })).toBeTruthy();

  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Fake sign in' }));
  });
  await waitFor(() => expect(screen.getByText(/Saved to your dashboard/)).toBeTruthy());
  expect(saveTypingResult).toHaveBeenCalledTimes(1);
  const payload = (saveTypingResult as jest.Mock).mock.calls[0][0];
  expect(payload).toMatchObject({ attemptId: 'attempt-0001-test', testName: 'SSC CHSL', netWpm: 38, accuracy: 96.5, qualified: true });
  expect(Object.keys(payload)).not.toContain('typedText');
  expect(screen.queryByRole('button', { name: /Save this score/ })).toBeNull();
});

test('signed in: saves quietly once, even when the sheet is reopened', async () => {
  render(<Harness signedIn />);
  openSheet();
  await waitFor(() => expect(screen.getByText(/Saved to your dashboard/)).toBeTruthy());
  expect(screen.queryByRole('button', { name: /Save this score/ })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Close evaluation sheet' }));
  // The page behind stays inert until the frame after the close.
  await waitFor(() => expect(screen.getByRole('button', { name: 'Open report' })).toBeTruthy());
  openSheet();
  await waitFor(() => expect(screen.getByText(/Saved to your dashboard/)).toBeTruthy());
  expect(saveTypingResult).toHaveBeenCalledTimes(1);
});

test('share offers WhatsApp with a link back to the same test, and a PNG download', () => {
  render(<Harness signedIn={false} />);
  openSheet();
  const whatsapp = screen.getByRole('link', { name: /WhatsApp/ });
  const href = whatsapp.getAttribute('href') || '';
  expect(href.startsWith('https://wa.me/?text=')).toBe(true);
  const text = decodeURIComponent(href.split('text=')[1]);
  expect(text).toContain('38 WPM');
  expect(text).toContain(`${window.location.origin}${window.location.pathname}`);
  expect(screen.getByRole('button', { name: /Download PNG/ })).toBeTruthy();
  expect(screen.getByRole('button', { name: /Download PDF/ })).toBeTruthy();
  expect(document.body.innerHTML).not.toMatch(/twitter\.com|x\.com\/intent/);
  fireEvent.click(whatsapp);
  expect(events()).toContain('share_click');
  const share = gtag.mock.calls.find((c) => c[1] === 'share_click');
  expect(share[2].channel).toBe('whatsapp');
});

test('no analytics is queued while the local opt-out is set', () => {
  (window as any)['ga-disable-G-815F7YF0FN'] = true;
  try {
    render(<Harness signedIn={false} />);
    openSheet();
    expect(gtag).not.toHaveBeenCalled();
  } finally {
    delete (window as any)['ga-disable-G-815F7YF0FN'];
  }
});

const courseAccess = (status: string) => ({ purchasesLoaded: true, getCourseAccess: () => ({ status }) });

describe('save strip and course offer', () => {
  beforeEach(() => {
    mockCourses.getAllCourses.mockResolvedValue([
      { courseId: 'complete-typing-course', title: 'Complete Typing Course', discountedPrice: 199, isActive: true },
    ]);
    mockCourses.getActiveCoupons.mockResolvedValue([
      { code: 'DIWALI50', title: 'Diwali Offer', discountType: 'percentage', discountValue: 50, validTo: '2099-11-15T18:29:59Z' },
    ]);
  });

  afterEach(() => { delete (globalThis as any).__course; });

  test('signed out: the strip under the verdict opens sign-in; Not now hides it', async () => {
    render(<Harness signedIn={false} />);
    openSheet();
    fireEvent.click(screen.getByRole('button', { name: /Sign in & save/ }));
    expect(screen.getByRole('dialog', { name: 'Sign in' })).toBeTruthy();
    const click = gtag.mock.calls.find((c) => c[1] === 'save_score_click');
    expect(click[2].placement).toBe('strip');
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Fake sign in' }));
    });
    await waitFor(() => expect(screen.getByText(/Saved to your dashboard/)).toBeTruthy());
    expect(screen.queryByRole('button', { name: /Sign in & save/ })).toBeNull();
  });

  test('Not now hides the strip; the bottom Save button stays', () => {
    render(<Harness signedIn={false} />);
    openSheet();
    fireEvent.click(screen.getByRole('button', { name: 'Not now' }));
    expect(screen.queryByRole('button', { name: /Sign in & save/ })).toBeNull();
    expect(screen.getByRole('button', { name: /Save this score/ })).toBeTruthy();
  });

  test('a visitor without the course sees it with the live coupon price', async () => {
    (globalThis as any).__course = courseAccess('none');
    render(<Harness signedIn={false} />);
    openSheet();
    const card = await screen.findByRole('complementary', { name: 'Suggested course' });
    expect(card.textContent).toContain('Complete Typing Course');
    expect(card.textContent).toContain('₹199');
    expect(card.textContent).toContain('₹99');
    expect(card.textContent).toContain('DIWALI50');
    expect(card.textContent).not.toMatch(/500|uses left/);
    await waitFor(() => expect(events()).toContain('view_promotion'));
    fireEvent.click(screen.getByRole('link', { name: /View Course & Passages/ }));
    expect(events()).toContain('select_promotion');
    for (const event of ['view_promotion', 'select_promotion']) {
      expect(gtag).toHaveBeenCalledWith('event', event, expect.objectContaining({
        items: [{ item_id: 'complete-typing-course', promotion_id: 'DIWALI50', creative_slot: 'report_sheet' }],
      }));
    }
  });

  test('an open report restores the regular price after the last valid millisecond', async () => {
    jest.useFakeTimers();
    try {
      const validTo = '2026-12-25T18:29:59.999Z';
      jest.setSystemTime(new Date(Date.parse(validTo) - 1000));
      mockCourses.getActiveCoupons.mockResolvedValue([
        { code: 'XMAS15', discountType: 'percentage', discountValue: 15, validTo },
      ]);
      (globalThis as any).__course = courseAccess('none');
      render(<Harness signedIn={false} />);
      await act(async () => { openSheet(); });
      const card = screen.getByRole('complementary', { name: 'Suggested course' });
      act(() => { jest.advanceTimersByTime(1000); });
      expect(card.textContent).toContain('XMAS15');
      expect(card.textContent).toContain('₹169');
      act(() => { jest.advanceTimersByTime(1); });
      expect(card.textContent).not.toContain('XMAS15');
      expect(card.textContent).not.toContain('₹169');
      expect(card.textContent).toContain('₹199');
      expect(events().filter(name => name === 'view_promotion')).toHaveLength(1);
    } finally {
      jest.useRealTimers();
    }
  });

  test('owners (direct or pass) and admins never see the card', async () => {
    (globalThis as any).__course = courseAccess('live');
    render(<Harness signedIn />);
    openSheet();
    await waitFor(() => expect(screen.getByText(/Saved to your dashboard/)).toBeTruthy());
    expect(screen.queryByRole('complementary', { name: 'Suggested course' })).toBeNull();
    expect(mockCourses.getAllCourses).not.toHaveBeenCalled();
  });
});

describe('exam-aware recommendations', () => {
  beforeEach(() => {
    (globalThis as any).__course = courseAccess('none');
    mockCourses.getAllCourses.mockResolvedValue([
      { courseId: 'ssc-cgl', title: 'SSC CGL Course', discountedPrice: 137, isActive: true },
      { courseId: 'ssc-chsl', title: 'SSC CHSL Course', discountedPrice: 163, isActive: true },
      { courseId: 'upsssc-ja', title: 'UPSSSC Junior Assistant Course', discountedPrice: 181, isActive: true },
    ]);
    mockCourses.getActiveCoupons.mockResolvedValue([]);
  });
  afterEach(() => { delete (globalThis as any).__course; });

  test('CGL speed alone cannot claim a pass when accuracy or attempt length fails', async () => {
    const result = { ...report, summary: { ...report.summary, netWpm: 45, characterAccuracy: 70, durationSeconds: 20, isQualified: false } };
    render(<Harness signedIn={false} path="/ssc-cgl-test" result={result} testConfig={{ ...config, testName: 'SSC CGL', qualificationCriteria: { minWpm: 27, minAccuracy: 85 } }} />);
    openSheet();
    const card = await screen.findByRole('complementary', { name: 'Suggested course' });
    expect(card.textContent).toContain('Practice target not met yet: Accuracy');
    expect(card.textContent).toContain('2,000 key depressions in 15 minutes');
    expect(card.textContent).toContain('200+ premium English passages');
    expect(card.textContent).toContain('45 WPM net · 70% character accuracy');
    expect(card.textContent).not.toMatch(/You cleared|Practice target met\.|7%|exact TCS/i);
    expect(card.querySelector('.report-offer-gap')).toBeNull();
    expect(screen.getByRole('link', { name: /Explore SSC CGL Course/ }).getAttribute('href')).toBe('/courses/ssc-cgl');
    expect(card.textContent).toContain('₹137');
  });

  test('a failed full-window criterion stays a failure even with high speed and accuracy', async () => {
    const result = { ...report, summary: { ...report.summary, isQualified: false }, evaluation: {
      isQualified: false, criteria: [{ label: 'Attempt length', achieved: '20s', required: '15 min', met: false }],
      detail: 'Finish the practice window.', formulaNote: 'Practice evaluation.',
    } };
    render(<Harness signedIn={false} path="/ssc-cgl-test" result={result} />);
    openSheet();
    const card = await screen.findByRole('complementary', { name: 'Suggested course' });
    expect(card.textContent).toContain('Practice target not met yet: Attempt length');
    expect(card.textContent).not.toContain('Practice target met.');
  });

  test('a passed CGL mock encourages consistency and keeps the course landing-page route', async () => {
    render(<Harness signedIn={false} path="/ssc-cgl-test" />);
    openSheet();
    const card = await screen.findByRole('complementary', { name: 'Suggested course' });
    expect(card.textContent).toContain('Practice target met.');
    fireEvent.click(screen.getByRole('link', { name: /Explore SSC CGL Course/ }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(events()).toContain('select_promotion');
  });

  test.each([false, true])('CHSL Hindi uses its exam copy, passage counts and a live coupon (passed=%s)', async passed => {
    mockCourses.getActiveCoupons.mockResolvedValue([
      { code: 'AUTUMN23', title: 'Practice offer', discountType: 'flat', discountValue: 23, validTo: '2099-12-01T00:00:00Z' },
    ]);
    render(<Harness signedIn={false} path="/ssc-chsl-test" language="hindi"
      result={{ ...report, summary: { ...report.summary, netWpm: passed ? 32 : 24, isQualified: passed } }}
      testConfig={{ ...config, qualificationCriteria: { minWpm: 30, minAccuracy: 93 } }} />);
    openSheet();
    const card = await screen.findByRole('complementary', { name: 'Suggested course' });
    expect(card.textContent).toContain(passed ? 'Practice target met.' : 'Practice target not met yet');
    expect(card.textContent).toContain('35 WPM English or 30 WPM Hindi (Mangal)');
    expect(card.textContent).toContain('300+ premium passages (200+ English, 100+ Hindi)');
    expect(card.textContent).toContain('DEO has a separate skill-test pattern');
    expect(card.textContent).toContain('₹163');
    expect(card.textContent).toContain('₹140');
    expect(card.textContent).toContain('AUTUMN23');
    expect(screen.getByRole('link', { name: /Explore SSC CHSL Course/ }).getAttribute('data-google-vignette')).toBe('false');
    expect(screen.getByRole('link', { name: /Explore SSC CHSL Course/ }).getAttribute('href')).toBe('/courses/ssc-chsl');
    if (!passed) expect(card.querySelector('.report-offer-gap')?.textContent).toContain('30 WPM');
  });

  test('other exams use their own name, not an SSC sales pitch', async () => {
    render(<Harness signedIn={false} path="/upsssc-junior-assistant-test" testConfig={{ ...config, testName: 'UPSSSC Junior Assistant' }} />);
    openSheet();
    const card = await screen.findByRole('complementary', { name: 'Suggested course' });
    expect(card.textContent).toContain('Continue your UPSSSC Junior Assistant preparation');
    expect(screen.getByRole('link', { name: /View Course & Passages/ }).getAttribute('href')).toBe('/courses/upsssc-ja');
  });

  test.each(['admin', 'owned', 'course-page', 'purchases-loading', 'catalog-error'])('%s never gets a misleading purchase offer', async state => {
    if (state === 'owned') (globalThis as any).__course = courseAccess('live');
    if (state === 'purchases-loading') (globalThis as any).__course = { ...courseAccess('none'), purchasesLoaded: false };
    if (state === 'catalog-error') mockCourses.getAllCourses.mockRejectedValue(new Error('Offline'));
    render(<Harness signedIn={false} admin={state === 'admin'} path={state === 'course-page' ? '/courses/ssc-cgl' : '/ssc-cgl-test'} />);
    openSheet();
    await act(async () => { await Promise.resolve(); });
    expect(screen.queryByRole('complementary', { name: 'Suggested course' })).toBeNull();
  });
});
