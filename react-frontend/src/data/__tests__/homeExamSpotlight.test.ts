import { homeExamSpotlight } from '../homeExamSpotlight';
import type { PublicLiveExam } from '../../utils/liveExamTime';

const exam = (overrides: Partial<PublicLiveExam> = {}): PublicLiveExam => ({
  _id: 'cgl-live', name: 'CGL daily practice', language: 'English', timeLimit: 15,
  startTime: '19:00', endTime: '21:00', allDay: false,
  startDate: '2026-10-01', endDate: '2026-12-31', practicePath: '/ssc-cgl-test',
  status: 'later-today', opensAt: null, closesAt: null, ...overrides,
});

test('the snapshot and initial client render use stable practice links without dates or invented times', () => {
  const items = homeExamSpotlight();
  expect(items.map(item => item.link)).toEqual(['/ssc-cgl-test', '/ssc-chsl-test', '/live-typing-test']);
  expect(items.map(item => item.text).join(' ')).not.toMatch(/December|7:00 PM|9:00 PM/);
});

test('the dated CGL notice is tentative and expires at the end of the season in IST', () => {
  expect(homeExamSpotlight({ serverNow: '2026-10-29T08:00:00Z' })[0].text).toContain('December 2026 (tentative)');
  expect(homeExamSpotlight({ serverNow: '2026-12-31T18:29:59Z' })[0].text).toContain('December 2026');
  expect(homeExamSpotlight({ serverNow: '2026-12-31T18:30:00Z' })[0].text).not.toContain('December 2026');
  expect(homeExamSpotlight({ serverNow: 'invalid' })[0].text).not.toContain('December 2026');
});

test('the current shared SSC live window comes from the API, including when an admin changes it', () => {
  const exams = [exam(), exam({ practicePath: '/ssc-chsl-test', language: 'Hindi' })];
  const text = homeExamSpotlight({ exams })[2].text;
  expect(text).toContain('SSC CGL & SSC CHSL');
  expect(text).toContain('7:00 PM – 9:00 PM IST');
  const changed = exams.map(item => ({ ...item, startTime: '18:30', endTime: '20:30' }));
  expect(homeExamSpotlight({ exams: changed })[2].text).toContain('6:30 PM – 8:30 PM IST');
});

test('different windows are not advertised as a shared time', () => {
  const text = homeExamSpotlight({ exams: [exam(), exam({ practicePath: '/ssc-chsl-test', startTime: '18:00' })] })[2].text;
  expect(text).toContain('check each exam’s IST window');
  expect(text).not.toContain('7:00 PM');
});

test('inactive, ended, future and malformed schedules cannot produce a current SSC live claim', () => {
  const exams = [
    exam({ status: 'inactive' }), exam({ status: 'ended' }), exam({ status: 'upcoming' }),
    exam({ startTime: '99:99' }), exam({ practicePath: '/other-test' }),
  ];
  expect(homeExamSpotlight({ exams })[2].text).toMatch(/^\*\*Live typing tests\*\*/);
});
