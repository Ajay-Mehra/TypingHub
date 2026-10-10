/**
 * Exam-Day Simulation presets.
 *
 * Every rule of the simulated run-up is data here, not code, and every value
 * names how it is known: 'official' (a notice or instruction sheet),
 * 'observed' (the official CPCT mock, walked through on 10 Oct 2026) or
 * 'reconstructed' (inferred from other recruiters' TCS documents or coaching
 * descriptions). Research: docs/reports/Exam day typing test flow.md.
 *
 * Scoring is not invented here: `engine` copies the config of the exam's own
 * practice page (src/pages/<Exam>Test.tsx), so a simulation and the practice
 * page judge an attempt by the same rule (src/typing/examProfiles.ts).
 */
import type { ExamEvaluation } from '../typing/examProfiles';
import type { HindiLayout } from '../typing/hindiKeymaps';

export type Evidence = 'official' | 'observed' | 'reconstructed';

export interface Sourced<T> {
  value: T;
  evidence: Evidence;
  source: string;
}

export type ExamDayLanguage = 'english' | 'hindi';
export type ExamHindiLayout = Exclude<HindiLayout, 'system'>;

/** full: Backspace anywhere; within-word: only in the word being typed; locked: no editing keys. */
export type EditingRule = 'full' | 'within-word' | 'locked';
/** none: plain passage; words: green/red words; cpct: words plus yellow current word and counters. */
export type LiveFeedback = 'none' | 'words' | 'cpct';
/** What happens at the passage's last word. */
export type PassageEnd = 'auto-submit' | 'cap' | 'retype' | 'submit-after-full';
export type CloseOutStep = 'submitted' | 'self-verification' | 'exam-summary';

export interface PhaseTiming {
  mockSeconds: number;
  breakSeconds: number;
  testSeconds: number;
}

export interface ExamDayPreset {
  id: string;
  /** Card title. */
  name: string;
  /** Exam name in the exam window's header. */
  examName: string;
  /** What the test is ("LDC / JSA typing test"). */
  testLabel: string;
  family: 'ssc' | 'rrb' | 'cpct' | 'court';
  /** One line naming what the simulation is based on. */
  provenance: string;
  /** The exam's own practice page. */
  practicePath: string;
  languages: ExamDayLanguage[];
  /** Hindi layouts offered (first is the default); empty for English-only exams. */
  hindiLayouts: ExamHindiLayout[];
  timing: Sourced<{ english: PhaseTiming; hindi?: PhaseTiming }>;
  editing: Sourced<EditingRule>;
  feedback: Sourced<LiveFeedback>;
  passageEnd: Sourced<PassageEnd>;
  closeOut: Sourced<CloseOutStep[]>;
  /** SSC's "confirm your details" step; CPCT's mock has none. */
  confirmDetails: boolean;
  /** Instruction pages, each 6–8 short lines (CPCT splits them in two). */
  instructions: { title: string; lines: string[] }[];
  instructionSource: string;
  declaration: { text: string; note: string };
  /** One line shown on the break screen. */
  breakNote: string;
  /** Copied from the exam's practice page config. */
  engine: {
    testName: string;
    passageCategory: string;
    qualificationCriteria: { minWpm: number; minAccuracy: number };
    hindiMinWpm?: number;
    evaluation?: ExamEvaluation;
  };
}

const SSC_CHSL_SHEETS = 'SSC NR CHSL-2021 and SSC CR 2023 (v3) skill-test instructions';
const SSC_PROVENANCE = 'TCS iON-style, as used in SSC skill tests up to the 2024 cycle';

