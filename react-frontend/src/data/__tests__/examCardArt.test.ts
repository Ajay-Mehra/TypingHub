import { readFileSync } from 'fs';
import { join } from 'path';
import { COURSE_ROUTE_MAP } from '../../utils/coursePlans';
import { EXAM_TEST_COURSE } from '../../utils/examCourseMap';
import { PHOTO_CREDITS } from '../examArtCredits';
import { artForCourse, artForTestPath, examArtSrc } from '../examCardArt';

test('each exam has its own cover and shares it with the matching course', () => {
  const exams = new Set(Object.values(EXAM_TEST_COURSE));
  for (const [path, id] of Object.entries(EXAM_TEST_COURSE)) {
    expect(artForTestPath(path)).toBe(id);
    expect(artForTestPath(path + '/')).toBe(artForCourse(id));
  }
  expect(new Set(Array.from(exams, artForCourse)).size).toBe(exams.size);
});

test('each course and its aliases resolve to a credited cover', () => {
  const keys = PHOTO_CREDITS.map(c => c.key);
  const courses = Object.keys(COURSE_ROUTE_MAP);
  expect(new Set(keys).size).toBe(keys.length);
  expect(new Set(courses.map(artForCourse))).toEqual(new Set(keys));
  for (const id of courses) {
    if (id !== 'complete-typing-course') expect(artForCourse(id)).not.toBe('complete-typing-course');
  }
  expect(artForCourse('junior-court-assistant')).toBe(artForCourse('supreme-court'));
  expect(artForCourse('banking-exam')).toBe(artForCourse('banking-exams'));
});

test('both responsive WebP files exist for every credit', () => {
  for (const { key } of PHOTO_CREDITS) {
    for (const width of [320, 640] as const) {
      const url = examArtSrc(key, width).split('?')[0];
      const bytes = readFileSync(join(__dirname, '../../../public', url));
      expect(bytes.toString('ascii', 8, 12)).toBe('WEBP');
    }
  }
});
