/**
 * Screen order of the Exam-Day Simulation, derived from a preset.
 *
 *   login -> confirm (SSC only) -> instructions -> mock -> break -> test
 *         -> close-out steps (submitted, self-verification, exam summary)
 *
 * Pure, so the order is tested without rendering. "Start now" on the mock and
 * break screens jumps straight to the test (the owner's call; Rajasthan High
 * Court's official flow has a similar skip button).
 */
import type { ExamDayPreset } from '../data/examDayPresets';

export type ExamDayScreen =
  | 'login'
  | 'confirm'
  | 'instructions'
  | 'mock'
  | 'break'
  | 'test'
  | 'submitted'
  | 'self-verification'
  | 'exam-summary';

export interface ExamDayFlowState {
  screen: ExamDayScreen;
  /** Page within a multi-page instructions screen (CPCT has two). */
  instructionPage: number;
}

export type ExamDayFlowAction =
  | { type: 'next' }
  | { type: 'previous-page' }
  | { type: 'start-now' }
  | { type: 'reset' };

export const screenSequence = (preset: ExamDayPreset): ExamDayScreen[] => [
  'login',
  ...(preset.confirmDetails ? (['confirm'] as const) : []),
  'instructions',
  'mock',
  'break',
  'test',
  ...preset.closeOut.value,
];

export const initialFlowState: ExamDayFlowState = { screen: 'login', instructionPage: 0 };

export const flowReducer = (preset: ExamDayPreset) => (state: ExamDayFlowState, action: ExamDayFlowAction): ExamDayFlowState => {
  const order = screenSequence(preset);
  switch (action.type) {
    case 'next': {
      if (state.screen === 'instructions' && state.instructionPage < preset.instructions.length - 1) {
        return { ...state, instructionPage: state.instructionPage + 1 };
      }
      const at = order.indexOf(state.screen);
      const next = order[at + 1];
      return next ? { screen: next, instructionPage: 0 } : state;
    }
    case 'previous-page':
      return state.screen === 'instructions' && state.instructionPage > 0
        ? { ...state, instructionPage: state.instructionPage - 1 }
        : state;
    case 'start-now':
      return state.screen === 'mock' || state.screen === 'break' ? { screen: 'test', instructionPage: 0 } : state;
    case 'reset':
      return initialFlowState;
    default:
      return state;
  }
};

/** The last screen of the run, where "View practice report" is offered. */
export const isFinalScreen = (preset: ExamDayPreset, screen: ExamDayScreen): boolean => {
  const order = screenSequence(preset);
  return order[order.length - 1] === screen;
};

/** "C001".."C099": the seat label TCS consoles show at top left. */
export const randomSystemName = (rand: () => number = Math.random): string =>
  `C${String(1 + Math.floor(rand() * 99)).padStart(3, '0')}`;

/** mm:ss for the exam countdowns. */
export const formatClock = (seconds: number): string => {
  const s = Math.max(0, Math.round(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

/**
 * TCS-style word colours: typed word k is compared with passage word k, and a
 * word is judged only once a space closes it. A skipped word or a double
 * space therefore shifts every later word, as the CPCT instructions warn.
 */
export const positionalWordStates = (passage: string, typed: string): { states: Array<'correct' | 'wrong' | 'pending'>; current: number; wrong: number } => {
  const words = passage.split(' ');
  const closedEnd = typed.lastIndexOf(' ');
  const closed = closedEnd >= 0 ? typed.slice(0, closedEnd).split(' ') : [];
  let wrong = 0;
  const states = words.map((word, k) => {
    if (k >= closed.length) return 'pending' as const;
    if (closed[k] === word) return 'correct' as const;
    wrong++;
    return 'wrong' as const;
  });
  return { states, current: closed.length, wrong };
};
