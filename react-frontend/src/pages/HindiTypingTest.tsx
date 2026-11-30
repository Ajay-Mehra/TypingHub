import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faKeyboard,
  faGlobe,
  faMobileAlt,
  faClipboardCheck,
  faLightbulb,
  faQuestionCircle,
  faPenToSquare,
  faFont,
  faCog,
} from '@fortawesome/free-solid-svg-icons';
import TypingEngine from '../components/common/TypingEngine';
import SectionHead from '../components/common/SectionHead';
import FaqList from '../components/common/FaqList';
import '../styles/th-system.css';
import './TypingTest.css';
import AdSlot from '../components/common/AdSlot';
import { normalPracticeConfig } from '../utils/normalPracticeConfig';

// Same engine as /typing-test, opened in Hindi. English passages stay one
// Language switch away, as in the exams that offer both.
const config = normalPracticeConfig('hindi-typing-test', {
  testName: 'Hindi Typing Test',
  timeLimit: 600,
  passageCategory: 'Typing Test',
  hindiMinWpm: 25,
  defaultLanguage: 'hindi' as const,
  qualificationCriteria: {
    minWpm: 30,
    minAccuracy: 85,
  },
});

// Hindi rules by exam, from the notices checked on 10 Oct 2026. "Claim" rows
// rest on published coverage, not an official instruction sheet.
const hindiExams = [
  { exam: 'SSC CHSL (LDC / JSA)', speed: '30 WPM (9,000 KDPH)', layout: 'Mangal font only from the 2026 notice', source: 'SSC CHSL 2026 notice', path: '/ssc-chsl-test' },
  { exam: 'RRB NTPC (CBTST)', speed: '25 WPM, at least 250 words', layout: 'Kruti Dev or Mangal', source: 'RRB CEN 05/2024 notice', path: '/rrb-ntpc-test' },
  { exam: 'Delhi Police HCM', speed: '25 WPM, scored out of 25 marks', layout: 'Not stated', source: 'SSC DPHCM 2025 notice', path: '/delhi-police-hcm-test' },
  { exam: 'CAPF HC (Ministerial)', speed: '30 WPM', layout: 'Mangal with Remington GAIL only', source: 'CRPF notice 2023', path: '/capf-hcm-test' },
  { exam: 'MP CPCT', speed: '20 net WPM (Hindi is compulsory)', layout: 'Unicode, Remington GAIL or Inscript', source: 'CPCT Rule Book', path: '/cpct-hindi-typing-test' },
  { exam: 'MP High Court Assistant Gr III', speed: 'About 350 words in 10 minutes (Hindi only)', layout: 'Remington GAIL', source: 'MPHC advertisement 2026', path: '/mp-high-court-test' },
  { exam: 'Patna High Court', speed: '30 WPM, 85% accuracy', layout: 'Mangal with Remington GAIL', source: 'PHC/02/2026', path: '/patna-high-court-test' },
  { exam: 'Allahabad HC / UP civil courts', speed: '25 WPM', layout: 'Mangal with Inscript (2019 pattern)', source: 'Allahabad HC notice 2019', path: '/allahabad-high-court-test' },
  { exam: 'UP Police ASI (Clerk) / SI (Confidential)', speed: '25 WPM', layout: 'Unicode on Inscript', source: 'UPPRPB notice Dec 2025', path: '/up-police-test' },
  { exam: 'RSSB LDC / Junior Assistant', speed: 'Marks per correct word (Hindi is compulsory)', layout: 'DevLys 010', source: 'RSSB instructions Dec 2024', path: '/rsmssb-ldc-test' },
  { exam: 'HP court clerk', speed: '25 WPM, 10% mistakes allowed', layout: 'Kruti Dev 10', source: 'HP High Court instructions 2023', path: '/hp-court-clerk-test' },
  { exam: 'UPSSSC Junior Assistant', speed: '25 WPM', layout: 'Kruti Dev 010 or Mangal Inscript (claim)', source: 'Published coverage', path: '/upsssc-junior-assistant-test' },
];