export const EXAM_DAY_PRESETS: ExamDayPreset[] = [
  {
    id: 'ssc-chsl',
    name: 'SSC CHSL Typing (TCS-era)',
    examName: 'SSC CHSL Skill Test',
    testLabel: 'LDC / JSA Typing Test',
    family: 'ssc',
    provenance: SSC_PROVENANCE,
    practicePath: '/ssc-chsl-test',
    languages: ['english', 'hindi'],
    hindiLayouts: ['remington', 'inscript', 'krutidev'],
    timing: {
      value: {
        english: { mockSeconds: 600, breakSeconds: 300, testSeconds: 600 },
        hindi: { mockSeconds: 600, breakSeconds: 300, testSeconds: 600 },
      },
      evidence: 'official',
      source: `${SSC_CHSL_SHEETS}: 10-minute mock; the break is 3, 5 or 10 minutes by region, 5 used here (SSC CR v3)`,
    },
    editing: { value: 'full', evidence: 'official', source: 'SSC CHSL instructions: Backspace and arrow keys allowed' },
    feedback: { value: 'none', evidence: 'reconstructed', source: 'No SSC document mentions highlighting; coaching sites describe none' },
    passageEnd: { value: 'cap', evidence: 'official', source: 'Older SSC sheets: do not retype a finished passage' },
    closeOut: {
      value: ['submitted', 'self-verification'],
      evidence: 'official',
      source: 'SSC NR CHSL-2021: a mandatory one-question self-verification; no score is shown',
    },
    confirmDetails: true,
    instructions: [
      {
        title: 'Instructions',
        lines: [
          'A 10-minute mock passage comes first so you can check the keyboard. It is not scored.',
          'After the mock there is a break. The actual test starts by itself when the break ends.',
          'The actual test lasts 10 minutes. The system runs the clock and saves your text at 00:00.',
          'Backspace and the arrow keys may be used to correct your text. Other special keys are blocked.',
          'Type the passage as shown: spelling, capitals, punctuation and spacing are all checked.',
          'Do not retype the passage after finishing it. Use the time left to correct mistakes.',
          'No speed or error figure is shown on screen. Results are worked out later from the saved text.',
          'After the test, answer the one-question self-verification. Skipping it can cancel candidature.',
        ],
      },
    ],
    instructionSource: `Summarised from the ${SSC_CHSL_SHEETS}.`,
    declaration: {
      text: 'I have read and understood the instructions, and I will follow them during the test.',
      note: 'Neutral paraphrase: SSC\'s on-screen declaration text has not been published.',
    },
    breakNote: 'Report any keyboard or mouse problem to the invigilator now.',
    engine: {
      testName: 'SSC CHSL',
      passageCategory: 'SSC CHSL',
      qualificationCriteria: { minWpm: 35, minAccuracy: 93 },
      hindiMinWpm: 30,
    },
  },
  {
    id: 'ssc-cgl-dest',
    name: 'SSC CGL DEST',
    examName: 'SSC CGL Skill Test',
    testLabel: 'Data Entry Speed Test (DEST)',
    family: 'ssc',
    provenance: SSC_PROVENANCE,
    practicePath: '/ssc-cgl-test',
    languages: ['english'],
    hindiLayouts: [],
    timing: {
      value: { english: { mockSeconds: 600, breakSeconds: 300, testSeconds: 900 } },
      evidence: 'reconstructed',
      source: 'CGL 2026 notice: 15-minute DEST; the mock and break follow the SSC CHSL sheets ("same run-up")',
    },
    editing: { value: 'full', evidence: 'official', source: 'SSC instructions: Backspace and arrow keys allowed' },
    feedback: { value: 'none', evidence: 'reconstructed', source: 'No SSC document mentions highlighting; coaching sites describe none' },
    passageEnd: { value: 'cap', evidence: 'official', source: 'SSC CGL 2019 instructions: input capped at the passage\'s word count' },
    closeOut: {
      value: ['submitted', 'self-verification'],
      evidence: 'official',
      source: 'SSC skill-test instructions: a mandatory one-question self-verification; no score is shown',
    },
    confirmDetails: true,
    instructions: [
      {
        title: 'Instructions',
        lines: [
          'A 10-minute mock passage comes first so you can check the keyboard. It is not scored.',
          'After the mock there is a break. The actual test starts by itself when the break ends.',
          'The DEST lasts 15 minutes and is in English only. The test submits itself at 00:00.',
          'About 2,000 key depressions in 15 minutes is the standard named in the notice.',
          'Backspace and the arrow keys may be used to correct your text. Other special keys are blocked.',
          'Typing stops at the passage\'s last word: input is capped at the passage\'s word count.',
          'No speed or error figure is shown on screen. Results are worked out later from the saved text.',
          'After the test, answer the one-question self-verification. Skipping it can cancel candidature.',
        ],
      },
    ],
    instructionSource: 'Summarised from the SSC CGL 2019 DEST instructions and the CGL 2026 notice.',
    declaration: {
      text: 'I have read and understood the instructions, and I will follow them during the test.',
      note: 'Neutral paraphrase: SSC\'s on-screen declaration text has not been published.',
    },
    breakNote: 'Report any keyboard or mouse problem to the invigilator now.',
    engine: {
      testName: 'SSC CGL',
      passageCategory: 'SSC CGL',
      qualificationCriteria: { minWpm: 27, minAccuracy: 85 },
    },
  },
  {
    id: 'rrb-ntpc',
    name: 'RRB NTPC CBTST',
    examName: 'RRB NTPC CBTST',
    testLabel: 'Computer Based Typing Skill Test',
    family: 'rrb',
    provenance: 'Reconstructed from RRB CBTST notices; RRB has published no screens',
    practicePath: '/rrb-ntpc-test',
    languages: ['english', 'hindi'],
    hindiLayouts: ['remington', 'krutidev', 'inscript'],
    timing: {
      value: {
        english: { mockSeconds: 60, breakSeconds: 300, testSeconds: 600 },
        hindi: { mockSeconds: 60, breakSeconds: 300, testSeconds: 600 },
      },
      evidence: 'official',
      source: 'RRB CEN 06/2024 CBTST instructions: 1-minute warm-up, 5-minute break (30 s under CEN 05/2024), 10-minute test',
    },
    editing: { value: 'locked', evidence: 'official', source: 'RRB CBTST notices: editing tools are not permitted' },
    feedback: { value: 'none', evidence: 'reconstructed', source: 'Coaching sites report no error highlighting or auto-scroll' },
    passageEnd: { value: 'retype', evidence: 'official', source: 'RRB CEN 05/2024: retyping from the beginning is allowed within 10 minutes' },
    closeOut: {
      value: ['submitted'],
      evidence: 'reconstructed',
      source: 'No source says what the CBTST screen shows at the end; results come later as roll-number lists',
    },
    confirmDetails: false,
    instructions: [
      {
        title: 'Instructions',
        lines: [
          'A 1-minute warm-up passage comes first. It is not scored.',
          'After a 5-minute break the 10-minute typing test starts by itself.',
          'Editing tools are not permitted: Backspace, Delete and the arrow keys do not work.',
          'If you finish the passage, you may type it again from the beginning within the 10 minutes.',
          'The standard is 30 WPM in English or 25 WPM in Hindi: at least 300 or 250 words.',
          'Mistakes up to 5% of the words typed are ignored; each further mistake removes 10 words.',
          'The test submits itself at 00:00. No score is shown on screen.',
        ],
      },
    ],
    instructionSource: 'Summarised from RRB CBTST notices CEN 05/2024 and CEN 06/2024.',
    declaration: {
      text: 'I have read and understood the instructions, and I will follow them during the test.',
      note: 'Neutral paraphrase: RRB has published no on-screen declaration.',
    },
    breakNote: 'Report any keyboard or mouse problem to the invigilator now.',
    engine: {
      testName: 'RRB NTPC Typing Test',
      passageCategory: 'RRB NTPC',
      qualificationCriteria: { minWpm: 30, minAccuracy: 95 },
      hindiMinWpm: 25,
      evaluation: {
        profile: { kind: 'allowance', allowancePct: 5, wordsPerMistake: 10, source: 'RRB CBTST (CEN 06/2024)' },
        allowRetype: true,
      },
    },
  },
  {
    id: 'mp-cpct',
    name: 'MP CPCT',
    examName: 'MP CPCT',
    testLabel: 'Typing Test',
    family: 'cpct',
    provenance: 'Based on the official CPCT mock (2017 build)',
    practicePath: '/mp-cpct-test',
    languages: ['english', 'hindi'],
    hindiLayouts: ['remington', 'inscript'],
    timing: {
      value: {
        english: { mockSeconds: 300, breakSeconds: 60, testSeconds: 900 },
        hindi: { mockSeconds: 600, breakSeconds: 300, testSeconds: 900 },
      },
      evidence: 'official',
      source: 'CPCT Exam Duration sheet: English mock 5, break 1, test 15; Hindi mock 10, break 5, test 15 minutes',
    },
    editing: { value: 'full', evidence: 'observed', source: 'CPCT mock: Backspace, Delete and arrow keys work; paste and selection are blocked' },
    feedback: {
      value: 'cpct',
      evidence: 'observed',
      source: 'CPCT mock: yellow current word, green and red words compared in position, counters, no live WPM',
    },
    passageEnd: { value: 'submit-after-full', evidence: 'observed', source: 'CPCT mock: Submit is enabled only after the whole passage is typed' },
    closeOut: {
      value: ['exam-summary'],
      evidence: 'observed',
      source: 'CPCT mock: two-step submit confirmation, then an Exam Summary of keystrokes and time',
    },
    confirmDetails: false,
    instructions: [
      {
        title: 'Instructions',
        lines: [
          'The clock is set at the server. The test ends by itself when the timer reaches 00:00.',
          'A mock passage and a break come before the actual 15-minute typing test.',
          'The word to type is highlighted in yellow. Typed words turn green when right and red when wrong.',
          'Words are compared in position: a skipped word or an extra space turns the following words red.',
          'Backspace, Delete and the arrow keys may be used. Paste and text selection are blocked.',
          'Submit works only after the whole passage is typed. Submit straight away: speed is counted to the time you submit.',
          'NWPM = correct words ÷ minutes. A wrong word simply does not count.',
        ],
      },
      {
        title: 'Other Important Instructions',
        lines: [
          'Qualifying speed is 30 NWPM in English and 20 NWPM in Hindi.',
          'Hindi is typed in Unicode on Remington (GAIL) or Inscript, as chosen when you applied.',
          'If the system locks during the test, the typing timer starts again from the beginning.',
          'Tell the invigilator at once if the keyboard, mouse or screen is not working.',
        ],
      },
    ],
    instructionSource: 'Summarised from the CPCT mock\'s on-screen instructions and the CPCT Exam Duration and Assessment Formula sheets.',
    declaration: {
      text: 'I have read and understood the instructions. My computer\'s hardware is working, and I am not carrying any prohibited gadget.',
      note: 'CPCT\'s own declaration covers working hardware and prohibited gadgets; this wording is a paraphrase.',
    },
    breakNote: 'The next group opens when the break ends.',
    engine: {
      testName: 'MP CPCT',
      passageCategory: 'MP CPCT',
      qualificationCriteria: { minWpm: 30, minAccuracy: 85 },
      hindiMinWpm: 20,
      evaluation: { profile: { kind: 'nwpm', source: 'MP CPCT assessment formula' } },
    },
  },
  {
    id: 'delhi-courts',
    name: 'Delhi courts / DDA style',
    examName: 'Delhi Courts / DDA Typing Test',
    testLabel: 'English Typing Test',
    family: 'court',
    provenance: 'Reconstructed from the DDA 2024 typing instructions and the 2020 Delhi district-court test',
    practicePath: '/delhi-high-court-test',
    languages: ['english'],
    hindiLayouts: [],
    timing: {
      value: { english: { mockSeconds: 120, breakSeconds: 600, testSeconds: 600 } },
      evidence: 'official',
      source: 'DDA 2024 instructions: 2-minute trial, 10-minute break, 10-minute test (Delhi courts 2020 used a 5-minute mock)',
    },
    editing: { value: 'full', evidence: 'official', source: 'DDA 2024 instructions: Backspace and arrow keys allowed' },
    feedback: {
      value: 'words',
      evidence: 'official',
      source: 'DDA 2024 and the 2020 Delhi district-court record: unrestricted mode with red and green words',
    },
    passageEnd: { value: 'auto-submit', evidence: 'official', source: 'DDA 2024: the test submits itself at 00:00' },
    closeOut: { value: ['exam-summary'], evidence: 'official', source: 'DDA 2024: a summary is shown after auto-submission' },
    confirmDetails: false,
    instructions: [
      {
        title: 'Instructions',
        lines: [
          'A 2-minute trial passage and a 10-minute break come before the 10-minute test.',
          'The timer runs at the top right. The test submits itself at 00:00 and a summary is shown.',
          'Typed words turn green when right and red when wrong, compared word by word in position.',
          'Backspace and the arrow keys may be used to correct your text.',
          'The keyboard is English (US). There is no Hindi option.',
          'The 2020 Delhi district-court test counted correct words only: 40 WPM meant 400 correct words in 10 minutes.',
          'This practice judges the result by the Delhi High Court page rule: 35 WPM with mistakes up to 3%.',
        ],
      },
    ],
    instructionSource: 'Summarised from the DDA 2024 typing instructions and the 2020 Delhi district-court record (Raghav Mann judgment).',
    declaration: {
      text: 'I have read and understood the instructions, and I will follow them during the test.',
      note: 'Neutral paraphrase: no on-screen declaration text has been published.',
    },
    breakNote: 'Report any keyboard or mouse problem to the invigilator now.',
    engine: {
      testName: 'Delhi High Court',
      passageCategory: 'Delhi High Court',
      qualificationCriteria: { minWpm: 35, minAccuracy: 97 },
      evaluation: { profile: { kind: 'mistakePct', maxPct: 3, source: 'Delhi High Court notice (practice estimate)' } },
    },
  },
];

