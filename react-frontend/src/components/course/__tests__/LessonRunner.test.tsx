/// <reference types="jest" />
import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import LessonRunner, { hintFor, RunnerLevel } from '../LessonRunner';
import type { LessonScreen, LevelResult, ScreenResult } from '../../../course/types';
import { initRun, planChars, planKeys, pressBackspace, pressKey, resultOf } from '../lessonEngine';
import { strokesForText } from '../courseContent';
import { TRACK_LEVELS } from '../../../course/levels';
import { COURSE_TRACKS } from '../../../course/types';

const CODE: Record<string, string> = { ' ': 'Space', ';': 'Semicolon' };
const codeFor = (ch: string) => CODE[ch] || (/[a-z]/i.test(ch) ? `Key${ch.toUpperCase()}` : '');

function setup(opts: {
  screens: LessonScreen[];
  level?: Partial<RunnerLevel>;
  track?: 'english' | 'hindi-remington';
  stepMs?: number;
  variant?: 'panel' | 'classic';
}) {
  let t = 1000;
  const step = opts.stepMs ?? 200;
  const now = () => t;
  const onLevelComplete = jest.fn<void, [LevelResult]>();
  const onNext = jest.fn();
  const level: RunnerLevel = {
    id: 4,
    unit: 1,
    track: opts.track || 'english',
    pass: { minWpm: 5, minAccuracy: 90 },
    goal: { wpm: 15, accuracy: 97 },
    ...opts.level,
  };
  render(
    <LessonRunner
      track={opts.track || 'english'}
      level={level}
      screens={opts.screens}
      hindiLayout={opts.track === 'hindi-remington' ? 'remington' : undefined}
      onLevelComplete={onLevelComplete}
      onNext={onNext}
      now={now}
      variant={opts.variant}
    />
  );
  const input = () => screen.getByRole('textbox') as HTMLTextAreaElement;
  const press = (key: string, extra: Partial<KeyboardEventInit> = {}) => {
    t += step;
    act(() => {
      fireEvent.keyDown(input(), { key, code: codeFor(key), shiftKey: key !== key.toLowerCase(), ...extra });
    });
  };
  const type = (text: string) => Array.from(text).forEach((ch) => press(ch));
  return { press, type, onLevelComplete, onNext, input };
}

// The screen result card (the classic layout also shows live boxes named WPM / Time).
const metric = (label: string) => {
  const card = document.querySelector('.lr-result') as HTMLElement;
  const dt = within(card).getByText(label);
  return (dt.parentElement?.querySelector('dd')?.textContent || '').replace(/\s+/g, ' ').trim();
};

const VARIANTS: Array<'panel' | 'classic'> = ['panel', 'classic'];
const okChars = (variant: 'panel' | 'classic') => document.querySelectorAll(variant === 'classic' ? '.char.correct' : '.lr-ch.is-ok');

