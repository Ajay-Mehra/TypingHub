/// <reference types="jest" />
import { shouldHideAutoAd } from '../adPlacementGuard';

const autoAd = () => {
  const el = document.createElement('div');
  el.className = 'google-auto-placed';
  return el;
};

const mount = (html: string) => {
  document.body.innerHTML = html;
};

afterEach(() => { document.body.innerHTML = ''; });

test('an ad between sections stays', () => {
  mount('<header>nav</header><main id="m"><section>A</section><section id="b">B</section></main>');
  const ad = autoAd();
  document.getElementById('m')!.insertBefore(ad, document.getElementById('b'));
  expect(shouldHideAutoAd(ad)).toBe(false);
});

test('an ad that lands as a cell of a card grid is hidden', () => {
  mount('<header>nav</header><div id="g" style="display:grid"><a class="card">1</a><a class="card">2</a></div>');
  const ad = autoAd();
  document.getElementById('g')!.appendChild(ad);
  expect(shouldHideAutoAd(ad)).toBe(true);
});

test('an ad in a row of cards (flex row) is hidden, in a flex column it stays', () => {
  mount('<header>nav</header><div id="r" style="display:flex"><div>1</div></div><div id="c" style="display:flex;flex-direction:column"><div>1</div></div>');
  const a = autoAd();
  const b = autoAd();
  document.getElementById('r')!.appendChild(a);
  document.getElementById('c')!.appendChild(b);
  expect(shouldHideAutoAd(a)).toBe(true);
  expect(shouldHideAutoAd(b)).toBe(false);
});

test('never inside the typing test, the result sheet or the header', () => {
  mount('<header id="h">nav</header><div class="typing-test-container" id="t"></div><div class="typing-report-overlay" id="r"></div>');
  const inTest = autoAd();
  const inSheet = autoAd();
  const inHeader = autoAd();
  document.getElementById('t')!.appendChild(inTest);
  document.getElementById('r')!.appendChild(inSheet);
  document.getElementById('h')!.appendChild(inHeader);
  expect(shouldHideAutoAd(inTest)).toBe(true);
  expect(shouldHideAutoAd(inSheet)).toBe(true);
  expect(shouldHideAutoAd(inHeader)).toBe(true);
});

test('never directly above the test or above the header', () => {
  mount('<div id="top"></div><header>nav</header><main id="m"><div id="w"><div class="typing-test-container"></div></div></main>');
  const aboveHeader = autoAd();
  document.body.insertBefore(aboveHeader, document.querySelector('header'));
  const aboveTest = autoAd();
  document.getElementById('m')!.insertBefore(aboveTest, document.getElementById('w'));
  expect(shouldHideAutoAd(aboveHeader)).toBe(true);
  expect(shouldHideAutoAd(aboveTest)).toBe(true);
});

test('directly below the test is hidden; a section further down stays', () => {
  mount('<header>nav</header><main id="m"><div id="w"><div class="typing-test-container"></div></div><section id="s">guide</section></main>');
  const belowTest = autoAd();
  document.getElementById('m')!.insertBefore(belowTest, document.getElementById('s'));
  expect(shouldHideAutoAd(belowTest)).toBe(true);
  const laterAd = autoAd();
  document.getElementById('m')!.appendChild(laterAd);
  expect(shouldHideAutoAd(laterAd)).toBe(false);
});
