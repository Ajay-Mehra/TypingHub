/**
 * Course v2 level data, per track. One JSON file per level in ./english,
 * ./hindi-remington and ./hindi-inscript (schema: ../types.ts CourseLevelV2;
 * checked by ../__tests__/content.test.ts).
 *
 * allowedKeys convention:
 *  - English: the literal characters a lesson text may contain (lowercase
 *    letters, capitals once Shift is taught, punctuation, digits), with
 *    'space' for the space bar.
 *  - Hindi: the US key characters of the layout ('A' = Shift+A), with
 *    'space'. Remington lists GAIL keys; Kruti Dev differs on a few signs.
 *  - 'all' from the fluency unit on.
 */
import type { CourseLevelV2, CourseTrack } from '../types';
import en1 from './english/level1.json';
import en2 from './english/level2.json';
import en3 from './english/level3.json';
import en4 from './english/level4.json';
import en5 from './english/level5.json';
import en6 from './english/level6.json';
import en7 from './english/level7.json';
import en8 from './english/level8.json';
import en9 from './english/level9.json';
import en10 from './english/level10.json';
import en11 from './english/level11.json';
import en12 from './english/level12.json';
import en13 from './english/level13.json';
import en14 from './english/level14.json';
import en15 from './english/level15.json';
import en16 from './english/level16.json';
import en17 from './english/level17.json';
import en18 from './english/level18.json';
import en19 from './english/level19.json';
import en20 from './english/level20.json';
import en21 from './english/level21.json';
import en22 from './english/level22.json';
import en23 from './english/level23.json';
import en24 from './english/level24.json';
import en25 from './english/level25.json';
import en26 from './english/level26.json';
import en27 from './english/level27.json';
import en28 from './english/level28.json';
import en29 from './english/level29.json';
import en30 from './english/level30.json';
import rem1 from './hindi-remington/level1.json';
import rem2 from './hindi-remington/level2.json';
import rem3 from './hindi-remington/level3.json';
import rem4 from './hindi-remington/level4.json';
import rem5 from './hindi-remington/level5.json';
import rem6 from './hindi-remington/level6.json';
import rem7 from './hindi-remington/level7.json';
import rem8 from './hindi-remington/level8.json';
import rem9 from './hindi-remington/level9.json';
import rem10 from './hindi-remington/level10.json';
import rem11 from './hindi-remington/level11.json';
import rem12 from './hindi-remington/level12.json';
import rem13 from './hindi-remington/level13.json';
import rem14 from './hindi-remington/level14.json';
import rem15 from './hindi-remington/level15.json';
import rem16 from './hindi-remington/level16.json';
import rem17 from './hindi-remington/level17.json';
import rem18 from './hindi-remington/level18.json';
import rem19 from './hindi-remington/level19.json';
import rem20 from './hindi-remington/level20.json';
import ins1 from './hindi-inscript/level1.json';
import ins2 from './hindi-inscript/level2.json';
import ins3 from './hindi-inscript/level3.json';
import ins4 from './hindi-inscript/level4.json';
import ins5 from './hindi-inscript/level5.json';
import ins6 from './hindi-inscript/level6.json';
import ins7 from './hindi-inscript/level7.json';
import ins8 from './hindi-inscript/level8.json';
import ins9 from './hindi-inscript/level9.json';
import ins10 from './hindi-inscript/level10.json';
import ins11 from './hindi-inscript/level11.json';
import ins12 from './hindi-inscript/level12.json';
import ins13 from './hindi-inscript/level13.json';
import ins14 from './hindi-inscript/level14.json';
import ins15 from './hindi-inscript/level15.json';
import ins16 from './hindi-inscript/level16.json';

export interface TrackMeta {
  track: CourseTrack;
  /** Tab label, e.g. "English". */
  label: string;
  /** Sub label, e.g. "QWERTY · 30 levels". */
  detail: string;
  /** Route segment: English keeps /level/:id; Hindi uses /:track/level/:id. */
  basePath: string;
  units: Array<{ unit: number; title: string; summary: string }>;
}

// JSON imports widen literal unions (mode, kind, evaluation.profile.kind) to
// string; the content test validates every field, so the cast is safe.
const asLevels = (list: unknown[]): CourseLevelV2[] => list as CourseLevelV2[];

export const TRACK_LEVELS: Record<CourseTrack, CourseLevelV2[]> = {
  english: asLevels([
  en1, en2, en3, en4, en5, en6, en7, en8, en9, en10,
  en11, en12, en13, en14, en15, en16, en17, en18, en19, en20,
  en21, en22, en23, en24, en25, en26, en27, en28, en29, en30,
  ]),
  'hindi-remington': asLevels([
  rem1, rem2, rem3, rem4, rem5, rem6, rem7, rem8, rem9, rem10,
  rem11, rem12, rem13, rem14, rem15, rem16, rem17, rem18, rem19, rem20,
  ]),
  'hindi-inscript': asLevels([
  ins1, ins2, ins3, ins4, ins5, ins6, ins7, ins8, ins9, ins10,
  ins11, ins12, ins13, ins14, ins15, ins16,
  ]),
};

