import React, { useCallback, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faKeyboard,
  faClock,
  faTable,
  faLightbulb,
  faQuestionCircle,
  faFont,
  faGlobe,
  faMobileAlt,
  faListCheck,
  faLink,
  faCheckCircle,
  faChartLine,
  faLanguage,
  faCog,
  faPenToSquare,
} from '@fortawesome/free-solid-svg-icons';
import TypingEngine from '../components/common/TypingEngine';
import SectionHead from '../components/common/SectionHead';
import FaqList from '../components/common/FaqList';
import '../styles/th-system.css';
import './TypingTest.css';
import '../components/common/TrustExploreLinks.css';
import AdSlot from '../components/common/AdSlot';
import './KeywordTestPage.css';
import { readKeywordData } from '../data/keywordPages/loadKeywordData';
import { krutiToUnicode, krutiUnsupportedChars, unicodeToKruti } from '../typing/krutidevConvert';
import { SSC_TYPING, computeGrossWpm, computeNetWpm } from '../typing/sscFormulas';
import { normalPracticeConfig } from '../utils/normalPracticeConfig';
import { PassageDetails } from '../utils/passagePresentation';
import PassageAttribution from '../components/common/PassageAttribution';
const { normalPracticeBySlug } = require('../data/normalPracticeProfiles') as typeof import('../data/normalPracticeProfiles');


const ICONS: Record<string, IconDefinition> = {
  keyboard: faKeyboard,
  clock: faClock,
  table: faTable,
  lightbulb: faLightbulb,
  question: faQuestionCircle,
  font: faFont,
  globe: faGlobe,
  mobile: faMobileAlt,
  list: faListCheck,
  link: faLink,
  check: faCheckCircle,
  chart: faChartLine,
  language: faLanguage,
  cog: faCog,
  pen: faPenToSquare,
};
const icon = (name?: string) => ICONS[name || ''] || faKeyboard;

interface Card { color?: string; icon?: string; pill?: string; title: string; text: string }
interface Row { cells: string[]; link?: string }
type Section =
  | { type: 'cards'; id: string; icon?: string; title: string; sub?: string; badge?: string; cards: Card[] }
  | { type: 'table'; id: string; icon?: string; title: string; sub?: string; badge?: string; headers: string[]; rows: Row[]; firstColumnLang?: string }
  | { type: 'note'; strong?: string; text: string }
  | { type: 'list'; id: string; icon?: string; title: string; sub?: string; badge?: string; items: string[] }
  | { type: 'kdphCalculator'; id: string; icon?: string; title: string; sub?: string; badge?: string }
  | { type: 'netWpmCalculator'; id: string; icon?: string; title: string; sub?: string; badge?: string }
  | { type: 'passages'; id: string; icon?: string; title: string; sub?: string; badge?: string; lang?: string; practiceLabel?: string; items: PassageItem[] }
  | { type: 'krutiConverter'; id: string; icon?: string; title: string; sub?: string; badge?: string; direction: KrutiDirection };

interface PassageItem { title: string; content: string }

type KrutiDirection = 'kruti-to-unicode' | 'unicode-to-kruti';

export interface KeywordPage {
  slug: string;
  title: string;
  description: string;
  h1: string;
  sub: string;
  badge?: string;
  snippet: string;
  engine: null | {
    testName: string;
    timeLimit: number;
    fixedDuration?: boolean;
    passageCategory: string;
    hindiMinWpm?: number;
    defaultLanguage?: 'english' | 'hindi';
    hindiLayout?: 'remington' | 'krutidev' | 'inscript';
    qualificationCriteria: { minWpm: number; minAccuracy: number };
  };
  sections: Section[];
  faqs: Array<{ topic: string; q: string; a: string }>;
  related: Array<{ path: string; title: string; text: string }>;
}

const COLORS = ['blue', 'green', 'orange', 'purple'];
const round2 = (n: number) => Math.round(n * 100) / 100;

