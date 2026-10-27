import { readInitialPassages } from '../initialPassages';

const passage = { title: '1. Public practice', content: 'Public passage. हिंदी अभ्यास।' };
function snapshot(route = '/mp-cpct-test', categories: unknown = [{ category: 'MP CPCT', passages: [passage] }]) {
  document.body.innerHTML = '';
  const data = document.createElement('script');
  data.id = 'th-initial-passages';
  data.type = 'application/json';
  data.textContent = JSON.stringify({ route, categories });
  document.body.append(data);
}

beforeEach(() => { window.history.replaceState(null, '', '/mp-cpct-test'); });
afterEach(() => { document.body.innerHTML = ''; });

test('restores the exact public category including Unicode, without a network wait', () => {
  snapshot();
  expect(readInitialPassages('MP CPCT')).toEqual([passage]);
  expect(readInitialPassages('SSC CHSL')).toEqual([]);
});

test('does not reuse the first page snapshot after in-app navigation', () => {
  snapshot();
  window.history.replaceState(null, '', '/rsmssb-ldc-test');
  expect(readInitialPassages('MP CPCT')).toEqual([]);
});

test.each(['/courses/ssc-chsl', '/custom-typing-test'])('never seeds a private or custom runner at %s', route => {
  window.history.replaceState(null, '', route);
  snapshot(route);
  expect(readInitialPassages('MP CPCT')).toEqual([]);
});

test('keeps only usable passage fields and treats malformed data as a cache miss', () => {
  snapshot('/mp-cpct-test', [{ category: 'MP CPCT', passages: [null, {}, { content: '' }, { ...passage, userId: 'not-public' }] }]);
  expect(readInitialPassages('MP CPCT')).toEqual([passage]);
  document.getElementById('th-initial-passages')!.textContent = '{invalid';
  expect(readInitialPassages('MP CPCT')).toEqual([]);
});
