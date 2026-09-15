import level1 from './level1.json';
import level2 from './level2.json';
import level3 from './level3.json';
import level4 from './level4.json';
import level5 from './level5.json';
import level6 from './level6.json';
import level7 from './level7.json';
import level8 from './level8.json';
import level9 from './level9.json';
import level10 from './level10.json';
import level11 from './level11.json';
import level12 from './level12.json';
import level13 from './level13.json';
import level14 from './level14.json';
import level15 from './level15.json';
import level16 from './level16.json';
import level17 from './level17.json';
import level18 from './level18.json';
import level19 from './level19.json';
import level20 from './level20.json';
import level21 from './level21.json';
import level22 from './level22.json';
import level23 from './level23.json';
import level24 from './level24.json';
import level25 from './level25.json';
import level26 from './level26.json';
import level27 from './level27.json';
import level28 from './level28.json';
import level29 from './level29.json';
import level30 from './level30.json';

export const COMPLETE_COURSE_LEVELS = [
  level1, level2, level3, level4, level5, level6, level7, level8, level9, level10,
  level11, level12, level13, level14, level15, level16, level17, level18, level19, level20,
  level21, level22, level23, level24, level25, level26, level27, level28, level29, level30
];

export function coursePhaseForLevel(level: number): { phase: number; phaseName: string } {
  if (level <= 6) return { phase: 1, phaseName: 'Home Row & Top Row' };
  if (level <= 10) return { phase: 2, phaseName: 'Bottom Row & Keyboard Mix' };
  if (level <= 14) return { phase: 3, phaseName: 'Number Row & First Words' };
  if (level <= 20) return { phase: 4, phaseName: 'Full Keyboard Flow' };
  if (level <= 25) return { phase: 5, phaseName: 'Paragraph & Speed Training' };
  return { phase: 6, phaseName: 'Real Exam Training' };
}

export function courseDifficultyForLevel(level: number): 'Beginner' | 'Intermediate' | 'Advanced' {
  if (level <= 13) return 'Beginner';
  if (level <= 23) return 'Intermediate';
  return 'Advanced';
}

export function toCourseDurationDisplay(duration: string): string {
  return String(duration || '').replace(/-/g, '–');
}