/** Key depressions per hour ↔ words per minute, five key depressions a word. */
const KdphCalculator: React.FC = () => {
  const [kdph, setKdph] = useState('8000');
  const [wpm, setWpm] = useState('35');
  const [keys, setKeys] = useState('2000');
  const [minutes, setMinutes] = useState('15');
  const num = (v: string) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : 0);
  const fromKeys = num(minutes) > 0 ? num(keys) / 5 / num(minutes) : 0;
  return (
    <div className="th-grid tt-layout-grid kw-calc">
      <div className="th-card th-feature-card blue">
        <label className="kw-calc-label" htmlFor="kw-kdph">Key depressions per hour</label>
        <input id="kw-kdph" className="kw-calc-input" type="number" min="0" inputMode="numeric" value={kdph} onChange={(e) => setKdph(e.target.value)} />
        <p className="kw-calc-result"><strong>{round2(num(kdph) / 300)} WPM</strong> (KDPH ÷ 300)</p>
      </div>
      <div className="th-card th-feature-card green">
        <label className="kw-calc-label" htmlFor="kw-wpm">Words per minute</label>
        <input id="kw-wpm" className="kw-calc-input" type="number" min="0" inputMode="numeric" value={wpm} onChange={(e) => setWpm(e.target.value)} />
        <p className="kw-calc-result"><strong>{round2(num(wpm) * 300).toLocaleString('en-IN')} KDPH</strong> (WPM × 300)</p>
      </div>
      <div className="th-card th-feature-card orange">
        <label className="kw-calc-label" htmlFor="kw-keys">Key depressions typed</label>
        <input id="kw-keys" className="kw-calc-input" type="number" min="0" inputMode="numeric" value={keys} onChange={(e) => setKeys(e.target.value)} />
        <label className="kw-calc-label" htmlFor="kw-min">in minutes</label>
        <input id="kw-min" className="kw-calc-input" type="number" min="0" inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value)} />
        <p className="kw-calc-result"><strong>{round2(fromKeys)} WPM</strong> = {round2(fromKeys * 300).toLocaleString('en-IN')} KDPH</p>
      </div>
    </div>
  );
};

/**
 * Net WPM from words typed, minutes and SSC-style full and half mistakes,
 * with the same formulas the test report uses (typing/sscFormulas.ts).
 */
const NetWpmCalculator: React.FC<{ id: string }> = ({ id }) => {
  const [words, setWords] = useState('350');
  const [minutes, setMinutes] = useState('10');
  const [full, setFull] = useState('5');
  const [half, setHalf] = useState('4');
  const num = (v: string) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : 0);
  const chars = num(words) * SSC_TYPING.CHARS_PER_WORD;
  const weighted = num(full) * SSC_TYPING.FULL_MISTAKE_WEIGHT + num(half) * SSC_TYPING.HALF_MISTAKE_WEIGHT;
  const gross = computeGrossWpm(chars, num(minutes));
  const net = computeNetWpm(gross, weighted, num(minutes), chars);
  const mistakePct = num(words) > 0 ? round2((weighted / num(words)) * 100) : 0;
  const kdph = num(minutes) > 0 ? Math.round((chars / num(minutes)) * 60) : 0;
  const targets = [25, 30, 35, 40];
  const field = (label: string, key: string, value: string, set: (v: string) => void) => (
    <div className="kw-net-field">
      <label className="kw-calc-label" htmlFor={`${id}-${key}`}>{label}</label>
      <input id={`${id}-${key}`} className="kw-calc-input" type="number" min="0" inputMode="numeric" value={value} onChange={(e) => set(e.target.value)} />
    </div>
  );
  return (
    <div className="th-grid tt-layout-grid kw-calc kw-net">
      <div className="th-card th-feature-card blue kw-net-inputs">
        {field('Words typed', 'words', words, setWords)}
        {field('Minutes', 'min', minutes, setMinutes)}
        {field('Full mistakes', 'full', full, setFull)}
        {field('Half mistakes', 'half', half, setHalf)}
      </div>
      <div className="th-card th-feature-card green">
        <p className="kw-calc-result"><strong>{gross} gross WPM</strong> = {chars.toLocaleString('en-IN')} characters ÷ 5 ÷ {num(minutes) || 0} min</p>
        <p className="kw-calc-result"><strong>{net} net WPM</strong> = gross − ({num(full)} full + {num(half)} × 0.5 half) ÷ {num(minutes) || 0} min</p>
        <p className="kw-calc-result"><strong>{mistakePct}% mistakes</strong> = {weighted} weighted mistakes ÷ {num(words) || 0} words</p>
        <p className="kw-calc-result"><strong>{kdph.toLocaleString('en-IN')} KDPH</strong> over the whole run</p>
      </div>
      <div className="th-card th-feature-card orange">
        <p className="kw-calc-label">Against common targets</p>
        <ul className="kw-net-verdicts">
          {targets.map((t) => (
            <li key={t}>
              <span>{t} WPM net</span>
              <strong className={net >= t ? 'is-pass' : 'is-fail'}>{net >= t ? 'Reached' : `${t - net} short`}</strong>
            </li>
          ))}
        </ul>
        <p className="kw-calc-result">Exams that ignore a share of mistakes (RRB, CAPF, CSIR) or cap the mistake percentage (court tests) judge differently; see each exam page.</p>
      </div>
    </div>
  );
};

