import React from 'react';
import { render, cleanup, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import BSSCInterLevelTest from '../BSSCInterLevelTest';
import BSSCInterLevelCourse from '../courses/BSSCInterLevelCourse';
import TypingEngine from '../../components/common/TypingEngine';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { bsscInterLevelPracticePreset } from '../../data/bsscInterLevelPracticePreset';
import { evaluateAttempt } from '../../typing/examProfiles';
jest.mock('../../components/common/TypingEngine', () => ({ __esModule: true, default: jest.fn(() => null) }));
jest.mock('../../components/common/CoursePageLayout', () => ({ __esModule: true, default: jest.fn(() => null) }));
jest.mock('../../components/common/ExamInfoContent', () => ({ __esModule: true, default: () => null }));
jest.mock('../../contexts/AuthContext', () => ({ useAuth: () => ({ user: { role: 'super_admin' } }) }));
jest.mock('../../contexts/CourseContext', () => ({ useCourse: () => ({
  isCoursePurchased: () => true, isCourseExpired: () => false,
  getCourseAccess: () => ({ status: 'none', source: 'none' }), purchasesLoaded: true,
}) }));
jest.mock('../../services/courseService', () => ({ courseService: { getAllCourses: jest.fn().mockResolvedValue([]) } }));
jest.mock('../../components/Auth/UserAuthModal', () => ({ __esModule: true, default: () => null }));
jest.mock('../../components/Checkout/CourseCheckoutModal', () => ({ CourseCheckoutModal: () => null }));
afterEach(() => { cleanup(); jest.clearAllMocks(); });

test('free and paid BSSC routes use the same practice settings with separate banks', () => {
  render(<HelmetProvider><BSSCInterLevelTest /><BSSCInterLevelCourse /></HelmetProvider>);
  const free = (TypingEngine as jest.Mock).mock.calls[0][0].config;
  const paid = (CoursePageLayout as jest.Mock).mock.calls[0][0];
  for (const key of Object.keys(bsscInterLevelPracticePreset)) expect(paid[key]).toEqual(free[key]);
  expect(free.passageCategory).toBe('BSSC Inter Level');
  expect(paid.passageCategory).toBe('BSSC Inter Level Course');
  expect(free.evaluation.practiceTarget).toBe(true);
  expect(free.showPassageLibrary).toBe(true);
  for (const key of ['correctionMode', 'disableBackspace', 'disableDelete', 'disableEnter']) {
    expect(free[key]).toBeUndefined(); expect(paid[key]).toBeUndefined();
  }
});

test('real paid layout carries BSSC practice feedback into the engine', async () => {
  render(<HelmetProvider><BSSCInterLevelCourse /></HelmetProvider>);
  const props = (CoursePageLayout as jest.Mock).mock.calls[0][0];
  cleanup(); (TypingEngine as jest.Mock).mockClear();
  const RealLayout = jest.requireActual('../../components/common/CoursePageLayout').default;
  await act(async () => {
    render(<MemoryRouter><HelmetProvider><RealLayout {...props} /></HelmetProvider></MemoryRouter>);
    await Promise.resolve();
  });
  const calls = (TypingEngine as jest.Mock).mock.calls;
  expect(calls.length).toBeGreaterThan(0);
  const config = calls[calls.length - 1][0].config;
  expect(config.evaluation.practiceTarget).toBe(true);
  expect(config.strictPassageCategory).toBe(true);
  expect(config.showPassageLibrary).toBe(true);
  expect(config.hindiMinWpm).toBe(30);
  expect(config.qualificationCriteria).toEqual({ minWpm: 40, minAccuracy: 90 });
});

test.each([['English', 40], ['Hindi', 30]])('%s threshold reports training feedback without an official cutoff claim', (language, minWpm) => {
  const input = { testName: `BSSC ${language}`, timeSeconds: 600, timeLimitSeconds: 600,
    totalTypedChars: 2000, totalTypedWords: 400, correctWords: 400,
    weightedMistakes: 0, netWpm: minWpm as number, characterAccuracy: 90,
    minWpm: minWpm as number, minAccuracy: 90, passageWords: 600, passageFinished: false };
  const pass = evaluateAttempt(input, bsscInterLevelPracticePreset.evaluation);
  const fail = evaluateAttempt({ ...input, netWpm: (minWpm as number) - 1 }, bsscInterLevelPracticePreset.evaluation);
  expect(pass.isQualified).toBe(true); expect(pass.detail).toContain('practice target');
  expect(fail.isQualified).toBe(false); expect(fail.detail).toContain('practice target');
  expect(fail.detail).not.toContain('cut-off');
});
