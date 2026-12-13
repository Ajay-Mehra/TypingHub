/**
 * Link-preview image (og:image / twitter:image) for each route. The images are
 * 1200 x 630 JPEGs in public/images/og, drawn by scripts/og-images.js. The
 * build (scripts/prerender.js) and the server's crawler HTML
 * (backend/utils/examCrawlerHtml.js) read this map, so the image is in the HTML
 * that WhatsApp and Telegram fetch; they do not run JavaScript. Routes not
 * listed get the Home image from public/index.html.
 */
const { keywordPageSlugs } = require('./keywordPages/slugs');

const OG_BASE = 'https://typinghub.in/images/og/';
const OG_DEFAULT = `${OG_BASE}home.jpg`;

const ogImageNames = {
  '': 'home',
  'live-typing-test': 'live-typing-test',
  'typing-test': 'typing-test',
  'exam-wise-test': 'exam-wise-test',
  'create-test': 'create-test',
  'hindi-typing-test': 'hindi-typing-test',
  'typing-course': 'typing-course',
  certificate: 'certificate',
  'contact-us': 'contact',
  support: 'support',
  partners: 'partners',
  'ssc-cgl-test': 'exam-ssc-cgl',
  'ssc-chsl-test': 'exam-ssc-chsl',
  'rrb-ntpc-test': 'exam-rrb-ntpc',
  'mp-cpct-test': 'exam-mp-cpct',
  'cpct-hindi-typing-test': 'exam-mp-cpct',
  'delhi-police-hcm-test': 'exam-delhi-police-hcm',
  'up-police-test': 'exam-up-police',
  'bihar-police-test': 'exam-bihar-police',
  'mp-police-asi-test': 'exam-mp-police-asi',
  'capf-hcm-test': 'exam-capf-hcm',
  'agniveer-clerk-test': 'exam-agniveer-clerk',
  'aiims-crc-test': 'exam-aiims-cre',
  'csir-jsa-test': 'exam-csir-jsa',
  'emrs-jsa-test': 'exam-emrs-jsa',
  'dsssb-ldc-test': 'exam-dsssb-ldc',
  'dsssb-jja-test': 'exam-dsssb-jja',
  'bssc-inter-level-test': 'exam-bssc-inter',
  'uksssc-junior-assistant-test': 'exam-uksssc-ja',
  'wbpsc-clerkship-test': 'exam-wbpsc-clerkship',
  'junior-assistant-test': 'exam-junior-assistant',
  'superintendent-test': 'exam-superintendent',
  'supreme-court-jca-test': 'exam-supreme-court-jca',
  'hp-court-clerk-test': 'exam-hp-court-clerk',
  'hprca-clerk-test': 'exam-hprca-clerk',
  'ap-court-typist-test': 'exam-ap-court-typist',
  'telangana-court-typist-test': 'exam-telangana-court-typist',
  'allahabad-high-court-test': 'exam-allahabad-high-court',
  'kvs-nvs-test': 'exam-kvs-nvs',
  'epfo-ssa-test': 'exam-epfo-ssa',
  'rsmssb-ldc-test': 'exam-rsmssb-ldc',
  'upsssc-junior-assistant-test': 'exam-upsssc-ja',
  'psssb-clerk-test': 'exam-psssb-clerk',
  'district-court-test': 'exam-district-court',
  'delhi-high-court-test': 'exam-delhi-high-court',
  'patna-high-court-test': 'exam-patna-high-court',
  'rajasthan-high-court-test': 'exam-rajasthan-high-court',
  'punjab-haryana-high-court-test': 'exam-punjab-haryana-high-court',
  'mp-high-court-test': 'exam-mp-high-court',
  'bombay-high-court-test': 'exam-bombay-high-court',
  'typing-certificate-test': 'typing-certificate-test',
  'certificate-verification': 'certificate-verification',
  blog: 'blog',
  typegear: 'typegear',
  'about-us': 'about-us',
  faq: 'faq',
  'courses/complete-typing-course': 'course-complete-typing-course'
};
// Course pages: /courses/<slug>.
const COURSE_SLUGS = [
  'banking-exam', 'aiims-crc', 'delhi-police-hcm', 'bihar-police', 'up-police', 'junior-assistant',
  'junior-court-assistant', 'ssc-cgl', 'ssc-chsl', 'rrb-ntpc', 'allahabad-high-court',
  'superintendent', 'epfo-ssa', 'kvs-nvs', 'mp-cpct', 'capf-hcm', 'dsssb-jja', 'dsssb-ldc',
  'hprca-clerk', 'hp-court-clerk', 'telangana-court-typist', 'ap-court-typist', 'csir-jsa',
  'emrs-jsa', 'wbpsc-clerkship', 'rsmssb-ldc', 'upsssc-ja', 'psssb-clerk', 'district-court',
  'delhi-high-court', 'patna-high-court', 'rajasthan-high-court', 'punjab-haryana-high-court',
  'bombay-high-court', 'mp-high-court', 'uksssc-ja', 'mp-police-asi', 'bssc-inter-level', 'agniveer-clerk'
];
for (const slug of COURSE_SLUGS) ogImageNames[`courses/${slug}`] = `course-${slug}`;
for (const slug of keywordPageSlugs) ogImageNames[slug] = `kw-${slug}`;

/** The preview image URL for a route ("live-typing-test", "/live-typing-test" or "" for Home). */
const ogImageFor = (route) => {
  const key = String(route || '').replace(/^\/+|\/+$/g, '');
  const name = ogImageNames[key];
  return name ? `${OG_BASE}${name}.jpg` : OG_DEFAULT;
};

module.exports = { ogImageNames, ogImageFor, OG_DEFAULT, OG_BASE };