/** Practice passages shown in full so each can be read, printed or copied. */
const PassageLibrary: React.FC<{ items: PassageDetails[]; lang?: string; practiceLabel?: string; locked: boolean; onSelect: (hash:string,keyboard:boolean)=>void }> = ({ items, lang, practiceLabel, locked, onSelect }) => (
  <div className="kw-passages">
    {items.map((p, i) => {
      const content = p.content || '';
      const wordCount = content.trim().split(/\s+/).length;
      const minutesAt30 = Math.round((content.length / 5 / 30) * 10) / 10;
      return (
        <article className="th-card kw-passage" key={p.title} lang={lang}>
          <h3>{`${i + 1}. ${(p.title || 'Passage').replace(/^\d+\.\s*/, '')}`}</h3>
          <p className="kw-passage-meta" lang="en">{`${wordCount} words · ${content.length.toLocaleString('en-IN')} characters · about ${minutesAt30} min at 30 WPM`}</p>
          <p className="kw-passage-text">{content}</p>
          <button type="button" className="th-btn th-btn--secondary th-btn--sm" disabled={locked || !p.contentHash} onClick={event=>p.contentHash && onSelect(p.contentHash,event.detail===0)} lang="en">{practiceLabel || 'Type it in the test above'}</button>
          <PassageAttribution passage={p}/>
        </article>
      );
    })}
  </div>
);

/**
 * Kruti Dev ↔ Unicode converter. Runs in the browser only: nothing typed here
 * is sent anywhere. The Kruti Dev box shows raw characters, because the site
 * does not host the Kruti Dev font (no licence); they read as Hindi only where
 * the visitor's own Kruti Dev 010 font is applied, as in Word.
 */
const copyText = async (value: string) => {
  try {
    await navigator.clipboard.writeText(value);
    return;
  } catch (err) {
    // Older mobile browsers and in-app webviews block the async clipboard.
  }
  const area = document.createElement('textarea');
  area.value = value;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  const copied = document.execCommand('copy');
  document.body.removeChild(area);
  if (!copied) throw new Error('Copy failed');
};