export const getExamDayPreset = (id: string): ExamDayPreset | undefined => EXAM_DAY_PRESETS.find((p) => p.id === id);

export const presetTiming = (preset: ExamDayPreset, language: ExamDayLanguage): PhaseTiming =>
  (language === 'hindi' && preset.timing.value.hindi) || preset.timing.value.english;

export const HINDI_LAYOUT_LABELS: Record<ExamHindiLayout, string> = {
  remington: 'Remington GAIL',
  inscript: 'Inscript',
  krutidev: 'Kruti Dev',
};

/** Short unscored mock passages (CPCT's mock passages are 26 and 51 words). */
export const MOCK_PASSAGES: Record<ExamDayLanguage, string> = {
  english:
    'Before the actual test begins, every candidate types a short practice passage. It is used only to check that the keyboard, the mouse and the screen are working. Nothing typed here is saved or scored, so use it to settle into the chair and find a steady rhythm.',
  hindi:
    'मुख्य परीक्षा से पहले हर अभ्यर्थी एक छोटा अभ्यास अनुच्छेद टाइप करता है। इससे केवल यह देखा जाता है कि कीबोर्ड, माउस और स्क्रीन ठीक से काम कर रहे हैं। यहाँ टाइप किया गया पाठ न सहेजा जाता है और न ही जाँचा जाता है।',
};
