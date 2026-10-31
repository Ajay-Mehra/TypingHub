import fs from 'fs';
import path from 'path';
import { isTypingTestPage, needsFreshAdPage } from '../adFreshLoad';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { keywordPages } = require('../../data/keywordPages');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const examUniqueCopy = require('../../data/examUniqueCopy');

describe('isTypingTestPage', () => {
  test('every exam test page and the main test pages count', () => {
    const exams = Object.keys(examUniqueCopy.examUniqueCopy || examUniqueCopy.default || examUniqueCopy);
    expect(exams.length).toBeGreaterThan(30);
    for (const slug of exams) expect(isTypingTestPage(`/${slug}`)).toBe(true);
    for (const p of ['/typing-test', '/hindi-typing-test', '/live-typing-test', '/typing-certificate-test',
      '/create-test', '/live-exam/abc123', '/typing-test/']) {
      expect(isTypingTestPage(p)).toBe(true);
    }
  });

  test('keyword pages count exactly when they carry the typing engine', () => {
    for (const page of keywordPages) {
      expect([page.slug, isTypingTestPage(`/${page.slug}`)]).toEqual([page.slug, Boolean(page.engine)]);
    }
  });

  test('every App route that renders a test page is covered', () => {
    const app = fs.readFileSync(path.join(__dirname, '../../App.tsx'), 'utf8');
    const routes = Array.from(app.matchAll(/path="(\/[^"]*-test)"/g)).map((m) => m[1]);
    expect(routes.length).toBeGreaterThan(30);
    for (const r of routes) {
      if (r === '/exam-wise-test') continue;
      expect([r, isTypingTestPage(r)]).toEqual([r, true]);
    }
  });

  test('listing, calculator and ordinary pages do not count', () => {
    for (const p of ['/', '/exam-wise-test', '/wpm-calculator', '/kdph-to-wpm-calculator',
      '/kruti-dev-to-unicode-converter', '/blog', '/blog/ssc-cgl-dest-typing-test-guide', '/typegear', '/about-us']) {
      expect([p, isTypingTestPage(p)]).toEqual([p, false]);
    }
  });
});

describe('needsFreshAdPage', () => {
  const AD_FREE = /^\/(courses(\/|$)|typing-course(\/|$)|user(\/|$))/;
  const win = (loadedAt?: string) => ({
    thAdsAllowed: (p: string) => !AD_FREE.test(p),
    thAdsLoadedPath: loadedAt,
  }) as unknown as Window;
  const withScript = { getElementById: (id: string) => (id === 'th-google-adsense' ? ({} as HTMLElement) : null) };
  const noScript = { getElementById: () => null };

  test('an ad-free page reached in-app after ads started elsewhere reloads', () => {
    expect(needsFreshAdPage('/courses/ssc-cgl', win('/'), withScript)).toBe(true);
    expect(needsFreshAdPage('/typing-course', win('/blog'), withScript)).toBe(true);
  });

  test('a typing test opens in-app without a reload (anchor ads are off site-wide)', () => {
    expect(needsFreshAdPage('/ssc-cgl-test', win('/'), withScript)).toBe(false);
    expect(needsFreshAdPage('/typing-test', win('/blog'), withScript)).toBe(false);
  });

  test('side rail reload is disabled and live-typing-test opens in-app', () => {
    const wide = (loadedAt: string, innerWidth: number) => ({ ...win(loadedAt), innerWidth }) as unknown as Window;
    expect(needsFreshAdPage('/live-typing-test', wide('/', 1920), withScript)).toBe(false);
    expect(needsFreshAdPage('/create-test/', wide('/blog', 1280), withScript)).toBe(false);
    expect(needsFreshAdPage('/create-test', wide('/', 1100), withScript)).toBe(false);
    expect(needsFreshAdPage('/live-typing-test', wide('/live-typing-test', 1920), withScript)).toBe(false);
    expect(needsFreshAdPage('/live-exam/abc', wide('/', 1920), withScript)).toBe(false);
  });

  test('no reload before ads load, on the page that loaded them, or on ordinary pages', () => {
    expect(needsFreshAdPage('/ssc-cgl-test', win(undefined), noScript)).toBe(false);
    expect(needsFreshAdPage('/ssc-cgl-test', win('/ssc-cgl-test'), withScript)).toBe(false);
    expect(needsFreshAdPage('/ssc-cgl-test/', win('/ssc-cgl-test'), withScript)).toBe(false);
    expect(needsFreshAdPage('/blog', win('/'), withScript)).toBe(false);
    expect(needsFreshAdPage('/exam-wise-test', win('/'), withScript)).toBe(false);
  });
});

test('no stylesheet hides placed AdSense ads', () => {
  const css = fs.readFileSync(path.join(__dirname, '../../index.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  expect(css).not.toMatch(/adsbygoogle|google-auto-placed|data-anchor-status/);
});