const KrutiConverter: React.FC<{ id: string; initialDirection: KrutiDirection }> = ({ id, initialDirection }) => {
  const [direction, setDirection] = useState<KrutiDirection>(initialDirection);
  const [kruti, setKruti] = useState('');
  const [unicode, setUnicode] = useState('');
  const [status, setStatus] = useState('');
  const toUnicode = () => {
    if (!kruti.trim()) { setStatus('Paste Kruti Dev text in the Kruti Dev box first.'); return; }
    setUnicode(krutiToUnicode(kruti));
    setStatus('Converted to Unicode. It reads as Hindi in any app, no font needed.');
  };
  const toKruti = () => {
    if (!unicode.trim()) { setStatus('Paste Unicode Hindi in the Unicode box first.'); return; }
    setKruti(unicodeToKruti(unicode));
    const missing = krutiUnsupportedChars(unicode);
    setStatus(missing.length
      ? `Converted to Kruti Dev. Kruti Dev 010 has no glyph for ${missing.join(' ')}, so those were left as they are and will look wrong in that font.`
      : 'Converted to Kruti Dev. Paste it into Word and set the font to Kruti Dev 010 to see Hindi.');
  };
  const copy = (value: string, label: string) => {
    if (!value) { setStatus(`The ${label} box is empty.`); return; }
    copyText(value)
      .then(() => setStatus(`${label} text copied.`))
      .catch(() => setStatus('Copy failed. Select the text and copy it manually.'));
  };
  const krutiPanel = (
    <div className="th-card kw-conv-panel" key="kruti">
      <label className="kw-calc-label" htmlFor={`${id}-kruti`}>Kruti Dev 010 text</label>
      <textarea
        id={`${id}-kruti`}
        className="kw-conv-text"
        rows={8}
        value={kruti}
        onChange={(e) => setKruti(e.target.value)}
        placeholder={"Paste Kruti Dev text, e.g. Hkkjr ,d fo'kky ns'k gSA"}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        aria-describedby={`${id}-kruti-note`}
      />
      <p className="kw-conv-note" id={`${id}-kruti-note`}>
        Shown as raw letters. They read as Hindi only in the Kruti Dev 010 font installed on your own computer.
      </p>
      <div className="kw-conv-actions">
        <button type="button" className={`th-btn th-btn--sm ${direction === 'kruti-to-unicode' ? 'th-btn--primary' : 'th-btn--secondary'}`} onClick={toUnicode}>Convert to Unicode</button>
        <button type="button" className="th-btn th-btn--secondary th-btn--sm" onClick={() => copy(kruti, 'Kruti Dev')}>Copy</button>
        <button type="button" className="th-btn th-btn--secondary th-btn--sm" onClick={() => { setKruti(''); setStatus('Kruti Dev box cleared.'); }}>Clear</button>
      </div>
    </div>
  );
  const unicodePanel = (
    <div className="th-card kw-conv-panel" key="unicode">
      <label className="kw-calc-label" htmlFor={`${id}-unicode`}>Unicode Hindi (Mangal)</label>
      <textarea
        id={`${id}-unicode`}
        className="kw-conv-text kw-conv-hindi"
        rows={8}
        lang="hi"
        value={unicode}
        onChange={(e) => setUnicode(e.target.value)}
        placeholder="यूनिकोड हिंदी यहाँ पेस्ट करें, जैसे भारत एक विशाल देश है।"
        spellCheck={false}
        aria-describedby={`${id}-unicode-note`}
      />
      <p className="kw-conv-note" id={`${id}-unicode-note`}>
        Unicode is the text that Mangal, Nirmala UI and phone and Google Hindi keyboards produce.
      </p>
      <div className="kw-conv-actions">
        <button type="button" className={`th-btn th-btn--sm ${direction === 'unicode-to-kruti' ? 'th-btn--primary' : 'th-btn--secondary'}`} onClick={toKruti}>Convert to Kruti Dev</button>
        <button type="button" className="th-btn th-btn--secondary th-btn--sm" onClick={() => copy(unicode, 'Unicode')}>Copy</button>
        <button type="button" className="th-btn th-btn--secondary th-btn--sm" onClick={() => { setUnicode(''); setStatus('Unicode box cleared.'); }}>Clear</button>
      </div>
    </div>
  );
  return (
    <div className="kw-conv">
      <div className="kw-conv-toggle" role="group" aria-label="Conversion direction">
        <button type="button" aria-pressed={direction === 'kruti-to-unicode'} onClick={() => setDirection('kruti-to-unicode')}>Kruti Dev → Unicode</button>
        <button type="button" aria-pressed={direction === 'unicode-to-kruti'} onClick={() => setDirection('unicode-to-kruti')}>Unicode → Kruti Dev</button>
      </div>
      <div className="kw-conv-grid">
        {direction === 'kruti-to-unicode' ? [krutiPanel, unicodePanel] : [unicodePanel, krutiPanel]}
      </div>
      <p className="kw-conv-status" role="status" aria-live="polite">
        {status || 'The conversion runs in your browser. Nothing you paste leaves this page.'}
      </p>
    </div>
  );
};

