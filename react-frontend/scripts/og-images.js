// Link-preview images (og:image / twitter:image), 1200 x 630 JPEG, one per page,
// written to public/images/og/<name>.jpg. WhatsApp, Telegram and Facebook show
// these when a TypingHub link is pasted. They use the header's wordmark colours
// (Typing #0f172a, Hub #2563eb, .in #d97706) on white, the site logo and
// Montserrat. JPEG, not WebP: several apps ignore WebP previews.
//
//   node react-frontend/scripts/og-images.js          (all images)
//   node react-frontend/scripts/og-images.js home     (names starting with "home")
//
// After adding a page here, point its <meta property="og:image"> (and
// twitter:image) at https://typinghub.in/images/og/<name>.jpg.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'public/images/og');
const puppeteer = require(path.join(ROOT, 'node_modules/puppeteer'));

const EXAM_SUB = 'Free practice in the real exam format';
const EXAM_CHIPS = ['Exam pattern', 'Speed & accuracy', 'Instant result'];
const COURSE_SUB = 'Step-by-step typing course with mock tests in the exam format';
const COURSE_CHIPS = ['Typing course', 'Mock tests', 'Progress tracking'];

// name: file name; title: big line; sub: line under it; chips: up to 3 tags.
const PAGES = [
  { name: 'home', title: 'Typing tests for government exams', sub: 'SSC · Court · Police · Railway · State exams', chips: ['English & Hindi', 'Free tests', 'Exam-style result'] },
  { name: 'live-typing-test', title: 'Live Typing Test Today', sub: 'A new free mock every day for SSC, Court and Police exams', chips: ['Daily test', 'Exam pattern', 'Free'] },
  { name: 'typing-test', title: 'Free Typing Test Online', sub: 'Check your speed and accuracy in English and Hindi', chips: ['English & Hindi', '1 to 15 minutes', 'Instant result'] },
  { name: 'exam-wise-test', title: 'Exam-wise Typing Tests', sub: 'SSC, RRB NTPC, High Court, Police and state exams', chips: ['Real exam rules', 'English & Hindi', 'Free'] },
  { name: 'create-test', title: 'Create Custom Typing Test', sub: 'AI Hindi & English passage generator with exam scoring', chips: ['AI passage', 'Custom text', 'English & Hindi'] },
  { name: 'hindi-typing-test', title: 'Hindi Typing Test', sub: 'हिंदी टाइपिंग टेस्ट: Remington GAIL, Inscript and Kruti Dev', chips: ['Mangal Unicode', 'Kruti Dev', 'Free'] },
  { name: 'typing-course', title: 'Government Exam Typing Course', sub: 'Level-by-level training for SSC, RRB and Court exams', chips: ['English & Hindi', 'Certificate', 'Mock tests'] },
  { name: 'certificate', title: 'Free Typing Certificate', sub: 'Pass the test and download a certificate you can verify online', chips: ['QR verified', 'Free', 'Instant'] },
  { name: 'contact', title: 'Contact TypingHub', sub: 'Candidate support desk for tests, courses and payments', chips: ['Support', 'Email', 'Telegram'] },
  { name: 'support', title: 'Support TypingHub', sub: 'Keep free typing tests free with an optional UPI contribution', chips: ['Optional', 'UPI'] },
  { name: 'partners', title: 'Become a TypingHub Partner', sub: 'Education affiliate programme for institutes and creators', chips: ['Commission', 'Student discount'] },

  // Exam pages.
  { name: 'exam-ssc-cgl', title: 'SSC CGL Typing Test', sub: 'DEST practice: 2,000 key depressions in 15 minutes', chips: EXAM_CHIPS },
  { name: 'exam-ssc-chsl', title: 'SSC CHSL Typing Test', sub: 'LDC / JSA mock: 10 minutes, SSC mistake rules', chips: EXAM_CHIPS },
  { name: 'exam-rrb-ntpc', title: 'RRB NTPC Typing Test', sub: 'CBTST mock: 10 minutes, Backspace off', chips: EXAM_CHIPS },
  { name: 'exam-mp-cpct', title: 'MP CPCT Typing Test', sub: 'Hindi and English mock: 15 minutes, NWPM scoring', chips: EXAM_CHIPS },
  { name: 'exam-delhi-police-hcm', title: 'Delhi Police Head Constable Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-up-police', title: 'UP Police Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-bihar-police', title: 'Bihar Police Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-mp-police-asi', title: 'MP Police ASI Typing Test', sub: 'Hindi typing practice for MPESB', chips: EXAM_CHIPS },
  { name: 'exam-capf-hcm', title: 'CAPF Head Constable (Ministerial) Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-agniveer-clerk', title: 'Agniveer Clerk Typing Test', sub: '30 WPM English typing practice', chips: EXAM_CHIPS },
  { name: 'exam-aiims-cre', title: 'AIIMS CRE Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-csir-jsa', title: 'CSIR JSA Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-emrs-jsa', title: 'EMRS JSA Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-dsssb-ldc', title: 'DSSSB LDC Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-dsssb-jja', title: 'DSSSB JJA Typing Test', sub: '40 WPM English typing practice', chips: EXAM_CHIPS },
  { name: 'exam-bssc-inter', title: 'BSSC Inter Level Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-uksssc-ja', title: 'UKSSSC Junior Assistant Typing Test', sub: 'Hindi typing practice with Kruti Dev', chips: EXAM_CHIPS },
  { name: 'exam-wbpsc-clerkship', title: 'WBPSC Clerkship Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-junior-assistant', title: 'Junior Assistant Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-superintendent', title: 'Superintendent Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-supreme-court-jca', title: 'Supreme Court JCA Typing Test', sub: 'Legal passage practice in the SCI format', chips: EXAM_CHIPS },
  { name: 'exam-hp-court-clerk', title: 'HP High Court Clerk Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-hprca-clerk', title: 'HPRCA JOA IT & Clerk Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-ap-court-typist', title: 'AP Court Typist Typing Test', sub: 'No-Backspace mock in the court format', chips: EXAM_CHIPS },
  { name: 'exam-telangana-court-typist', title: 'Telangana Court Typist Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-allahabad-high-court', title: 'Allahabad High Court Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-kvs-nvs', title: 'KVS / NVS JSA Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-epfo-ssa', title: 'EPFO SSA Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-rsmssb-ldc', title: 'RSMSSB LDC Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-upsssc-ja', title: 'UPSSSC Junior Assistant Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-psssb-clerk', title: 'PSSSB Clerk Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-district-court', title: 'District & Sessions Court Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-delhi-high-court', title: 'Delhi High Court SPA & JJA Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-patna-high-court', title: 'Patna High Court Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-rajasthan-high-court', title: 'Rajasthan High Court Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-punjab-haryana-high-court', title: 'Punjab & Haryana High Court Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-mp-high-court', title: 'MP High Court Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },
  { name: 'exam-bombay-high-court', title: 'Bombay High Court Typing Test', sub: EXAM_SUB, chips: EXAM_CHIPS },

  // Course pages (course-<slug>, the route /courses/<slug>).
  { name: 'course-complete-typing-course', title: 'Complete Typing Course', sub: 'English and Hindi, from the home row to exam-ready', chips: ['English & Hindi', '30 levels', 'Certificate'] },
  { name: 'course-banking-exam', title: 'Banking Exams Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-aiims-crc', title: 'AIIMS CRE Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-delhi-police-hcm', title: 'Delhi Police HCM Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-bihar-police', title: 'Bihar Police Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-up-police', title: 'UP Police ASI / Clerk Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-junior-assistant', title: 'Junior Assistant Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-junior-court-assistant', title: 'Supreme Court JCA Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-ssc-cgl', title: 'SSC CGL Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-ssc-chsl', title: 'SSC CHSL LDC / DEO Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-rrb-ntpc', title: 'RRB NTPC Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-allahabad-high-court', title: 'Allahabad High Court Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-superintendent', title: 'Superintendent Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-epfo-ssa', title: 'EPFO SSA Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-kvs-nvs', title: 'KVS / NVS Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-mp-cpct', title: 'MP CPCT Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-capf-hcm', title: 'CAPF HCM Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-dsssb-jja', title: 'DSSSB JJA Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-dsssb-ldc', title: 'DSSSB LDC Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-hprca-clerk', title: 'HPRCA JOA (IT) & Clerk Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-hp-court-clerk', title: 'HP Court Clerk Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-telangana-court-typist', title: 'Telangana Court Typist Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-ap-court-typist', title: 'AP Court Typist Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-csir-jsa', title: 'CSIR JSA Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-emrs-jsa', title: 'EMRS JSA Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-wbpsc-clerkship', title: 'WBPSC Clerkship Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-rsmssb-ldc', title: 'RSMSSB LDC Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-upsssc-ja', title: 'UPSSSC Junior Assistant Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-psssb-clerk', title: 'PSSSB Clerk Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-district-court', title: 'District Court Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-delhi-high-court', title: 'Delhi High Court Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-patna-high-court', title: 'Patna High Court Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-rajasthan-high-court', title: 'Rajasthan High Court Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-punjab-haryana-high-court', title: 'Punjab & Haryana High Court Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-bombay-high-court', title: 'Bombay High Court Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-mp-high-court', title: 'MPHC Assistant Grade-III Hindi Typing Course', sub: 'District courts · Remington GAIL', chips: ['100+ passages', '350 words', '10 minutes'] },
  { name: 'course-uksssc-ja', title: 'UKSSSC Junior Assistant Hindi Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-mp-police-asi', title: 'MP Police ASI Hindi Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-bssc-inter-level', title: 'BSSC Inter Level Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },
  { name: 'course-agniveer-clerk', title: 'Agniveer Clerk Typing Course', sub: COURSE_SUB, chips: COURSE_CHIPS },

  // Other pages.
  { name: 'typing-certificate-test', title: 'Typing Certificate Test', sub: 'Take the test and earn a TypingHub certificate', chips: ['Free', 'Verified online'] },
  { name: 'certificate-verification', title: 'Verify a Typing Certificate', sub: 'Check any TypingHub certificate by its number', chips: ['Public lookup', 'Free'] },
  { name: 'blog', title: 'TypingHub Blog', sub: 'Typing tips and exam guides for SSC, RRB and Court exams', chips: ['Exam guides', 'Typing tips'] },
  { name: 'typegear', title: 'TypeGear', sub: 'Keyboards and gear for typing exam practice', chips: ['Keyboards', 'Accessories'] },
  { name: 'about-us', title: 'About TypingHub', sub: 'Free typing practice for government exams, from New Delhi', chips: ['English & Hindi', 'Free tests'] },
  { name: 'faq', title: 'Frequently Asked Questions', sub: 'Tests, courses, certificates and payments', chips: ['Help', 'Support'] },

  // Keyword pages (kw-<slug>).
  { name: 'kw-kruti-dev-typing-test', title: 'Kruti Dev Typing Test', sub: 'कृतिदेव टाइपिंग टेस्ट: typewriter layout practice', chips: ['Hindi', 'Free'] },
  { name: 'kw-mangal-typing-test', title: 'Mangal Inscript Typing Test', sub: 'मंगल टाइपिंग टेस्ट: Unicode Hindi practice', chips: ['Hindi', 'Free'] },
  { name: 'kw-remington-gail-typing-test', title: 'Remington GAIL Typing Test', sub: 'रेमिंगटन गेल टाइपिंग: the layout most Hindi exams use', chips: ['Hindi', 'Free'] },
  { name: 'kw-english-typing-test', title: 'English Typing Test', sub: 'For government exams: speed, accuracy and exam rules', chips: ['English', 'Free'] },
  { name: 'kw-1-minute-typing-test', title: '1 Minute Typing Test', sub: 'A quick speed check in English or Hindi', chips: ['1 minute', 'Free'] },
  { name: 'kw-2-minute-typing-test', title: '2 Minute Typing Test', sub: 'Short speed test in English or Hindi', chips: ['2 minutes', 'Free'] },
  { name: 'kw-5-minute-typing-test', title: '5 Minute Typing Test', sub: 'Build speed and accuracy in English or Hindi', chips: ['5 minutes', 'Free'] },
  { name: 'kw-10-minute-typing-test', title: '10 Minute Typing Test', sub: 'The length most government typing tests use', chips: ['10 minutes', 'Free'] },
  { name: 'kw-15-minute-typing-test', title: '15 Minute Typing Test', sub: 'Endurance practice for SSC CGL and CPCT', chips: ['15 minutes', 'Free'] },
  { name: 'kw-10-minute-hindi-typing-test', title: '10 Minute Hindi Typing Test', sub: '10 मिनट हिंदी टाइपिंग टेस्ट', chips: ['Hindi', '10 minutes'] },
  { name: 'kw-35-wpm-typing-test', title: '35 WPM Typing Test', sub: 'Check if you reach the SSC CHSL English speed', chips: ['35 WPM', 'Free'] },
  { name: 'kw-2000-key-depressions-typing-test', title: '2000 Key Depressions Typing Test', sub: 'SSC CGL DEST practice in 15 minutes', chips: ['DEST', 'Free'] },
  { name: 'kw-kdph-to-wpm-calculator', title: 'KDPH to WPM Calculator', sub: 'Convert key depressions per hour into words per minute', chips: ['Calculator', 'Free'] },
  { name: 'kw-wpm-calculator', title: 'WPM Calculator', sub: 'Gross and net speed with the SSC formula', chips: ['Calculator', 'Free'] },
  { name: 'kw-kruti-dev-to-unicode-converter', title: 'Kruti Dev to Unicode Converter', sub: 'कृतिदेव से यूनिकोड (मंगल) में बदलें', chips: ['Converter', 'Free'] },
  { name: 'kw-unicode-to-kruti-dev-converter', title: 'Unicode to Kruti Dev Converter', sub: 'मंगल से कृतिदेव में बदलें', chips: ['Converter', 'Free'] },
  { name: 'kw-typing-test-paragraph', title: 'Typing Test Paragraphs', sub: 'English practice paragraphs for exam typing', chips: ['English', 'Free'] },
  { name: 'kw-hindi-typing-paragraph', title: 'Hindi Typing Paragraph', sub: 'हिंदी टाइपिंग पैराग्राफ: practice passages', chips: ['Hindi', 'Free'] },
  { name: 'kw-number-typing-test', title: 'Number Typing Test', sub: 'Practise digits, dates and figures', chips: ['Numbers', 'Free'] }
];

const b64 = (f) => fs.readFileSync(f).toString('base64');
const fontDir = path.join(ROOT, 'public/fonts/ui');
const fontFile = fs.readdirSync(fontDir).find((f) => /^montserrat-latin\.[0-9a-f]+\.woff2$/.test(f));
const FONT = b64(path.join(fontDir, fontFile));
const LOGO = b64(path.join(ROOT, 'public/logo512.png'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const html = ({ title, sub, chips = [] }) => {
  const size = title.length > 34 ? 50 : title.length > 24 ? 58 : 66;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: M; font-weight: 100 900; src: url(data:font/woff2;base64,${FONT}) format('woff2'); }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; position: relative; font-family: M, 'Nirmala UI', sans-serif; color: #0f172a;
  background: radial-gradient(circle at 0% 0%, #e0ecff 0, transparent 42%), radial-gradient(circle at 100% 100%, #fff4e0 0, transparent 38%), #ffffff; }
.disc { position: absolute; left: 58px; top: 112px; width: 330px; height: 330px; border-radius: 50%; background: #eef4ff; box-shadow: inset 0 0 0 10px #dbe7ff; }
.logo { position: absolute; left: 40px; top: 94px; width: 366px; height: 366px; }
.right { position: absolute; left: 440px; right: 56px; top: 74px; }
.mark { font-size: 50px; font-weight: 900; letter-spacing: -1px; line-height: 1; }
.mark .t { color: #0f172a; } .mark .h { color: #2563eb; } .mark .i { color: #d97706; }
.rule { width: 84px; height: 6px; border-radius: 3px; background: #d97706; margin: 26px 0 24px; }
h1 { font-size: ${size}px; font-weight: 800; line-height: 1.1; letter-spacing: -0.5px; color: #0f172a; }
p { margin-top: 18px; font-size: 27px; font-weight: 600; line-height: 1.35; color: #475569; }
.chips { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 26px; }
.chips span { padding: 9px 18px; border-radius: 999px; background: #eff6ff; border: 2px solid #bfdbfe; color: #1d4ed8; font-size: 21px; font-weight: 700; }
.band { position: absolute; left: 0; right: 0; bottom: 0; height: 72px; background: #2563eb; color: #fff; display: flex; align-items: center; justify-content: space-between; padding: 0 56px; }
.band b { font-size: 28px; font-weight: 800; letter-spacing: 0.3px; }
.band span { font-size: 22px; font-weight: 600; color: #dbeafe; }
.band::before { content: ''; position: absolute; left: 0; right: 0; top: -6px; height: 6px; background: #d97706; }
</style></head><body>
<div class="disc"></div>
<img class="logo" src="data:image/png;base64,${LOGO}" alt="">
<div class="right">
  <div class="mark"><span class="t">Typing</span><span class="h">Hub</span><span class="i">.in</span></div>
  <div class="rule"></div>
  <h1>${esc(title)}</h1>
  ${sub ? `<p>${esc(sub)}</p>` : ''}
  ${chips.length ? `<div class="chips">${chips.slice(0, 3).map((c) => `<span>${esc(c)}</span>`).join('')}</div>` : ''}
</div>
<div class="band"><b>typinghub.in</b><span>Free typing practice for government exams</span></div>
</body></html>`;
};

(async () => {
  const only = process.argv[2] || '';
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630 });
  let n = 0;
  for (const p of PAGES.filter((x) => x.name.startsWith(only))) {
    await page.setContent(html(p), { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => document.querySelector('.right').getBoundingClientRect().bottom > 630 - 72 - 14);
    if (overflow) throw new Error(`${p.name}: text runs into the bottom band; shorten it`);
    const file = path.join(OUT, `${p.name}.jpg`);
    await page.screenshot({ path: file, type: 'jpeg', quality: 86 });
    const kb = Math.round(fs.statSync(file).size / 1024);
    if (kb > 300) throw new Error(`${p.name}: ${kb} KB is over WhatsApp's 300 KB preview limit`);
    n += 1;
  }
  await browser.close();
  console.log(`ok: ${n} images in ${path.relative(process.cwd(), OUT)}`);
})().catch((e) => { console.error(e); process.exit(1); });

module.exports = { PAGES };
