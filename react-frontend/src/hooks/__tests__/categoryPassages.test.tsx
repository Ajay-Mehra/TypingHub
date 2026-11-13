import React from 'react';
import { renderHook, act, cleanup } from '@testing-library/react';
import { useTypingTest } from '../useTypingTest';
const originalFetch = global.fetch;
const base = { testName: 'Owned bank fixture', timeLimit: 600, passageCategory: 'Own bank',
  strictPassageCategory: true, qualificationCriteria: { minWpm: 30, minAccuracy: 90 } };
const english = [{ title: 'Own English', content: 'This reference belongs only to the requested category.' }];
const hindi = [{ title: 'अपना हिंदी पाठ', content: 'यह केवल चुनी हुई श्रेणी का अपना हिंदी अभ्यास है।' }];
const reply = (data: unknown, status = 200) => ({ ok: status === 200, status, json: async () => data });
const flush = async () => { await act(async () => { await Promise.resolve(); await Promise.resolve(); }); };
beforeEach(() => { document.body.innerHTML = ''; global.fetch = jest.fn(); });
afterEach(() => { cleanup(); global.fetch = originalFetch; document.body.innerHTML = ''; });

test.each(['empty', 'offline', 'malformed'])('%s own bank never substitutes shared/default text', async mode => {
  const fetch = global.fetch as jest.Mock;
  if (mode === 'offline') fetch.mockRejectedValue(Error('offline'));
  else fetch.mockResolvedValue(reply(mode === 'empty' ? [] : [null]));
  const { result } = renderHook(() => useTypingTest({ ...base, hindiMinWpm: 14, defaultLanguage: 'hindi' }));
  await flush();
  expect(result.current.currentPassage).toBe('');
  expect(result.current.passageAccess).toBe('unavailable');
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(decodeURIComponent(fetch.mock.calls[0][0])).toContain('/Own bank');
});

test('a missing language neither borrows shared Hindi nor uses default English', async () => {
  const fetch = global.fetch as jest.Mock; fetch.mockResolvedValue(reply(english));
  const { result, unmount } = renderHook(() => useTypingTest({ ...base, hindiMinWpm: 30, defaultLanguage: 'hindi' }));
  await flush(); expect(result.current.currentPassage).toBe(''); expect(fetch).toHaveBeenCalledTimes(1); unmount();
  fetch.mockResolvedValue(reply(hindi));
  const second = renderHook(() => useTypingTest(base)); await flush();
  expect(second.result.current.currentPassage).toBe(''); expect(fetch).toHaveBeenCalledTimes(2);
});

test('network retry keeps only the last valid own-category reference', async () => {
  const fetch = global.fetch as jest.Mock; fetch.mockResolvedValue(reply(english));
  const { result } = renderHook(() => useTypingTest(base)); await flush();
  expect(result.current.currentPassage).toBe(english[0].content);
  fetch.mockRejectedValue(Error('offline'));
  await act(async () => { await result.current.reloadPassages(); });
  expect(result.current.currentPassage).toBe(english[0].content);
  expect(fetch).toHaveBeenCalledTimes(2);
});

test('switching categories cannot restore the preceding category cache', async () => {
  const fetch = global.fetch as jest.Mock; fetch.mockResolvedValue(reply(english));
  const { result, rerender } = renderHook(({ category }) => useTypingTest({ ...base, passageCategory: category }),
    { initialProps: { category: 'Own A' } });
  await flush(); expect(result.current.currentPassage).toBe(english[0].content);
  fetch.mockRejectedValue(Error('offline')); rerender({ category: 'Own B' }); await flush();
  expect(result.current.currentPassage).toBe(''); expect(result.current.passageAccess).toBe('unavailable');
});

test.each([401, 403])('an explicit %s clears private cache before an unsuccessful retry', async status => {
  const fetch = global.fetch as jest.Mock; fetch.mockResolvedValue(reply(english));
  const { result } = renderHook(() => useTypingTest(base)); await flush();
  fetch.mockResolvedValue(reply({}, status)); await act(async () => { await result.current.reloadPassages(); });
  expect(result.current.passageAccess).toBe(status === 401 ? 'signin' : 'locked');
  expect(result.current.currentPassage).toBe('');
  fetch.mockRejectedValue(Error('offline')); await act(async () => { await result.current.reloadPassages(); });
  expect(result.current.currentPassage).toBe('');
});