// Remington key sequences in typewriter order, checked against the engine.
const remingtonExamples = [
  { word: 'कमल', keys: 'd e y' },
  { word: 'किसान', keys: 'f d l k u' },
  { word: 'शिक्षा', keys: "f ' k { k k" },
  { word: 'कार्य', keys: 'd k ; Z' },
  { word: 'प्रिय', keys: 'f i z ;' },
  { word: 'हिन्दी', keys: 'f g U n h' },
];

const faqs = [
  {
    topic: 'Layout',
    q: 'Which Hindi layout should I practise, Remington or Inscript?',
    a: 'Practise the layout your notice names. Remington (GAIL) keeps the Kruti Dev and DevLys typewriter layout for most letters and matras, though a few keys differ; Inscript is the Government of India standard. CAPF, Patna High Court and MP High Court name Remington GAIL; Allahabad High Court and UP Police name Inscript; MP CPCT lets you choose either when you apply.',
  },
  {
    topic: 'Kruti Dev',
    q: 'Is Kruti Dev still allowed in SSC typing tests?',
    a: 'No. The SSC CHSL 2026 notice says Hindi LDC/JSA candidates must type in Mangal font only, and an SSC Stenographer addendum of 23 September 2026 says the same. RRB NTPC still names Kruti Dev or Mangal, and Rajasthan (RSSB, Rajasthan High Court) and HP courts still use Kruti Dev or DevLys.',
  },
  {
    topic: 'Kruti Dev keys',
    q: 'I learned on Kruti Dev. Can I use the same keys here?',
    a: 'Mostly. Choose Remington GAIL in the Layout menu. It keeps the Kruti Dev keys for most letters and matras, with ि typed before the consonant and the reph (Shift+Z) after the syllable. A few keys differ, including the danda (।), which is Shift+1 here and Shift+A in Kruti Dev; ृ, which is = here and ` (the key left of 1) in Kruti Dev; त्र, which is Shift+9 here and = in Kruti Dev; the nukta, which is ` here and Shift+= in Kruti Dev; and the halant, which is Shift+= here and Shift+` in Kruti Dev. The text is produced in Unicode, which is what a Mangal exam records.',
  },
  {
    topic: 'Keyboard',
    q: 'Do I need to install a Hindi keyboard or font?',
    a: 'No. Keep your computer keyboard on English. The test turns each key into the Hindi letter for the layout you pick, and shows the passage in the Devanagari font already on your device.',
  },
  {
    topic: 'Phone',
    q: 'Can I take the Hindi typing test on a phone?',
    a: 'Yes, with your phone\'s Hindi keyboard: choose "Phone keyboard" in the Layout menu. Exam centres use full-size keyboards, so for exam practice connect a USB or OTG keyboard and pick Remington or Inscript.',
  },
  {
    topic: 'Speed',
    q: 'How is Hindi typing speed counted?',
    a: 'This test counts five characters as one word, the way SSC counts key depressions, and subtracts uncorrected mistakes for net speed. Some exams count words instead: RRB NTPC ignores 5% of mistakes and deducts 10 words for each one after that. Read your own exam\'s evaluation rules as well.',
  },
];

const PAGE_URL = 'https://typinghub.in/hindi-typing-test';
const PAGE_TITLE = 'Hindi Typing Test – हिंदी टाइपिंग टेस्ट (Kruti Dev, Mangal, Remington) | TypingHub';
const PAGE_DESCRIPTION = 'Free Hindi typing test with Remington GAIL (Kruti Dev keys) and Inscript layouts in Unicode Mangal. Exam rules for SSC, RRB, CPCT, High Court and police Hindi typing tests.';

const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'TypingHub Hindi Typing Test',
    url: PAGE_URL,
    description: PAGE_DESCRIPTION,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any',
    inLanguage: ['hi', 'en'],
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    featureList: [
      'Remington GAIL (Kruti Dev keys) and Inscript layouts',
      'Unicode Devanagari output, as in Mangal-font exams',
      'Phone keyboard mode',
      'Gross and net WPM, accuracy and a mistake-by-mistake report',
    ],
    publisher: { '@id': 'https://typinghub.in/#organization' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://typinghub.in/' },
      { '@type': 'ListItem', position: 2, name: 'Hindi Typing Test', item: PAGE_URL },
    ],
  },
];

