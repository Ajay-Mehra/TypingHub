import React from 'react';
import { render, cleanup, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import RSMSSBLDCTest from '../RSMSSBLDCTest';
import RSMSSBLDCCourse from '../courses/RSMSSBLDCCourse';
import TypingEngine from '../../components/common/TypingEngine';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import DSSSBJJATest from '../DSSSBJJATest';
import DSSSBJJACourse from '../courses/DSSSBJJACourse';
import PatnaHighCourtTest from '../PatnaHighCourtTest';
import PatnaHighCourtCourse from '../courses/PatnaHighCourtCourse';
import RajasthanHighCourtTest from '../RajasthanHighCourtTest';
import RajasthanHighCourtCourse from '../courses/RajasthanHighCourtCourse';
import { evaluateAttempt } from '../../typing/examProfiles';
import { rajasthanHighCourtPracticePreset } from '../../data/rajasthanHighCourtPracticePreset';
import { courseService } from '../../services/courseService';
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
beforeEach(() => { (courseService.getAllCourses as jest.Mock).mockResolvedValue([]); });
afterEach(() => { cleanup(); jest.clearAllMocks(); });
test('RSSB free and paid routes use identical correction, language, duration and practice targets', () => {
  render(<HelmetProvider><RSMSSBLDCTest /><RSMSSBLDCCourse /></HelmetProvider>);
  const free = (TypingEngine as jest.Mock).mock.calls[0][0].config;
  const paid = (CoursePageLayout as jest.Mock).mock.calls[0][0];
  for (const key of ['timeLimit', 'hindiMinWpm', 'hindiLayout', 'qualificationCriteria', 'evaluation', 'correctionMode', 'lockBackspaceSetting']) expect(paid[key]).toEqual(free[key]);
  expect(free.correctionMode).toBe('current-word'); expect(free.timeLimit).toBe(600);
  expect(free.passageCategory).toBe('RSMSSB LDC'); expect(paid.passageCategory).toBe('RSMSSB LDC Course');
});

test.each([
  ['RSSB', RSMSSBLDCCourse, 'RSMSSB LDC Course', undefined],
  ['Rajasthan HC', RajasthanHighCourtCourse, 'Rajasthan High Court Course', true],
] as const)('%s real paid layout forwards its input rules into the typing engine', async (_name, Paid, category, disabled) => {
  render(<HelmetProvider><Paid /></HelmetProvider>);
  const props = (CoursePageLayout as jest.Mock).mock.calls[0][0];
  cleanup(); (TypingEngine as jest.Mock).mockClear();
  const RealLayout = jest.requireActual('../../components/common/CoursePageLayout').default;
  await act(async () => {
    render(<MemoryRouter><HelmetProvider><RealLayout {...props} /></HelmetProvider></MemoryRouter>);
    await Promise.resolve();
  });
  const calls = (TypingEngine as jest.Mock).mock.calls;
  expect(calls.length).toBeGreaterThan(0);
  const paidConfig = calls[calls.length - 1][0].config;
  expect(paidConfig.correctionMode).toBe('current-word');
  expect(paidConfig.passageCategory).toBe(category);
  expect(paidConfig.lockBackspaceSetting).toBe(true);
  expect(paidConfig.disableDelete).toBe(disabled);
  expect(paidConfig.disableEnter).toBe(disabled);
});

test.each([
  ['DSSSB JJA', DSSSBJJATest, DSSSBJJACourse, 600, 40, undefined],
  ['Patna HC', PatnaHighCourtTest, PatnaHighCourtCourse, 600, 40, 30],
  ['Rajasthan HC', RajasthanHighCourtTest, RajasthanHighCourtCourse, 300, 25, 25],
] as const)('%s keeps its own free/paid practice preset', (_name, Free, Paid, seconds, english, hindi) => {
  render(<HelmetProvider><Free /><Paid /></HelmetProvider>);
  const free = (TypingEngine as jest.Mock).mock.calls[0][0].config;
  const paid = (CoursePageLayout as jest.Mock).mock.calls[0][0];
  for (const key of ['timeLimit', 'hindiMinWpm', 'hindiMinAccuracy', 'hindiLayout', 'qualificationCriteria', 'evaluation', 'correctionMode', 'disableDelete', 'disableEnter']) expect(paid[key]).toEqual(free[key]);
  expect(free.timeLimit).toBe(seconds); expect(free.qualificationCriteria.minWpm).toBe(english); expect(free.hindiMinWpm).toBe(hindi);
  if (_name === 'DSSSB JJA') expect(free.correctionMode).toBeUndefined();
  if (_name === 'Patna HC') {
    expect(free.qualificationCriteria.minAccuracy).toBe(90);
    expect(free.hindiMinAccuracy).toBe(85);
    expect(free.hindiLayout).toBe('remington');
    expect(free.correctionMode).toBeUndefined();
  }
  if (_name === 'Rajasthan HC') { expect(free.disableDelete).toBe(true); expect(free.disableEnter).toBe(true); expect(free.evaluation.allowRetype).toBe(true); }
});

test('Rajasthan HC requires the selected full window even after finishing the reference', () => {
  const attempt = { timeSeconds: 60, timeLimitSeconds: 300, totalTypedChars: 1000, totalTypedWords: 200,
    correctWords: 200, weightedMistakes: 0, netWpm: 200, characterAccuracy: 100, minWpm: 25, minAccuracy: 85,
    passageWords: 200, passageFinished: true, testName: 'RHC practice' };
  expect(evaluateAttempt(attempt, rajasthanHighCourtPracticePreset.evaluation).isQualified).toBe(false);
  expect(evaluateAttempt({ ...attempt, timeSeconds: 300, netWpm: 40 }, rajasthanHighCourtPracticePreset.evaluation).isQualified).toBe(true);
});
