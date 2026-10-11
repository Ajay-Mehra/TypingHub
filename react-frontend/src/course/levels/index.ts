/**
 * Course v2 level data, per track. PLACEHOLDER: the content task replaces the
 * stub levels below with JSON files in ./english, ./hindi-remington and
 * ./hindi-inscript (schema: ../types.ts CourseLevelV2), keeping these exports.
 */
import type { CourseLevelV2, CourseTrack } from '../types';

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

const stub = (track: CourseTrack, n: number, finalLevel?: number): CourseLevelV2[] =>
  Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    track,
    unit: Math.floor(i / 4) + 1,
    unitTitle: `Unit ${Math.floor(i / 4) + 1}`,
    title: `Level ${i + 1}`,
    subtitle: '',
    newKeys: [],
    allowedKeys: 'all',
    mode: finalLevel === i + 1 ? 'final' : 'lesson',
    screens: [{ kind: 'check', title: 'Check', text: 'asdf jkl' }],
    pass: { minWpm: 8, minAccuracy: 90 },
    goal: { wpm: 15, accuracy: 97 },
    tips: [],
    minutes: 10,
  }));

export const TRACK_LEVELS: Record<CourseTrack, CourseLevelV2[]> = {
  english: stub('english', 30, 30),
  'hindi-remington': stub('hindi-remington', 20),
  'hindi-inscript': stub('hindi-inscript', 16),
};

export const TRACKS: TrackMeta[] = [
  { track: 'english', label: 'English', detail: 'QWERTY · 30 levels', basePath: '/courses/complete-typing-course/level', units: [] },
  { track: 'hindi-remington', label: 'Hindi Remington / Kruti Dev', detail: 'Typewriter layout', basePath: '/courses/complete-typing-course/hindi-remington/level', units: [] },
  { track: 'hindi-inscript', label: 'Hindi Inscript (Mangal)', detail: 'Phonetic layout', basePath: '/courses/complete-typing-course/hindi-inscript/level', units: [] },
];

export const levelPath = (track: CourseTrack, id: number) =>
  `${(TRACKS.find((t) => t.track === track) || TRACKS[0]).basePath}/${id}`;

export const practicePath = (track: CourseTrack) => `/courses/complete-typing-course/practice/${track}`;

export const getLevel = (track: CourseTrack, id: number): CourseLevelV2 | undefined =>
  TRACK_LEVELS[track]?.find((l) => l.id === id);
