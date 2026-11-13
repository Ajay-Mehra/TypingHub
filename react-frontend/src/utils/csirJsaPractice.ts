import { ExamEvaluation } from '../typing/examProfiles';
import type { TypingEngineConfig } from '../components/common/TypingEngine';

// Standard 5% allowance training preset. Some categories have a 7% allowance;
// laboratory notices also differ on editing keys and paper/screen format.
export const CSIR_JSA_PRACTICE_CRITERIA = { minWpm: 35, minAccuracy: 95 };
export const CSIR_JSA_EVALUATION: ExamEvaluation = {
  profile: { kind: 'allowance', allowancePct: 5, wordsPerMistake: 10, source: 'CSIR JSA-style practice (5% allowance preset)' },
  fixedWindow: true,
  practiceTarget: true,
};

// CDRI16Jun2025 p1: paper-to-screen, no editing. NAL11Oct2025 pp1/5:
// screen-to-screen, Backspace available, Mangal/Remington GAIL. These named
// historical schemes are not rules for every laboratory or later recruitment.
const allowance = (pct: number): ExamEvaluation => ({ ...CSIR_JSA_EVALUATION,
  profile: { kind: 'allowance', allowancePct: pct, wordsPerMistake: 10, source: `CSIR practice (${pct}% allowance)` } });
export const CSIR_JSA_PRACTICE_TARGETS: NonNullable<TypingEngineConfig['practiceTargets']> = [
  { id: 'lab-unspecified', label: 'Lab varies · 5% practice', testName: 'CSIR JSA practice', minWpm: 35, minAccuracy: 95 },
  ...([5, 7] as const).flatMap(pct => [
    { id: `cdri-2025-${pct}`, label: `CDRI 2025 · no Backspace · ${pct}%`, testName: 'CSIR CDRI 2025 practice', minWpm: 35, minAccuracy: 95,
      settings: { disableBackspace: true, lockBackspaceSetting: true, allowCursorNavigation: false,
        defaultExamMode: 'Paper Typing' as const, evaluation: allowance(pct) } },
    { id: `nal-2025-${pct}`, label: `NAL/4PI 2025 · Backspace · ${pct}%`, testName: 'CSIR NAL 2025 practice', minWpm: 35, minAccuracy: 95,
      settings: { disableBackspace: false, lockBackspaceSetting: true, allowCursorNavigation: true,
        defaultExamMode: 'Screen Typing' as const, hindiLayout: 'remington' as const, evaluation: allowance(pct) } },
  ]),
];
