import { matchesExamSearch } from '../examSearch';
import { courseForTestPath, freeTestForCourse } from '../examCourseMap';
import { getCourseRoute } from '../coursePlans';
import { coursePassageSummary } from '../coursePassages';

test.each(['MPHC', 'MP HC', 'MP High Court', 'AG3', 'AG III', 'AG-3', 'Assistant Grade 3',
  'MPHC Assistant Grade-III', 'M.P. High Court', 'Madhya Pradesh High Court', 'सहायक ग्रेड ३'])(
  'MPHC alias %s is scoped to its own card', term => {
    expect(matchesExamSearch('mp-high-court', term, 'Court')).toBe(true);
    expect(matchesExamSearch('district-court', term, 'Court')).toBe(false);
  });

test('free and paid MPHC routes map to a Hindi-only bank', () => {
  const id = 'mp-high-court';
  expect(courseForTestPath('/mp-high-court-test')).toBe(id);
  expect(freeTestForCourse(id)).toBe('/mp-high-court-test');
  expect(getCourseRoute(id)).toBe('/courses/mp-high-court');
  expect(coursePassageSummary(id)).toBe('100+ premium Hindi passages');
  expect(matchesExamSearch(id, 'steno', 'Court')).toBe(false);
  expect(matchesExamSearch('ssc-cgl', 'SSC CGL', 'SSC CGL Test')).toBe(true);
});