export const TRACKS: TrackMeta[] = [
  {
    track: 'english',
    label: 'English',
    detail: 'QWERTY · 30 levels',
    basePath: '/courses/complete-typing-course/level',
    units: [
      { unit: 1, title: 'Home row', summary: 'F J and Space, then D K, S L, A ; and G H: every finger on its home key, first words.' },
      { unit: 2, title: 'Top row', summary: 'R U, E I, T Y, W O and Q P, reached from the home row; everyday words and short sentences.' },
      { unit: 3, title: 'Bottom row', summary: 'V M, B N, C X with comma and full stop, then Z and the whole alphabet. Keyboard hints fade.' },
      { unit: 4, title: 'Shift and capitals', summary: 'Left Shift for right-hand capitals, right Shift for left-hand ones; sentence starts and proper nouns.' },
      { unit: 5, title: 'Punctuation', summary: 'Colon, apostrophe and quotes, then hyphen, slash, question mark, brackets and ampersand.' },
      { unit: 6, title: 'Numbers and symbols', summary: 'The number row by reach, dates and years, then % $ @ # * and the number formats exam passages use.' },
      { unit: 7, title: 'Fluency', summary: 'Common letter patterns, frequent and official words, your weak keys and full paragraphs.' },
      { unit: 8, title: 'Exam skills', summary: 'Backspace-off typing, key depressions, SSC/RRB/CPCT mistake rules, 10 and 15-minute endurance and a full mock.' },
      { unit: 9, title: 'Final certificate test', summary: 'The server-scored attempt: 30 WPM and 95% accuracy for the TypingHub certificate.' },
    ],
  },
  {
    track: 'hindi-remington',
    label: 'Hindi Remington / Kruti Dev',
    detail: 'Typewriter layout · 20 levels',
    basePath: '/courses/complete-typing-course/hindi-remington/level',
    units: [
      { unit: 1, title: 'Home row', summary: 'क ा र ि, स े य ं and ह ी ै with the danda; ि typed before its letter.' },
      { unit: 2, title: 'Top row', summary: 'न प व ल, म त ज ु ू, then च, the half ख् and the comma.' },
      { unit: 3, title: 'Bottom row', summary: 'अ इ उ ए द ब ग, then rakar and the half letters ण् ध् श् ष्.' },
      { unit: 4, title: 'Typewriter rules', summary: 'ि before whole clusters, half letter + ा = full letter (थ भ घ), and vowels built from parts (ो ौ आ ओ औ ऊ ऐ).' },
      { unit: 5, title: 'Shift layer', summary: 'Reph after its syllable, chandrabindu and halant, the Shift half letters, then ट ठ ड ढ छ झ फ and the nukta.' },
      { unit: 6, title: 'Conjunct keys', summary: 'त्र द्ध श्र ज्ञ द्व रू क्ष द्य, ृ and ऋ, with the keys where Kruti Dev differs.' },
      { unit: 7, title: 'Numbers and words', summary: 'Digits, dates and the hyphen, the most frequent Hindi words, weak keys and paragraphs.' },
      { unit: 8, title: 'Exam skills', summary: 'Unicode (Mangal) exam passages, Hindi mistake rules and a 10-minute mock.' },
    ],
  },
  {
    track: 'hindi-inscript',
    label: 'Hindi Inscript (Mangal)',
    detail: 'Phonetic layout · 16 levels',
    basePath: '/courses/complete-typing-course/hindi-inscript/level',
    units: [
      { unit: 1, title: 'Home row', summary: 'क र त प with े ो, then च ट ि ु: consonants on the right hand, vowel signs on the left.' },
      { unit: 2, title: 'Top row and danda', summary: 'ा ी ू ै ौ and the danda, then ह ग द ज ब ड.' },
      { unit: 3, title: 'Bottom row and halant', summary: 'म न व ल स य ं, then halant for conjuncts, the nukta and the comma.' },
      { unit: 4, title: 'Shift consonants', summary: 'Aspirates on the same keys with Shift: ख थ छ ठ फ भ, then घ ध झ ढ ण श ष.' },
      { unit: 5, title: 'Shift vowels', summary: 'अ आ इ ई उ ऊ ए ऐ ओ औ and the chandrabindu.' },
      { unit: 6, title: 'Conjuncts and signs', summary: 'क्ष त्र ज्ञ श्र on the number row, ृ ऋ ॉ and the visarga.' },
      { unit: 7, title: 'Numbers and words', summary: 'Digits, dates and the hyphen, the most frequent Hindi words, weak keys and paragraphs.' },
      { unit: 8, title: 'Exam skills', summary: 'Unicode (Mangal) exam passages, Hindi mistake rules and a 10-minute mock.' },
    ],
  },
];

export const levelPath = (track: CourseTrack, id: number) =>
  `${(TRACKS.find((t) => t.track === track) || TRACKS[0]).basePath}/${id}`;

export const practicePath = (track: CourseTrack) => `/courses/complete-typing-course/practice/${track}`;

export const getLevel = (track: CourseTrack, id: number): CourseLevelV2 | undefined =>
  TRACK_LEVELS[track]?.find((l) => l.id === id);
