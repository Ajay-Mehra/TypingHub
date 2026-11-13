import React from 'react';
import { render, cleanup, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import UKSSSCJATest from '../UKSSSCJATest';
import UKSSSCJACourse from '../courses/UKSSSCJACourse';
import TypingEngine from '../../components/common/TypingEngine';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { ukssscJaPracticePreset } from '../../data/ukssscJaPracticePreset';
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

test('UKSSSC free and paid share their Hindi-focused own-bank practice settings', () => {
  render(<HelmetProvider><UKSSSCJATest /><UKSSSCJACourse /></HelmetProvider>);
  const free = (TypingEngine as jest.Mock).mock.calls[0][0].config;
  const paid = (CoursePageLayout as jest.Mock).mock.calls[0][0];
  for (const key of Object.keys(ukssscJaPracticePreset)) expect(paid[key]).toEqual(free[key]);
  expect(free.passageCategory).toBe('UKSSSC Junior Assistant'); expect(paid.passageCategory).toBe('UKSSSC JA Course');
  expect(free.practiceLanguages).toEqual(['hindi']); expect(free.defaultLanguage).toBe('hindi');
  expect(free.showPassageLibrary).toBe(true); expect(free.strictPassageCategory).toBe(true);
  expect(free.correctionMode).toBeUndefined(); expect(free.disableBackspace).toBeUndefined();
  expect(free.evaluation.allowRetype).toBeUndefined(); expect(free.evaluation.profile).toBeUndefined();
});

test('real paid layout forwards the Hindi-only restriction and own-category guard', async () => {
  render(<HelmetProvider><UKSSSCJACourse /></HelmetProvider>);
  const props = (CoursePageLayout as jest.Mock).mock.calls[0][0]; cleanup(); (TypingEngine as jest.Mock).mockClear();
  const RealLayout = jest.requireActual('../../components/common/CoursePageLayout').default;
  await act(async () => { render(<MemoryRouter><HelmetProvider><RealLayout {...props} /></HelmetProvider></MemoryRouter>); await Promise.resolve(); });
  const calls = (TypingEngine as jest.Mock).mock.calls; expect(calls.length).toBeGreaterThan(0);
  const config = calls[calls.length - 1][0].config;
  expect(config.practiceLanguages).toEqual(['hindi']); expect(config.strictPassageCategory).toBe(true);
  expect(config.hindiLayout).toBe('krutidev'); expect(config.evaluation.practiceTarget).toBe(true);
  expect(config.showPassageLibrary).toBe(true);
});

test('finishing early does not meet the full-window target and full-time feedback stays practice-only', () => {
  const input = { testName: 'UKSSSC Hindi practice', timeSeconds: 120, timeLimitSeconds: 600,
    totalTypedChars: 700, totalTypedWords: 140, correctWords: 140, weightedMistakes: 0,
    netWpm: 70, characterAccuracy: 100, minWpm: 14, minAccuracy: 95, passageWords: 140, passageFinished: true };
  expect(evaluateAttempt(input, ukssscJaPracticePreset.evaluation).isQualified).toBe(false);
  const full = evaluateAttempt({ ...input, timeSeconds: 600, netWpm: 14 }, ukssscJaPracticePreset.evaluation);
  expect(full.isQualified).toBe(true); expect(full.detail).toContain('practice target');
  expect(full.detail).not.toContain('qualifying criteria');
});