const renderSection = (input: Section, key: number, library?: React.ReactNode, bankRows?: PassageDetails[]) => {
  const s: Section = input.type==='table' && /^(?:hpara|para)-lengths$/.test(input.id) && bankRows
    ? {...input,rows:bankRows.map(p=>({cells:[p.title||'Passage',String(p.content?.length||0),...(input.firstColumnLang==='hi'?[20,25,30]:[25,30,35,40]).map(speed=>`${Math.round((p.content?.length||0)/5/speed*10)/10} min`)]}))}
    : input;
  if (s.type === 'note') {
    return (
      <div className="tt-info-note" key={key}>
        <FontAwesomeIcon icon={faLightbulb} className="tt-info-note-icon" aria-hidden="true" />
        <p>{s.strong && <strong>{s.strong} </strong>}{s.text}</p>
      </div>
    );
  }
  const head = <SectionHead as="h2" id={s.id} icon={icon(s.icon)} title={s.title} sub={s.sub} badge={s.badge} />;
  if (s.type === 'cards') {
    return (
      <section className="tt-section" aria-labelledby={s.id} key={key}>
        {head}
        <div className="th-grid tt-layout-grid">
          {s.cards.map((c, i) => {
            const color = c.color || COLORS[i % COLORS.length];
            return (
              <div className={`th-card th-feature-card ${color}`} key={c.title}>
                <div className={`th-icon ${color}`}><FontAwesomeIcon icon={icon(c.icon || s.icon)} aria-hidden="true" /></div>
                {c.pill && <span className="th-pill">{c.pill}</span>}
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </div>
            );
          })}
        </div>
      </section>
    );
  }
  if (s.type === 'table') {
    return (
      <section className="tt-section" aria-labelledby={s.id} key={key}>
        {head}
        <div className="tt-req-wrap">
          <table className="tt-req-table">
            <thead>
              <tr>{s.headers.map((h) => <th scope="col" key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {s.rows.map((r) => (
                <tr key={r.cells.join('|')}>
                  <th scope="row" lang={s.firstColumnLang}>{r.link ? <Link to={r.link}>{r.cells[0]}</Link> : r.cells[0]}</th>
                  {r.cells.slice(1).map((c, i) => <td key={i}>{c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  }
  if (s.type === 'list') {
    return (
      <section className="tt-section" aria-labelledby={s.id} key={key}>
        {head}
        <ul className="kw-list">
          {s.items.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </section>
    );
  }
  if (s.type === 'krutiConverter') {
    return (
      <section className="tt-section" aria-labelledby={s.id} key={key}>
        {head}
        <KrutiConverter id={s.id} initialDirection={s.direction} />
      </section>
    );
  }
  if (s.type === 'netWpmCalculator') {
    return (
      <section className="tt-section" aria-labelledby={s.id} key={key}>
        {head}
        <NetWpmCalculator id={s.id} />
      </section>
    );
  }
  if (s.type === 'passages') {
    return (
      <section className="tt-section" aria-labelledby={s.id} key={key}>
        {head}
        {library}
      </section>
    );
  }
  return (
    <section className="tt-section" aria-labelledby={s.id} key={key}>
      {head}
      <KdphCalculator />
    </section>
  );
};

const KeywordTestPage: React.FC<{ slug: string }> = ({ slug }) => {
  const page = readKeywordData(slug);
  const [bank, setBank] = useState<{rows: PassageDetails[]; language:'english'|'hindi'; locked:boolean}>({rows:[],language:'english',locked:false});
  const [request, setRequest] = useState({hash:'',id:0});
  const receivePassages = useCallback((rows:PassageDetails[],language:'english'|'hindi',locked:boolean)=>setBank({rows,language,locked}),[]);
  const selectParagraph = (hash:string,keyboard:boolean) => {
    if(bank.locked)return;
    setRequest(previous=>({hash,id:previous.id+1}));
    if(keyboard){
      // Leave the now off-screen library control before scrolling. Otherwise
      // native keyboard focus/scroll anchoring can pull the viewport back down.
      document.getElementById(`kw-${slug}-page`)
        ?.querySelector<HTMLButtonElement>('.control-buttons .btn-primary')?.focus({preventScroll:true});
    }
    // Keyboard focus must be visible immediately: an animated return can be
    // cancelled while contained Hindi cards reflow. Pointer selection keeps
    // its smooth return. The workspace is the first page section.
    requestAnimationFrame(()=>window.scrollTo({top:0,behavior:keyboard?'auto':'smooth'}));
  };
  const library = <PassageLibrary items={bank.rows} lang={bank.language==='hindi'?'hi':'en'} locked={bank.locked} onSelect={selectParagraph}/>;
  const url = `https://typinghub.in/${page.slug}`;
  const config = useMemo(() => {
    if (!page.engine) return null;
    const { fixedDuration, ...rest } = page.engine;
    return normalPracticeConfig(slug, rest);
  }, [page,slug]);
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: `TypingHub ${page.h1}`,
      url,
      description: page.description,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Any',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
      publisher: { '@id': 'https://typinghub.in/#organization' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: page.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://typinghub.in/' },
        { '@type': 'ListItem', position: 2, name: page.h1, item: url },
      ],
    },
  ];
  // Ids start with a letter: a slug such as "1-minute-…" is not a valid CSS selector.
  const h1Id = `kw-${page.slug}-heading`;
  return (
    <div id={`kw-${page.slug}-page`} className="typing-test-page th-scope">
      <Helmet>
        <title>{page.title}</title>
        <meta name="description" content={page.description} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={page.title} />
        <meta property="og:description" content={page.description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={`https://typinghub.in/images/og/kw-${page.slug}.jpg`} />
        <meta property="og:site_name" content="TypingHub" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={page.title} />
        <meta name="twitter:description" content={page.description} />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        {structuredData.map((item) => (
          <script key={item['@type']} type="application/ld+json">{JSON.stringify(item)}</script>
        ))}
      </Helmet>

      {config && <TypingEngine key={slug} config={config} hideDurationSelector={!!page.engine?.fixedDuration}
        onPassagesChange={normalPracticeBySlug[slug]?.paragraphLibrary ? receivePassages : undefined}
        requestedPassageHash={request.hash} requestedPassageRequestId={request.id}/>}

      <div className="typing-test-info-section">
        <div className="tt-inner">
          <section className="tt-section" aria-labelledby={h1Id}>
            <SectionHead as="h1" id={h1Id} icon={icon(page.engine ? 'keyboard' : ('icon' in page.sections[0] && page.sections[0].icon) || 'chart')} title={page.h1} sub={page.sub} badge={page.badge} />
          </section>

          {page.sections.map((s, i) => (i === 1
            ? <React.Fragment key="ad-1"><AdSlot kind="display" />{renderSection(s, i,library,bank.rows)}</React.Fragment>
            : renderSection(s, i,library,bank.rows)))}

          {page.faqs.length > 0 && <AdSlot kind="display" />}
          {page.faqs.length > 0 && (
            <section className="tt-section" aria-labelledby={`kw-${page.slug}-faq`}>
              <SectionHead as="h2" id={`kw-${page.slug}-faq`} icon={faQuestionCircle} title={`${page.h1.split(' – ')[0]} FAQ`} badge={`${page.faqs.length} Questions`} />
              <FaqList items={page.faqs} />
            </section>
          )}

          {page.related.length > 0 && (
            <section className="tt-section" aria-labelledby={`kw-${page.slug}-related`}>
              <SectionHead as="h2" id={`kw-${page.slug}-related`} icon={faLink} title="Related Typing Tests" badge={`${page.related.length} Tests`} />
              <div className="trust-explore-grid">
                {page.related.map((r, i) => {
                  const color = COLORS[i % COLORS.length];
                  return (
                    <Link key={r.path} to={r.path} className={`th-card th-feature-card trust-explore-card ${color}`}>
                      <div className={`th-icon ${color}`}><FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /></div>
                      <h3>{r.title}</h3>
                      <p>{r.text}</p>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
          <AdSlot kind="multiplex" />
        </div>
      </div>
    </div>
  );
};

const IsolatedKeywordTestPage: React.FC<{slug:string}> = ({slug}) => <KeywordTestPage key={slug} slug={slug}/>;
export default IsolatedKeywordTestPage;