test('a late response from the preceding category cannot replace the current bank', async () => {
  let finishOld!: (value: unknown) => void;
  (global.fetch as jest.Mock).mockImplementationOnce(() => new Promise(resolve => { finishOld = resolve; }))
    .mockResolvedValue(reply(hindi));
  const { result, rerender } = renderHook(({ category }) => useTypingTest({ ...base,
    passageCategory: category, defaultLanguage: 'hindi', hindiMinWpm: 14 }),
  { initialProps: { category: 'Own A' } });
  rerender({ category: 'Own B' }); await flush();
  expect(result.current.currentPassage).toBe(hindi[0].content);
  await act(async () => { finishOld(reply(english)); });
  expect(result.current.currentPassage).toBe(hindi[0].content);
  expect(result.current.passageAccess).toBe('ok');
});

test('reloading an own bank cannot replace the reference of a running attempt', async () => {
  (global.fetch as jest.Mock).mockResolvedValue(reply(english));
  const { result } = renderHook(() => useTypingTest(base)); await flush();
  act(() => { result.current.startTest(); });
  expect(result.current.isRunning).toBe(true);
  (global.fetch as jest.Mock).mockResolvedValue(reply([{ title: 'New own reference', content: 'A different owned reference for the next attempt.' }]));
  await act(async () => { await result.current.reloadPassages(); });
  expect(result.current.currentPassage).toBe(english[0].content);
});

test('Hindi-only practice refuses a language change outside its own bank', async () => {
  (global.fetch as jest.Mock).mockResolvedValue(reply(hindi));
  const { result } = renderHook(() => useTypingTest({ ...base, hindiMinWpm: 14,
    defaultLanguage: 'hindi', practiceLanguages: ['hindi'] })); await flush();
  act(() => result.current.handleLanguageChange({ target: { value: 'english' } } as React.ChangeEvent<HTMLSelectElement>));
  expect(result.current.currentPassage).toBe(hindi[0].content); expect(result.current.language).toBe('hindi');
});

test('legacy non-opted-in fallback remains available', async () => {
  (global.fetch as jest.Mock).mockResolvedValue(reply([]));
  const { result } = renderHook(() => useTypingTest({ ...base, strictPassageCategory: false })); await flush();
  expect(result.current.currentPassage.length).toBeGreaterThan(0);
});

test.each(['english', 'hindi'] as const)('%s own bank starts at Easy and selection still maps to the right reference', async language => {
  const content = language === 'hindi' ? 'यह अपना हिंदी संदर्भ है।' : 'This is an owned English reference.';
  const rows = (['medium', 'hard', 'easy'] as const).map((difficulty, i) => ({
    title: `${i + 1}. ${difficulty}`, content: `${content} ${difficulty}`, difficulty,
  }));
  (global.fetch as jest.Mock).mockResolvedValue(reply(rows));
  const { result } = renderHook(() => useTypingTest({ ...base, hindiMinWpm: 30, defaultLanguage: language }));
  await flush();
  expect(result.current.passages.map(p => p.difficulty)).toEqual(['easy', 'medium', 'hard']);
  expect(result.current.currentPassage).toBe(rows[2].content);
  act(() => result.current.handlePassageChange(1));
  expect(result.current.currentPassage).toBe(rows[0].content);
});

test('non-opted-in category retains its original initial reference order', async () => {
  const rows = [
    { title: '1. Medium', content: 'First legacy reference.', difficulty: 'medium' },
    { title: '2. Easy', content: 'Second legacy reference.', difficulty: 'easy' },
  ];
  (global.fetch as jest.Mock).mockResolvedValue(reply(rows));
  const { result } = renderHook(() => useTypingTest({ ...base, strictPassageCategory: false }));
  await flush(); expect(result.current.currentPassage).toBe(rows[0].content);
});
