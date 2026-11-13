import React from 'react';
import { render, cleanup, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import MPPoliceASITest from '../MPPoliceASITest';
import MPPoliceASICourse from '../courses/MPPoliceASICourse';
import TypingEngine from '../../components/common/TypingEngine';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { mpPoliceAsiPracticePreset } from '../../data/mpPoliceAsiPracticePreset';
import { evaluateAttempt } from '../../typing/examProfiles';
jest.mock('../../components/common/TypingEngine', () => ({ __esModule: true, default: jest.fn(() => null) }));
jest.mock('../../components/common/CoursePageLayout', () => ({ __esModule: true, default: jest.fn(() => null) }));
jest.mock('../../components/common/ExamInfoContent', () => ({ __esModule: true, default: () => null }));
jest.mock('../../contexts/AuthContext', () => ({ useAuth: () => ({ user: { role: 'super_admin' } }) }));
jest.mock('../../contexts/CourseContext', () => ({ useCourse: () => ({ isCoursePurchased: () => true,
  isCourseExpired: () => false, getCourseAccess: () => ({ status: 'none', source: 'none' }), purchasesLoaded: true }) }));
jest.mock('../../services/courseService', () => ({ courseService: { getAllCourses: jest.fn().mockResolvedValue([]) } }));
jest.mock('../../components/Auth/UserAuthModal', () => ({ __esModule: true, default: () => null }));
jest.mock('../../components/Checkout/CourseCheckoutModal', () => ({ CourseCheckoutModal: () => null }));
afterEach(() => { cleanup(); jest.clearAllMocks(); });

test('MP Police ASI free and paid share their Hindi-focused own-bank practice settings', () => {
  render(<HelmetProvider><MPPoliceASITest /><MPPoliceASICourse /></HelmetProvider>);
  const free = (TypingEngine as jest.Mock).mock.calls[0][0].config;
  const paid = (CoursePageLayout as jest.Mock).mock.calls[0][0];
  for (const key of Object.keys(mpPoliceAsiPracticePreset)) expect(paid[key]).toEqual(free[key]);
  expect(free.passageCategory).toBe('MP Police ASI'); expect(paid.passageCategory).toBe('MP Police ASI Course');
  expect(free.practiceLanguages).toEqual(['hindi']); expect(free.defaultLanguage).toBe('hindi');
  expect(free.showPassageLibrary).toBe(true); expect(free.strictPassageCategory).toBe(true);
  expect(free.correctionMode).toBeUndefined(); expect(free.disableBackspace).toBeUndefined();
  expect(free.evaluation.allowRetype).toBeUndefined(); expect(free.evaluation.profile).toBeUndefined();
});

test('real paid layout forwards the Hindi-only restriction and own-category guard', async () => {
  render(<HelmetProvider><MPPoliceASICourse /></HelmetProvider>);
  const props = (CoursePageLayout as jest.Mock).mock.calls[0][0]; cleanup(); (TypingEngine as jest.Mock).mockClear();
  const RealLayout = jest.requireActual('../../components/common/CoursePageLayout').default;
  await act(async () => { render(<MemoryRouter><HelmetProvider><RealLayout {...props} /></HelmetProvider></MemoryRouter>); await Promise.resolve(); });
  const calls = (TypingEngine as jest.Mock).mock.calls; expect(calls.length).toBeGreaterThan(0);
  const config = calls[calls.length - 1][0].config;
  expect(config.practiceLanguages).toEqual(['hindi']); expect(config.strictPassageCategory).toBe(true);
  expect(config.hindiLayout).toBe('remington'); expect(config.evaluation.practiceTarget).toBe(true);
  expect(config.showPassageLibrary).toBe(true);
});

test('a short attempt fails but a full window or completed reference gives practice-only feedback', () => {
  const input = { testName: 'MP Police ASI Hindi practice', timeSeconds: 120, timeLimitSeconds: 1800,
    totalTypedChars: 700, totalTypedWords: 140, correctWords: 140, weightedMistakes: 0,
    netWpm: 70, characterAccuracy: 100, minWpm: 20, minAccuracy: 90, passageWords: 140, passageFinished: false };
  expect(evaluateAttempt(input, mpPoliceAsiPracticePreset.evaluation).isQualified).toBe(false);
  const complete = evaluateAttempt({ ...input, passageFinished: true }, mpPoliceAsiPracticePreset.evaluation);
  expect(complete.isQualified).toBe(true); expect(complete.detail).toContain('practice target');
  const full = evaluateAttempt({ ...input, timeSeconds: 1800, netWpm: 20 }, mpPoliceAsiPracticePreset.evaluation);
  expect(full.isQualified).toBe(true); expect(full.detail).toContain('practice target');
  expect(full.detail).not.toContain('qualifying criteria');
});