describe.each(VARIANTS)('LessonRunner (%s)', (variant) => {
  it('starts the clock on the first key and shows a result card after the screen', () => {
    const { type } = setup({ variant, screens: [{ kind: 'drill', title: 'Drill: F J', text: 'fj jf' }, { kind: 'check', title: 'Check', text: 'jf' }] });
    expect(screen.getByText(/Start typing/i)).toBeTruthy();
    type('fj jf');
    expect(screen.getByText('Drill done')).toBeTruthy();
    expect(metric('First try')).toBe('100%');
    expect(metric('Accuracy')).toBe('100%');
    // 5 keys, clock from the first key: 4 x 200 ms = 0.8 s, shown as at least 1 s.
    expect(metric('Time')).toBe('1s');
    expect(screen.getByRole('status').textContent).toMatch(/first-try accuracy/);
    // Enter continues to the next screen (the card's primary button has focus).
    const cont = screen.getByRole('button', { name: /Continue/ });
    expect(document.activeElement).toBe(cont);
    act(() => { fireEvent.click(cont); });
    expect(screen.getByText('Check', { selector: '.lr-kind' })).toBeTruthy();
  });

  it('counts a corrected mistake against first-try accuracy but not final accuracy', () => {
    const { press, onLevelComplete } = setup({ variant, screens: [{ kind: 'check', title: 'Check', text: 'fjfj' }] });
    press('f');
    press('k'); // wrong
    press('Backspace');
    press('j');
    press('f');
    press('j');
    expect(metric('First try')).toBe('75%');
    expect(metric('Accuracy')).toBe('100%');
    const result = onLevelComplete.mock.calls[0][0];
    expect(result.firstTryAccuracy).toBe(75);
    expect(result.accuracy).toBe(100);
    expect(result.passed).toBe(false); // 75% < 90% pass floor
    expect(result.stars).toBe(0);
    expect(result.keyStats.j).toEqual(expect.objectContaining({ hits: 2, errors: 1 }));
    // A failed check offers Retry only; Escape retries.
    expect(screen.queryByRole('button', { name: /Level 5|Next level/ })).toBeNull();
    act(() => { fireEvent.keyDown(screen.getByRole('button', { name: /Retry/ }), { key: 'Escape' }); });
    expect(screen.getByText(/Start typing/i)).toBeTruthy();
  });

  it('gives stars from first-try accuracy and net speed on the check screen', () => {
    const fast = setup({ variant, screens: [{ kind: 'check', title: 'Check', text: 'fjfj fjfj' }], stepMs: 200 });
    fast.type('fjfj fjfj');
    const r1 = fast.onLevelComplete.mock.calls[0][0];
    expect(r1.passed).toBe(true);
    expect(r1.stars).toBe(3);
    expect(screen.getByRole('img', { name: '3 of 3 stars' })).toBeTruthy();
    const next = screen.getByRole('button', { name: /Next level/ });
    act(() => { fireEvent.click(next); });
    expect(fast.onNext).toHaveBeenCalledTimes(1);
  });

  it('gives two stars at goal accuracy below goal speed', () => {
    const slow = setup({ variant, screens: [{ kind: 'check', title: 'Check', text: 'fjfj fjfj' }], stepMs: 2000 });
    slow.type('fjfj fjfj');
    const r = slow.onLevelComplete.mock.calls[0][0];
    // 9 keys over 16 s = 6.75 WPM: above the 5 WPM floor, below the 15 WPM goal.
    expect(r.netWpm).toBeCloseTo(6.8, 1);
    expect(r.stars).toBe(2);
  });

  it('blocks paste and bulk inserts', () => {
    const { input } = setup({ variant, screens: [{ kind: 'check', title: 'Check', text: 'fjfj' }] });
    const el = input();
    act(() => {
      el.value = `${el.value}fjfj`;
      fireEvent.input(el, { inputType: 'insertFromPaste' });
    });
    expect(screen.getByText(/Pasting is off/)).toBeTruthy();
    act(() => {
      el.value = `${el.value}fjfj`;
      fireEvent.input(el, { inputType: 'insertText' });
    });
    expect(screen.getByText(/block of text/)).toBeTruthy();
    expect(screen.getByText(/Start typing/i)).toBeTruthy();
  });

  it('takes phone-keyboard input events, including Backspace', () => {
    const { input } = setup({ variant, screens: [{ kind: 'check', title: 'Check', text: 'fjfj' }] });
    const el = input();
    act(() => {
      el.value = `${el.value}f`;
      fireEvent.input(el, { inputType: 'insertText' });
    });
    expect(okChars(variant)).toHaveLength(1);
    act(() => {
      el.value = '';
      fireEvent.input(el, { inputType: 'deleteContentBackward' });
    });
    expect(okChars(variant)).toHaveLength(0);
    expect(el.value).toBe('​');
  });

  it('types Hindi through the Remington emulation and judges the keys', () => {
    const { press, onLevelComplete } = setup({ variant,
      track: 'hindi-remington',
      level: { layout: 'remington' },
      screens: [{ kind: 'check', title: 'जाँच', text: 'कि कर' }],
    });
    // कि is typed in typewriter order: f (ि) then d (क).
    press('f');
    expect(document.querySelector('.lr-typed-text')?.textContent).toBe('ि');
    press('d');
    expect(document.querySelector('.lr-typed-text')?.textContent).toBe('कि');
    press(' ');
    press('k'); // wrong: ा instead of क
    press('Backspace');
    press('d');
    press('j');
    const r = onLevelComplete.mock.calls[0][0];
    expect(r.track).toBe('hindi-remington');
    expect(r.firstTryAccuracy).toBe(80); // 4 of 5 keys right first time
    expect(r.accuracy).toBe(100);
    // Stats are per US key, so the heatmap works for Hindi too.
    expect(r.keyStats.d).toEqual(expect.objectContaining({ hits: 2, errors: 1 }));
    expect(r.keyStats.f).toEqual(expect.objectContaining({ hits: 1, errors: 0 }));
  });
});

