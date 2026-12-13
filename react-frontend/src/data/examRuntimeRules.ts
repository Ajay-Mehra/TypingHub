/** Reviewed 14 Nov 2026. Only named banks opt in. A missing editing rule is
 * deliberately left configurable; it is not evidence that an exam permits it.
 * Timers, targets and score profiles remain in each exam's own preset. */
export interface ExamInputRules {
  disableBackspace?: boolean;
  lockBackspaceSetting?: boolean;
  correctionMode?: 'current-word' | 'current-and-previous-word';
  disableDelete?: boolean;
  disableEnter?: boolean;
  allowCursorNavigation?: boolean;
  allowParagraphKeys?: boolean;
  defaultExamMode?: 'Paper Typing' | 'Screen Typing';
  singleParagraphReference?: boolean;
  maxTypedWords?: number;
  backspaceOnlyCorrection?: boolean;
  lockHindiLayout?: boolean;
  lockExamMode?: boolean;
}

const configurable: ExamInputRules = { allowCursorNavigation: true };
const allowed: ExamInputRules = { ...configurable, disableBackspace: false, lockBackspaceSetting: true };
const noEditing: ExamInputRules = { disableBackspace: true, lockBackspaceSetting: true, allowCursorNavigation: false };

const apCourt = ['AP Court Typist', 'AP Court Typist Course'] as const;
const ssscClerk = ['Punjab & Haryana High Court', 'Punjab & Haryana High Court Course'] as const;
const mpHighCourt = ['MP High Court', 'MP High Court Course'] as const;

export const REVIEWED_EXAM_BANKS = [
  ['SSC CGL', 'SSC CGL Course'], ['SSC CHSL', 'SSC CHSL Course'],
  ['RRB NTPC', 'RRB NTPC Course'], ['CSIR JSA', 'CSIR JSA Course'],
  ['Delhi Police HCM', 'Delhi Police HCM Course'], ['CAPF HCM', 'CAPF HCM Course'],
  ['UPSSSC Junior Assistant', 'UPSSSC JA Course'], ['MP CPCT', 'MP CPCT Course'],
  ['Delhi High Court', 'Delhi High Court Course'], ['supreme-court-jca', 'Junior Court Assistant Course'],
  ['DSSSB JJA', 'DSSSB JJA Course'], ['RSMSSB LDC', 'RSMSSB LDC Course'],
  ['Patna High Court', 'Patna High Court Course'], ['Rajasthan High Court', 'Rajasthan High Court Course'],
  ['Bihar Police', 'Bihar Police Course'], ['BSSC Inter Level', 'BSSC Inter Level Course'],
  ['UKSSSC Junior Assistant', 'UKSSSC JA Course'], ['MP Police ASI', 'MP Police ASI Course'],
  ['EPFO SSA', 'EPFO SSA Course'], ['DSSSB LDC', 'DSSSB LDC Course'],
  ['UP Police', 'UP Police Course'], ['KVS / NVS', 'KVS / NVS Course'],
  ['EMRS JSA', 'EMRS JSA Course'], ['AIIMS CRC', 'AIIMS CRC Course'],
  ['Allahabad High Court', 'Allahabad High Court Course'],
  mpHighCourt, apCourt, ['Telangana Court Typist', 'Telangana Court Typist Course'],
  ssscClerk, ['Bombay High Court', 'Bombay High Court Course'],
  ['HP Court Clerk', 'HP Court Clerk Course'],
  ['HPRCA Clerk', 'HPRCA Clerk Course'], ['WBPSC Clerkship', 'WBPSC Clerkship Course'],
  ['PSSSB Clerk', 'PSSSB Clerk Course'], ['Agniveer Clerk', 'Agniveer Clerk Course'],
  ['District Court', 'District Court Course'],
  ['Junior Assistant', 'Junior Assistant Course'], ['Superintendent', 'Superintendent Course'],
] as const;
const reviewed = new Set<string>([...REVIEWED_EXAM_BANKS.flatMap(pair => [...pair]), 'Banking Exams Course']);

const overrides: Record<string, ExamInputRules> = {};
const set = (categories: readonly string[], rules: ExamInputRules) => categories.forEach(c => { overrides[c] = rules; });
// SSC candidate instructions explicitly allow correction/navigation. CGL uses
// this as its practice editing setting, not a separate current CGL key notice.
set(REVIEWED_EXAM_BANKS[0], { ...allowed, allowParagraphKeys: true });
set(REVIEWED_EXAM_BANKS[1], { ...allowed, allowParagraphKeys: true });
// CEN 05/2024 and 06/2024: no editing tools. Do not apply to all later CENs.
set(REVIEWED_EXAM_BANKS[2], noEditing);
// Historical Dec2024 original instruction scan, para12 (mirrored on IndiaTyping).
set(REVIEWED_EXAM_BANKS[6], { correctionMode: 'current-and-previous-word', lockBackspaceSetting: true, allowCursorNavigation: false });
// RSSB 2026 PhaseII item10 and Rajasthan HC Jan2026 instructions p3.
set(REVIEWED_EXAM_BANKS[11], { correctionMode: 'current-word', lockBackspaceSetting: true, allowCursorNavigation: false });
set(REVIEWED_EXAM_BANKS[13], { correctionMode: 'current-word', lockBackspaceSetting: true, disableDelete: true, disableEnter: true, allowCursorNavigation: false });
// Archived official EPFO direct-SSA2023 instructions: correction throughout.
set(REVIEWED_EXAM_BANKS[18], allowed);
// UPPRPB Jan2026 explicitly requires paragraph indentation with Tab; its
// Backspace policy is unstated. CRE-5 Annexure V explicitly permits Backspace.
set(REVIEWED_EXAM_BANKS[20], { ...configurable, allowParagraphKeys: true });
set(REVIEWED_EXAM_BANKS[23], { ...allowed, allowParagraphKeys: true });
// AP skill-test instructions (Feb 2026) use a supplied paper and continuous input.
set(apCourt, { ...noEditing, disableDelete: true, disableEnter: true, defaultExamMode: 'Paper Typing', singleParagraphReference: true, maxTypedWords: 450 });
// SSSC's published CPT criteria use a supplied paper.
set(ssscClerk, { defaultExamMode: 'Paper Typing' });
// MP High Court district courts AG-III 2026, section D(d), notes 2–7.
set(mpHighCourt, {
  ...allowed,
  defaultExamMode: 'Screen Typing',
  lockExamMode: true,
  lockHindiLayout: true,
  allowCursorNavigation: false,
  disableDelete: true,
  backspaceOnlyCorrection: true,
  maxTypedWords: 350,
});

export function applyReviewedExamRules<T extends { passageCategory: string; customPassage?: string }>(config: T): T & ExamInputRules & { strictPassageCategory?: boolean } {
  if (!reviewed.has(config.passageCategory) || config.customPassage) return config;
  return { ...config, strictPassageCategory: true, ...configurable, ...overrides[config.passageCategory] };
}
