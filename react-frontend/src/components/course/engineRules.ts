/**
 * Exam rules for the course's engine levels (EngineLevelConfig.examProfile).
 * Each key gives the TypingEngine `evaluation` the matching exam page uses
 * (same profiles and sources as pages/*Test.tsx), so a course attempt is
 * judged exactly as the exam page judges it, plus a plain-words explanation
 * shown before the attempt. Numbers in the explanations come from the
 * profiles themselves, not from copy.
 */
import type { EvaluationProfile, ExamEvaluation } from '../../typing/examProfiles';

export interface EngineRule {
  key: string;
  /** Exam name shown on the rule card. */
  exam: string;
  evaluation?: ExamEvaluation;
  /** What the rule counts, in two or three short sentences. */
  explain: string[];
}

const allowance = (pct: number, words: number, source: string): EvaluationProfile => ({ kind: 'allowance', allowancePct: pct, wordsPerMistake: words, source });
const mistakePct = (pct: number, source: string): EvaluationProfile => ({ kind: 'mistakePct', maxPct: pct, source });

const SSC_EXPLAIN = [
  'SSC counts mistakes word by word. An omitted, substituted or extra word is a full mistake; a spacing, capital-letter or punctuation error, or two words swapped, is a half mistake.',
  'Net speed = gross speed − mistakes ÷ minutes, so every mistake costs speed.',
];

export function explainProfile(p: EvaluationProfile | undefined): string[] {
  if (!p || p.kind === 'generic') return SSC_EXPLAIN;
  if (p.kind === 'fixedAllowance') return [
    `First ${p.freeMistakes} weighted diagnostic mistakes are ignored; each extra mistake deducts ${p.wordsPerMistake} words.`,
    'This is a fixed-count practice allowance, not a percentage or official qualification certificate.',
  ];
  if (p.kind === 'wpmPenalty') return [
    'Net practice speed = reference characters ÷ 5 ÷ minutes, minus weighted diagnostic mistakes.',
    'Each weighted mistake deducts one WPM. Platform full/half diagnostics do not reproduce the official error count or awarded marks.',
  ];
  if (p.kind === 'allowance') {
    return [
      `Words typed = key depressions ÷ 5. Mistakes up to ${p.allowancePct}% of the words typed are ignored.`,
      `Each mistake beyond that takes ${p.wordsPerMistake} words off, and speed is counted over the whole test time.`,
    ];
  }
  if (p.kind === 'nwpm') {
    return [
      'Only correctly typed words count: net speed (NWPM) = correct words ÷ minutes.',
      'A wrong word earns nothing, and there is no separate deduction.',
    ];
  }
  if (p.kind === 'actualWordPenalty') return [
    'Subtract weighted diagnostic mistakes from the number of actual words typed.',
    'Divide the result by the test duration in minutes to get net WPM.',
  ];
  if (p.kind === 'completion') {
    return [
      'Complete the reference passage within the selected time and meet the displayed character-accuracy and word-error training targets.',
      'WPM is practice feedback. This target does not reproduce SSC category/post error cutoffs or certify official qualification.',
    ];
  }
  if (p.kind === 'wordSpeed') return [
    'Word speed uses actual words typed divided by time used; five-character WPM is separate feedback.',
    'Character accuracy is a practice benchmark, not an official awarded mark.',
  ];
  if (p.kind === 'referenceAccuracy') return [
    `Correct diagnostic words must reach ${p.minPct}% of all words in the given reference, including words not yet typed.`,
    'Word speed uses typed words and time used. Character accuracy and five-character WPM are separate practice feedback.',
  ];
  return [
    `Mistakes are counted per word (full 1, half ½) and may not exceed ${p.maxPct}% of the words you type.`,
    'Net speed must also reach the cut-off.',
  ];
}

const rule = (key: string, exam: string, evaluation?: ExamEvaluation): EngineRule => ({
  key,
  exam,
  evaluation,
  explain: explainProfile(evaluation?.profile),
});

/** Keys the level JSON may use in `engine.examProfile`. */
export const ENGINE_RULES: Record<string, EngineRule> = {
  generic: rule('generic', 'SSC-style practice'),
  ssc: rule('ssc', 'SSC CHSL / CGL'),
  'ssc-chsl': rule('ssc-chsl', 'SSC CHSL'),
  'ssc-cgl': rule('ssc-cgl', 'SSC CGL'),
  'ssc-cgl-dest': rule('ssc-cgl-dest', 'SSC CGL DEST'),
  'rrb-ntpc': rule('rrb-ntpc', 'RRB NTPC', { profile: allowance(5, 10, 'RRB CBTST (CEN 06/2024)'), allowRetype: true }),
  'capf-hcm': rule('capf-hcm', 'CAPF HCM', { profile: allowance(5, 10, 'CAPF HC (Ministerial) skill test') }),
  'csir-jsa': rule('csir-jsa', 'CSIR JSA', { profile: allowance(5, 10, 'CSIR JSA typing test (UR allowance)') }),
  'mp-cpct': rule('mp-cpct', 'MP CPCT', { profile: { kind: 'nwpm', source: 'MP CPCT assessment formula' } }),
  'delhi-hc': rule('delhi-hc', 'Delhi High Court', { profile: mistakePct(3, 'Delhi High Court notice (practice estimate)') }),
  'sc-jca': rule('sc-jca', 'Supreme Court JCA', { profile: mistakePct(3, 'Supreme Court JCA notice (practice estimate)') }),
  'hp-hc': rule('hp-hc', 'HP High Court', { profile: mistakePct(10, 'HP High Court typing instructions (practice estimate)') }),
  // Court typing tests (Supreme Court JCA, Delhi High Court): mistakes up to 3% of the words.
  court: rule('court', 'Court typing tests', { profile: mistakePct(3, 'Court typing test notices (practice estimate)') }),
};

/**
 * Exams a learner can pick for the full mock (progress.targetExam, set on the
 * course overview).
 */
export const TARGET_EXAMS: Array<{ key: string; label: string }> = [
  { key: 'ssc-chsl', label: 'SSC CHSL' },
  { key: 'ssc-cgl-dest', label: 'SSC CGL DEST' },
  { key: 'rrb-ntpc', label: 'RRB NTPC' },
  { key: 'mp-cpct', label: 'MP CPCT' },
  { key: 'court', label: 'Court typing tests' },
];

/**
 * The rule for a level: its own profile key, or the learner's chosen exam when
 * the level says 'target', else the SSC rule. The level page prefers the
 * level JSON's own `evaluation` (copied from the exam page) and uses this for
 * the exam name and as a fallback.
 */
export function ruleFor(profileKey: string | undefined, targetExam?: string): EngineRule {
  const key = profileKey === 'target' ? targetExam : profileKey;
  return (key && ENGINE_RULES[key]) || ENGINE_RULES.generic;
}