describe('LessonRunner classic layout (level page)', () => {
  const statValue = (label: string) => {
    const box = Array.from(document.querySelectorAll('.level-live-stat')).find((el) => el.querySelector('.level-live-stat-label')?.textContent === label);
    return box?.querySelector('.level-live-stat-value')?.textContent;
  };

  it('lights the next key on the finger chart, counts errors live and shows the result as a modal', () => {
    const { press } = setup({ variant: 'classic', screens: [{ kind: 'drill', title: 'Drill', text: 'f;f' }, { kind: 'check', title: 'Check', text: 'jf' }] });
    expect(screen.getByRole('list', { name: 'Screens in this level' })).toBeTruthy();
    expect(document.querySelector('.chart-key.active')?.getAttribute('data-key')).toBe('f');
    expect(document.querySelectorAll('.finger-dot.active')).toHaveLength(1);
    press('f');
    // The ';' key lights up (its id used to be looked up as a name).
    expect(document.querySelector('.chart-key.active')?.getAttribute('data-key')).toBe(';');
    expect(document.querySelector('.level-hands-cue')?.textContent).toContain('Right little finger');
    expect(statValue('Errors')).toBe('0');
    press('k'); // wrong
    expect(statValue('Errors')).toBe('1');
    expect(statValue('First-try accuracy')).toBe('50%');
    press('Backspace');
    press(';');
    press('f');
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Drill done')).toBeTruthy();
    // The finger tracker keeps the finished screen: right pinky 0 of 1 first time.
    const pinky = Array.from(document.querySelectorAll('.finger-tracker-row')).find((el) => el.textContent?.includes('Right pinky'));
    expect(pinky?.textContent).toContain('0/1');
  });

  it('labels the keys with Devanagari and shows the key path on Hindi tracks', () => {
    setup({ variant: 'classic', track: 'hindi-remington', level: { layout: 'remington' }, screens: [{ kind: 'check', title: 'जाँच', text: 'कि' }] });
    expect(document.querySelector('[data-key="d"] .key-hi-base')?.textContent).toBe('क');
    const path = document.querySelector('.lc-keypath')?.textContent || '';
    expect(path).toContain('कि');
    expect(path).toMatch(/f.*d/);
    expect(document.querySelector('.chart-key.active')?.getAttribute('data-key')).toBe('f');
  });
});

describe('lesson engine', () => {
  it('accepts another key that gives the same Devanagari', () => {
    // Remington: Shift+A and k both type ा.
    const plan = planKeys([{ char: 'का', keys: ['d', 'k'] }], 'remington');
    let s = initRun(plan);
    s = pressKey(plan, s, 'd', 0);
    s = pressKey(plan, s, 'A', 100);
    expect(s.entries.every((e) => e.ok)).toBe(true);
    expect(s.emu.text).toBe('का');
  });

  it('plans Hindi in typewriter order on Remington and phonetic order on Inscript', () => {
    expect(strokesForText('कि', 'remington')).toEqual([{ char: 'कि', keys: ['f', 'd'] }]);
    const inscript = planKeys(strokesForText('कि', 'inscript'), 'inscript');
    expect(inscript.units).toEqual(['k', 'f']);
    let s = initRun(inscript);
    s = pressKey(inscript, s, 'k', 0);
    s = pressKey(inscript, s, 'f', 50);
    expect(s.emu.text).toBe('कि');
    expect(s.entries.every((e) => e.ok)).toBe(true);
  });

  it('Backspace undoes one unit and a finished screen is final', () => {
    const plan = planChars('ab');
    let s = initRun(plan);
    s = pressKey(plan, s, 'x', 0);
    s = pressBackspace(plan, s, 10);
    expect(s.entries).toHaveLength(0);
    s = pressKey(plan, s, 'a', 20);
    s = pressKey(plan, s, 'b', 30);
    expect(pressBackspace(plan, s, 40)).toBe(s);
    const r: ScreenResult = resultOf(plan, s);
    expect(r.firstTryAccuracy).toBe(50);
    expect(r.errorKinds).toEqual({ wrong: 1 });
  });

  it('every lesson screen of every track types cleanly key by key', () => {
    for (const track of COURSE_TRACKS) {
      for (const level of TRACK_LEVELS[track]) {
        for (const sc of level.screens || []) {
          const layout = level.layout || 'remington';
          const options = level.allowedKeys === 'all' ? {} : { allowedKeys: [...level.allowedKeys, ' '] };
          const plan = track === 'english' ? planChars(sc.text) : planKeys(strokesForText(sc.text, layout, options), layout);
          let s = initRun(plan);
          plan.units.forEach((u, i) => { s = pressKey(plan, s, u, i * 100); });
          const where = `${track} L${level.id} "${sc.title}"`;
          expect([where, s.entries.every((e) => e.ok)]).toEqual([where, true]);
          if (track !== 'english') expect([where, s.emu.text]).toEqual([where, sc.text]);
          expect(resultOf(plan, s).firstTryAccuracy).toBe(100);
        }
      }
    }
  });

  it('hint defaults fade by unit and are off on later checks', () => {
    expect(hintFor({ kind: 'newkey', title: '', text: '' }, 6)).toBe('full');
    expect(hintFor({ kind: 'words', title: '', text: '' }, 2)).toBe('full');
    expect(hintFor({ kind: 'words', title: '', text: '' }, 4)).toBe('onError');
    expect(hintFor({ kind: 'sentence', title: '', text: '' }, 7)).toBe('off');
    expect(hintFor({ kind: 'check', title: '', text: '' }, 2)).toBe('full');
    expect(hintFor({ kind: 'check', title: '', text: '' }, 3)).toBe('off');
    expect(hintFor({ kind: 'check', title: '', text: '', hint: 'onError' }, 3)).toBe('onError');
  });
});
