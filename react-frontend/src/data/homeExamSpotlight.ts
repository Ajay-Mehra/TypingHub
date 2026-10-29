import { formatWindow } from '../utils/liveExamTime';
import type { PublicLiveExam } from '../utils/liveExamTime';

export interface ExamSpotlightItem {
  text: string;
  link: string;
  linkText: string;
  tag: string;
  tagClass: 'urgent' | 'important' | 'live';
}

/** The first render is timeless so Home's saved snapshot can always hydrate.
 * Dated copy and times are added only from the public schedule after mount.
 * CGL source: SSC Notice_of_adv_cgl_2026.pdf, p.1 (tentative, not a final date).
 */
export const homeExamSpotlight = (schedule?: {
  serverNow?: string;
  exams?: PublicLiveExam[];
}): ExamSpotlightItem[] => {
  const now = Date.parse(schedule?.serverNow || '');
  const cglSeason = now >= Date.parse('2026-10-01T00:00:00+05:30')
    && now < Date.parse('2027-01-01T00:00:00+05:30');
  const scheduledExams = schedule?.exams;
  const exams = (Array.isArray(scheduledExams) ? scheduledExams : []).filter(exam =>
    exam && ['/ssc-cgl-test', '/ssc-chsl-test'].includes(exam.practicePath)
    && ['live', 'later-today', 'closed-today'].includes(exam.status)
    && /^([01]\d|2[0-3]):[0-5]\d$/.test(exam.startTime)
    && /^([01]\d|2[0-3]):[0-5]\d$/.test(exam.endTime));
  const windows = Array.from(new Set(exams.map(exam => formatWindow(exam))));
  const liveNames = [
    exams.some(exam => exam.practicePath === '/ssc-cgl-test') ? 'SSC CGL' : '',
    exams.some(exam => exam.practicePath === '/ssc-chsl-test') ? 'SSC CHSL' : '',
  ].filter(Boolean).join(' & ');

  return [
    {
      text: cglSeason
        ? '**SSC CGL Tier II: December 2026 (tentative)** — Start DEST practice now: about 2,000 key depressions in 15 minutes. Check SSC for the final schedule.'
        : '**SSC CGL DEST practice** — Build accuracy on 15-minute mocks of about 2,000 key depressions, with a detailed mistake report.',
      link: '/ssc-cgl-test', linkText: 'Practise CGL DEST', tag: 'CGL DEST', tagClass: 'urgent',
    },
    {
      text: '**SSC CHSL LDC/JSA typing** — Practise 10-minute tests: 35 WPM English or 30 WPM Hindi (Mangal). Review your speed, accuracy and mistakes.',
      link: '/ssc-chsl-test', linkText: 'Practise CHSL Typing', tag: 'CHSL', tagClass: 'important',
    },
    {
      text: liveNames
        ? `**Daily ${liveNames} live mocks**${windows.length === 1 ? `: ${windows[0]} IST` : ' — check each exam’s IST window'}. Free practice with the same daily passage for everyone in each test.`
        : '**Live typing tests** — Check the current exam list and daily IST windows. Free practice with an instant speed and accuracy report.',
      link: '/live-typing-test', linkText: 'View Live Mocks', tag: 'LIVE MOCKS', tagClass: 'live',
    },
  ];
};
