import type { KeywordPage } from '../../pages/KeywordTestPage';

// Fetch only this route's guide data. The CommonJS index remains for Node
// prerender/crawler tools and must not pull every guide into the browser.
const loaders: Record<string, () => Promise<any>> = {
  'kruti-dev-typing-test': () => import(/* webpackChunkName: "keyword-kruti-dev-typing-test" */ './kruti-dev-typing-test'),
  'mangal-typing-test': () => import(/* webpackChunkName: "keyword-mangal-typing-test" */ './mangal-typing-test'),
  'remington-gail-typing-test': () => import(/* webpackChunkName: "keyword-remington-gail-typing-test" */ './remington-gail-typing-test'),
  'english-typing-test': () => import(/* webpackChunkName: "keyword-english-typing-test" */ './english-typing-test'),
  '1-minute-typing-test': () => import(/* webpackChunkName: "keyword-1-minute-typing-test" */ './1-minute-typing-test'),
  '5-minute-typing-test': () => import(/* webpackChunkName: "keyword-5-minute-typing-test" */ './5-minute-typing-test'),
  '10-minute-typing-test': () => import(/* webpackChunkName: "keyword-10-minute-typing-test" */ './10-minute-typing-test'),
  '15-minute-typing-test': () => import(/* webpackChunkName: "keyword-15-minute-typing-test" */ './15-minute-typing-test'),
  'kdph-to-wpm-calculator': () => import(/* webpackChunkName: "keyword-kdph-to-wpm-calculator" */ './kdph-to-wpm-calculator'),
  'kruti-dev-to-unicode-converter': () => import(/* webpackChunkName: "keyword-kruti-dev-to-unicode-converter" */ './kruti-dev-to-unicode-converter'),
  'unicode-to-kruti-dev-converter': () => import(/* webpackChunkName: "keyword-unicode-to-kruti-dev-converter" */ './unicode-to-kruti-dev-converter'),
  '2-minute-typing-test': () => import(/* webpackChunkName: "keyword-2-minute-typing-test" */ './2-minute-typing-test'),
  '35-wpm-typing-test': () => import(/* webpackChunkName: "keyword-35-wpm-typing-test" */ './35-wpm-typing-test'),
  '2000-key-depressions-typing-test': () => import(/* webpackChunkName: "keyword-2000-key-depressions-typing-test" */ './2000-key-depressions-typing-test'),
  'wpm-calculator': () => import(/* webpackChunkName: "keyword-wpm-calculator" */ './wpm-calculator'),
  'typing-test-paragraph': () => import(/* webpackChunkName: "keyword-typing-test-paragraph" */ './typing-test-paragraph'),
  'hindi-typing-paragraph': () => import(/* webpackChunkName: "keyword-hindi-typing-paragraph" */ './hindi-typing-paragraph'),
  '10-minute-hindi-typing-test': () => import(/* webpackChunkName: "keyword-10-minute-hindi-typing-test" */ './10-minute-hindi-typing-test'),
  'number-typing-test': () => import(/* webpackChunkName: "keyword-number-typing-test" */ './number-typing-test'),
};
const pages = new Map<string, KeywordPage>();
const pending = new Map<string, Promise<void>>();
const failures = new Map<string, Error>();

export function preloadKeywordData(slug: string): Promise<void> {
  if (pages.has(slug)) return Promise.resolve();
  if (pending.has(slug)) return pending.get(slug)!;
  if (!loaders[slug]) return Promise.reject(new Error('Unknown typing guide'));
  const request = loaders[slug]().then(module => {
    pages.set(slug, (module.default || module) as KeywordPage);
    failures.delete(slug);
  }).catch(error => { failures.set(slug, error); throw error; });
  pending.set(slug, request);
  return request;
}

export function readKeywordData(slug: string): KeywordPage {
  const page = pages.get(slug);
  if (page) return page;
  if (failures.has(slug)) throw failures.get(slug);
  throw preloadKeywordData(slug);
}