const HindiTypingTest = () => (
  <div id="hindi-typing-test-page" className="typing-test-page th-scope">
    <Helmet>
      <title>{PAGE_TITLE}</title>
      <meta name="description" content={PAGE_DESCRIPTION} />
      <link rel="canonical" href={PAGE_URL} />
      <meta property="og:title" content={PAGE_TITLE} />
      <meta property="og:description" content={PAGE_DESCRIPTION} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={PAGE_URL} />
      <meta property="og:image" content="https://typinghub.in/images/og/hindi-typing-test.jpg" />
      <meta property="og:site_name" content="TypingHub" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={PAGE_TITLE} />
      <meta name="twitter:description" content={PAGE_DESCRIPTION} />
      <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      {structuredData.map((item) => (
        <script key={item['@type']} type="application/ld+json">{JSON.stringify(item)}</script>
      ))}
    </Helmet>

    <TypingEngine key="hindi-typing-test" config={config} />

    <div className="typing-test-info-section">
      <div className="tt-inner">

        {/* 1. How to type Hindi here — the page's only h1 */}
        <section className="tt-section" aria-labelledby="htt-howto-heading">
          <SectionHead
            as="h1"
            id="htt-howto-heading"
            icon={faCog}
            title="Hindi Typing Test – Remington GAIL, Kruti Dev & Inscript"
            sub="हिंदी टाइपिंग टेस्ट: keep your keyboard on English, pick your exam's layout in the panel above and type the passage in Hindi."
            badge="3 Layouts"
          />
          <div className="th-grid tt-layout-grid">
            <div className="th-card th-feature-card orange">
              <div className="th-icon orange"><FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /></div>
              <span className="th-pill">Typewriter keys</span>
              <h3>Remington GAIL / Kruti Dev</h3>
              <p>The typewriter layout Kruti Dev and DevLys typists learn, with a few keys moved: ि is typed before its consonant and the reph (Shift+Z) after the syllable. Named by CAPF, Patna and MP High Courts.</p>
            </div>
            <div className="th-card th-feature-card blue">
              <div className="th-icon blue"><FontAwesomeIcon icon={faGlobe} aria-hidden="true" /></div>
              <span className="th-pill">Government standard</span>
              <h3>Inscript</h3>
              <p>The Government of India standard layout, typed in spoken order: consonant first, then its matra. Named by Allahabad High Court and UP Police.</p>
            </div>
            <div className="th-card th-feature-card green">
              <div className="th-icon green"><FontAwesomeIcon icon={faMobileAlt} aria-hidden="true" /></div>
              <span className="th-pill">Phone</span>
              <h3>Phone keyboard</h3>
              <p>Uses the Hindi keyboard of your phone or computer. Good for a quick practice; for exam work connect a full-size keyboard.</p>
            </div>
          </div>
        </section>

        {/* 2. Which exams test Hindi */}
        <section className="tt-section" aria-labelledby="htt-exams-heading">
          <SectionHead
            as="h2"
            id="htt-exams-heading"
            icon={faClipboardCheck}
            title="Hindi Typing Speed and Layout by Exam"
            sub="From the notices checked on 10 October 2026. Rules change between cycles, so confirm them in your own notification."
            badge={`${hindiExams.length} Exams`}
          />
          <div className="tt-req-wrap">
            <table className="tt-req-table">
              <thead>
                <tr>
                  <th scope="col">Exam</th>
                  <th scope="col">Hindi requirement</th>
                  <th scope="col">Font / layout</th>
                  <th scope="col">Source</th>
                </tr>
              </thead>
              <tbody>
                {hindiExams.map((row) => (
                  <tr key={row.exam}>
                    <th scope="row"><Link to={row.path}>{row.exam}</Link></th>
                    <td>{row.speed}</td>
                    <td>{row.layout}</td>
                    <td>{row.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="tt-info-note">
            <FontAwesomeIcon icon={faLightbulb} className="tt-info-note-icon" aria-hidden="true" />
            <p>
              <strong>SSC now accepts Mangal only.</strong> The SSC CHSL 2026 notice and the SSC Stenographer
              addendum of 23 September 2026 say Hindi must be typed in Mangal font; another font means
              non-qualification. Mangal is Unicode, so the Remington and Inscript layouts on this page produce
              the same kind of text. SSC CGL DEST, Supreme Court JCA and Delhi High Court JJA test English only.
              Each layout also has its own page: the <Link to="/kruti-dev-typing-test">Kruti Dev typing test</Link>,
              the <Link to="/mangal-typing-test">Mangal (Inscript) typing test</Link> and
              the <Link to="/remington-gail-typing-test">Remington GAIL typing test</Link>. All ten practice
              passages are printed in full on the <Link to="/hindi-typing-paragraph">Hindi typing paragraph</Link> page,
              and the <Link to="/10-minute-hindi-typing-test">10 minute Hindi typing test</Link> runs the usual exam length.
            </p>
          </div>
        </section>
        <AdSlot kind="display" />

        {/* 3. Kruti Dev vs Mangal */}
        <section className="tt-section" aria-labelledby="htt-fonts-heading">
          <SectionHead as="h2" id="htt-fonts-heading" icon={faFont} title="Kruti Dev and Mangal: What Is the Difference?" badge="Kruti Dev · Mangal" />
          <div className="th-grid tt-layout-grid">
            <div className="th-card th-feature-card orange">
              <div className="th-icon orange"><FontAwesomeIcon icon={faFont} aria-hidden="true" /></div>
              <span className="th-pill">Non-Unicode</span>
              <h3>Kruti Dev 010 / DevLys 010</h3>
              <p>Older fonts that draw Hindi over English letters, so the text only reads as Hindi in that font. Still used by RSSB, Rajasthan and HP courts, and offered by RRB NTPC.</p>
            </div>
            <div className="th-card th-feature-card blue">
              <div className="th-icon blue"><FontAwesomeIcon icon={faGlobe} aria-hidden="true" /></div>
              <span className="th-pill">Unicode</span>
              <h3>Mangal</h3>
              <p>A Unicode font: the letters are real Hindi characters on any device. Required by SSC from 2026 and used by CPCT, CAPF and most High Courts, typed on Remington GAIL or Inscript.</p>
            </div>
          </div>
        </section>
        <AdSlot kind="in-article" />

        {/* 4. Remington key sequences */}
        <section className="tt-section" aria-labelledby="htt-keys-heading">
          <SectionHead
            as="h2"
            id="htt-keys-heading"
            icon={faPenToSquare}
            title="Remington GAIL Key Order: Worked Examples"
            sub="Half letters are completed with ा (k): ख् + ा = ख. Rakar is z after the letter, reph is Shift+Z after the syllable."
            badge={`${remingtonExamples.length} Words`}
          />
          <div className="tt-req-wrap">
            <table className="tt-req-table">
              <thead>
                <tr>
                  <th scope="col">Word</th>
                  <th scope="col">Keys, in order</th>
                </tr>
              </thead>
              <tbody>
                {remingtonExamples.map((row) => (
                  <tr key={row.word}>
                    <th scope="row" lang="hi">{row.word}</th>
                    <td><code>{row.keys}</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 5. FAQ */}
        <section className="tt-section" aria-labelledby="htt-faq-heading">
          <SectionHead as="h2" id="htt-faq-heading" icon={faQuestionCircle} title="Hindi Typing Test FAQ" sub="What aspirants ask about Hindi layouts, fonts and scoring." badge={`${faqs.length} Questions`} />
          <FaqList items={faqs} />
        </section>
        <AdSlot kind="multiplex" />
      </div>
    </div>
  </div>
);

export default HindiTypingTest;
