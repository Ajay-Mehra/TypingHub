import { compareManagedPassages } from '../passageManagement';
import { passageChoiceOrder } from '../passagePresentation';

test('directory title order is numeric and does not mutate the source rows', () => {
  const rows = [{title:'10. Court'}, {title:'2. Court'}, {title:'1. Court'}];
  expect([...rows].sort((a,b)=>compareManagedPassages(a,b,'title')).map(p=>p.title)).toEqual(['1. Court','2. Court','10. Court']);
  expect(rows[0].title).toBe('10. Court');
  expect(compareManagedPassages(rows[0],rows[0],'title')).toBe(0);
});
test('learner options preserve source indices while ordering easy to hard', () => {
  const rows = [{passage:{difficulty:'hard' as const},index:0},{passage:{difficulty:'easy' as const},index:1},{passage:{difficulty:'medium' as const},index:2}];
  expect([...rows].sort(passageChoiceOrder).map(p=>p.index)).toEqual([1,2,0]);
  expect(compareManagedPassages(rows[0].passage, rows[1].passage, 'difficulty')).toBeGreaterThan(0);
});
