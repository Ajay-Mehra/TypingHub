import React from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import EPFOSSATest from '../EPFOSSATest';
import EPFOSSACourse from '../courses/EPFOSSACourse';
import DSSSBLDCTest from '../DSSSBLDCTest';
import DSSSBLDCCourse from '../courses/DSSSBLDCCourse';
import TypingEngine from '../../components/common/TypingEngine';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { epfoSsaPracticePreset } from '../../data/epfoSsaPracticePreset';
import { dsssbLdcPracticePreset } from '../../data/dsssbLdcPracticePreset';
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
const cases = [
  { name: 'EPFO', Free: EPFOSSATest, Paid: EPFOSSACourse, preset: epfoSsaPracticePreset, free: 'EPFO SSA', paid: 'EPFO SSA Course', layout: 'inscript' },
  { name: 'DSSSB LDC', Free: DSSSBLDCTest, Paid: DSSSBLDCCourse, preset: dsssbLdcPracticePreset, free: 'DSSSB LDC', paid: 'DSSSB LDC Course', layout: 'krutidev' },
];
test.each(cases)('$name free and paid use matching controls and separate own banks', ({ Free, Paid, preset, free, paid, layout }) => {
  render(<HelmetProvider><Free /><Paid /></HelmetProvider>);
  const config = (TypingEngine as jest.Mock).mock.calls[0][0].config;
  const props = (CoursePageLayout as jest.Mock).mock.calls[0][0];
  for (const key of Object.keys(preset)) expect(props[key]).toEqual(config[key]);
  expect(config.passageCategory).toBe(free); expect(props.passageCategory).toBe(paid);
  expect(config.practiceLanguages).toEqual(['english', 'hindi']); expect(config.hindiLayout).toBe(layout);
  expect(config.strictPassageCategory).toBe(true); expect(config.showPassageLibrary).toBe(true);
  expect(config.correctionMode).toBeUndefined(); expect(config.disableBackspace).toBeUndefined();
  expect(config.evaluation.allowRetype).toBeUndefined(); expect(config.evaluation.profile).toBeUndefined();
});
test.each(cases)('$name real paid layout forwards layout, own-bank guard and practice feedback', async ({ Paid, layout }) => {
  render(<HelmetProvider><Paid /></HelmetProvider>);
  const props = (CoursePageLayout as jest.Mock).mock.calls[0][0]; cleanup(); (TypingEngine as jest.Mock).mockClear();
  const RealLayout = jest.requireActual('../../components/common/CoursePageLayout').default;
  jest.requireMock('../../services/courseService').courseService.getAllCourses.mockResolvedValue([]);
  await act(async () => { render(<MemoryRouter><HelmetProvider><RealLayout {...props} /></HelmetProvider></MemoryRouter>); await Promise.resolve(); });
  const calls = (TypingEngine as jest.Mock).mock.calls; expect(calls.length).toBeGreaterThan(0);
  const config = calls[calls.length - 1][0].config;
  expect(config.hindiLayout).toBe(layout); expect(config.strictPassageCategory).toBe(true);
  expect(config.evaluation.practiceTarget).toBe(true); expect(config.showPassageLibrary).toBe(true);
});
test('EPFO full-time scoring and DSSSB whole-reference practice remain separate choices', () => {
  const early = { testName: 'Practice fixture', timeSeconds: 120, timeLimitSeconds: 600,
    totalTypedChars: 1800, totalTypedWords: 350, correctWords: 350, weightedMistakes: 0,
    netWpm: 40, characterAccuracy: 100, minWpm: 35, minAccuracy: 95, passageWords: 350, passageFinished: true };
  expect(evaluateAttempt(early, epfoSsaPracticePreset.evaluation).isQualified).toBe(false);
  const whole = evaluateAttempt(early, dsssbLdcPracticePreset.evaluation);
  expect(whole.isQualified).toBe(true); expect(whole.detail).toContain('practice target');
  for (const preset of [epfoSsaPracticePreset, dsssbLdcPracticePreset]) {
    const full = evaluateAttempt({ ...early, timeSeconds: 600 }, preset.evaluation);
    expect(full.isQualified).toBe(true); expect(full.detail).toContain('practice target');
    expect(full.detail).not.toContain('qualifying criteria');
  }
});
