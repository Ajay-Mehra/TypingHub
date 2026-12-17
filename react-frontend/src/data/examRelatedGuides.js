/**
 * Exam-page → published blog links. Used by ExamInfoContent, hub pages,
 * and crawler HTML so Google and candidates see the same internal links.
 * Only slugs that exist on the live blog sitemap.
 */

const G = {
  rssb: {
    title: 'RSSB LDC typing guide',
    sub: 'Speed, efficiency and marks',
    path: '/blog/rssb-ldc-typing-test-speed-efficiency-marks-devlys'
  },
  legal: {
    title: 'Legal passage drills',
    sub: 'Court terms and punctuation',
    path: '/blog/legal-passage-typing-practice-court-exams-words-citations-punctuation'
  },
  cgl: {
    title: 'SSC CGL DEST guide',
    sub: 'Rules, mistakes, WPM',
    path: '/blog/ssc-cgl-dest-typing-test-guide-rules-mistakes-and-wpm-requirements'
  },
  chsl: {
    title: 'SSC CHSL typing prep',
    sub: 'LDC, JSA and DEO',
    path: '/blog/ssc-chsl-typing-test-prep-ldc-jsa-deo'
  },
  rrb: {
    title: 'RRB NTPC CBTST rules',
    sub: 'Keyboard settings and Hindi practice',
    path: '/blog/rrb-ntpc-typing-skill-test-tst-formula-rules'
  },
  highcourt: {
    title: 'High Court typing rules',
    sub: 'Formatting and scoring',
    path: '/blog/high-court-typing-exams-formatting-scoring-rules'
  },
  delhiPolice: {
    title: 'Delhi Police HCM marks',
    sub: 'Speed-to-marks chart',
    path: '/blog/delhi-police-hcm-typing-test-marks-speed-chart'
  },
  epfo: {
    title: 'EPFO SSA typing test',
    sub: 'Speed and Backspace',
    path: '/blog/epfo-ssa-typing-test-speed-requirements-backspace-evaluation'
  },
  mistakes: {
    title: 'Common SSC typing mistakes',
    sub: 'What to stop doing',
    path: '/blog/common-typing-mistakes-ssc-aspirants-and-how-to-fix-them'
  },
  routine: {
    title: '15-minute daily routine',
    sub: 'CGL, CHSL and RRB',
    path: '/blog/15-minute-daily-typing-routine-ssc-cgl-chsl-rrb'
  },
  hindi: {
    title: 'English to Hindi typing',
    sub: 'Mangal and Remington GAIL',
    path: '/blog/english-to-hindi-typing-transition-mangal-remington-gail'
  },
  backspace: {
    title: 'Train without Backspace',
    sub: 'Build first-attempt accuracy',
    path: '/blog/how-to-stop-using-backspace-train-yourself-for-higher-typing-flow'
  },
  wpm: {
    title: 'WPM vs CPM in exams',
    sub: 'How boards count speed',
    path: '/blog/wpm-vs-cpm-the-math-behind-typing-speed-calculations'
  },
  beginners: {
    title: '30-day touch-typing roadmap',
    sub: 'Home row to exam speed',
    path: '/blog/touch-typing-for-beginners-30-day-step-by-step-learning-roadmap'
  },
  hands: {
    title: 'Sit, hands, eyes off the keys',
    sub: 'Beginner setup before mocks',
    path: '/blog/how-to-sit-place-hands-start-touch-typing'
  },
  fourWeek: {
    title: '4-week plan to 35 WPM',
    sub: 'CHSL and court qualifying',
    path: '/blog/four-week-plan-to-cross-35-wpm-chsl-court'
  },
  supremeCourt: {
    title: 'Supreme Court JCA typing test',
    sub: '35 WPM, 10 minutes, 3% mistakes',
    path: '/blog/supreme-court-jca-typing-test-35-wpm-10-minutes-3-percent-mistakes'
  },
  kvs: {
    title: 'KVS and NVS JSA typing test',
    sub: 'Corrigendum-2: 35 / 30 WPM',
    path: '/blog/kvs-nvs-jsa-typing-test-35-wpm-english-30-wpm-hindi-corrigendum-2'
  },
  cpct: {
    title: 'MP CPCT typing test',
    sub: '30 / 20 net WPM, 15 minutes each',
    path: '/blog/mp-cpct-typing-test-30-wpm-english-20-wpm-hindi-15-minutes-scorecard'
  }
};

const pack = (...keys) => keys.map((key) => G[key]);

const DEFAULT_RELATED_GUIDES = pack('mistakes', 'routine', 'wpm');
const HUB_RELATED_GUIDES = pack('cgl', 'chsl', 'rrb', 'highcourt');

const byRoute = {
  'ssc-cgl-test': pack('cgl', 'mistakes', 'routine'),
  'ssc-chsl-test': pack('chsl', 'fourWeek', 'routine'),
  'rrb-ntpc-test': pack('rrb', 'backspace', 'hindi'),
  'junior-assistant-test': pack('hands', 'mistakes', 'routine'),
  'superintendent-test': pack('fourWeek', 'mistakes', 'wpm'),
  'up-police-test': pack('hindi', 'mistakes', 'routine'),
  'bihar-police-test': pack('hindi', 'mistakes', 'routine'),
  'aiims-crc-test': pack('mistakes', 'routine', 'wpm'),
  'allahabad-high-court-test': pack('highcourt', 'mistakes', 'wpm'),
  'kvs-nvs-test': pack('kvs', 'beginners', 'routine'),
  'delhi-police-hcm-test': pack('delhiPolice', 'mistakes', 'wpm'),
  'epfo-ssa-test': pack('epfo', 'backspace', 'mistakes'),
  'rsmssb-ldc-test': pack('rssb', 'hindi', 'mistakes'),
  'upsssc-junior-assistant-test': pack('hindi', 'mistakes', 'routine'),
  'mp-cpct-test': pack('cpct', 'hindi', 'wpm'),
  'cpct-hindi-typing-test': pack('cpct', 'hindi', 'wpm'),
  'psssb-clerk-test': pack('mistakes', 'hindi', 'routine'),
  'district-court-test': pack('legal', 'mistakes', 'wpm'),
  'supreme-court-jca-test': pack('supremeCourt', 'highcourt', 'fourWeek'),
  'delhi-high-court-test': pack('highcourt', 'mistakes', 'wpm'),
  'patna-high-court-test': pack('highcourt', 'mistakes', 'wpm'),
  'rajasthan-high-court-test': pack('highcourt', 'mistakes', 'hindi'),
  'punjab-haryana-high-court-test': pack('highcourt', 'mistakes', 'wpm'),
  'bombay-high-court-test': pack('highcourt', 'mistakes', 'wpm'),
  'capf-hcm-test': pack('fourWeek', 'mistakes', 'wpm'),
  'dsssb-jja-test': pack('highcourt', 'fourWeek', 'mistakes'),
  'dsssb-ldc-test': pack('chsl', 'fourWeek', 'routine'),
  'hprca-clerk-test': pack('hands', 'mistakes', 'routine'),
  'hp-court-clerk-test': pack('highcourt', 'hindi', 'mistakes'),
  'telangana-court-typist-test': pack('highcourt', 'wpm', 'mistakes'),
  'ap-court-typist-test': pack('backspace', 'highcourt', 'mistakes'),
  'csir-jsa-test': pack('chsl', 'wpm', 'mistakes'),
  'emrs-jsa-test': pack('kvs', 'fourWeek', 'routine'),
  'wbpsc-clerkship-test': pack('beginners', 'hands', 'mistakes'),
  'uksssc-junior-assistant-test': pack('hindi', 'mistakes', 'routine'),
  'mp-police-asi-test': pack('cpct', 'hindi', 'routine'),
  'bssc-inter-level-test': pack('hindi', 'fourWeek', 'routine'),
  'agniveer-clerk-test': pack('beginners', 'hands', 'wpm'),
  'typing-test': pack('beginners', 'hindi', 'backspace', 'wpm'),
  'exam-wise-test': HUB_RELATED_GUIDES,
  'live-typing-test': pack('mistakes', 'fourWeek', 'routine')
};

const byExamName = {
  'SSC CGL DEST': byRoute['ssc-cgl-test'],
  'SSC CHSL Typing Test': byRoute['ssc-chsl-test'],
  'RRB NTPC Typing Test': byRoute['rrb-ntpc-test'],
  'Junior Assistant Typing Test': byRoute['junior-assistant-test'],
  'Superintendent Typing Test': byRoute['superintendent-test'],
  'UP Police Typing Test': byRoute['up-police-test'],
  'Bihar Police Typing Test': byRoute['bihar-police-test'],
  'AIIMS CRE Test': byRoute['aiims-crc-test'],
  'Allahabad High Court Test': byRoute['allahabad-high-court-test'],
  'KVS Typing Test': byRoute['kvs-nvs-test'],
  'Delhi Police HCM Test': byRoute['delhi-police-hcm-test'],
  'EPFO SSA Test': byRoute['epfo-ssa-test'],
  'RSMSSB LDC Test': byRoute['rsmssb-ldc-test'],
  'UPSSSC Junior Assistant Test': byRoute['upsssc-junior-assistant-test'],
  'MP CPCT Test': byRoute['mp-cpct-test'],
  'PSSSB Clerk Test': byRoute['psssb-clerk-test'],
  'District Court Typing Test': byRoute['district-court-test'],
  'Supreme Court JCA Test': byRoute['supreme-court-jca-test'],
  'Delhi High Court Test': byRoute['delhi-high-court-test'],
  'Patna High Court Test': byRoute['patna-high-court-test'],
  'Rajasthan High Court Test': byRoute['rajasthan-high-court-test'],
  'Punjab & Haryana High Court Test': byRoute['punjab-haryana-high-court-test'],
  'Bombay High Court Test': byRoute['bombay-high-court-test'],
  'CAPF HCM Typing Test': byRoute['capf-hcm-test'],
  'DSSSB JJA Typing Test': byRoute['dsssb-jja-test'],
  'DSSSB LDC Typing Test': byRoute['dsssb-ldc-test'],
  'HPRCA JOA (IT) & Clerk Typing Test': byRoute['hprca-clerk-test'],
  'HP District Court Clerk Typing Test': byRoute['hp-court-clerk-test'],
  'Telangana Court Typist Test': byRoute['telangana-court-typist-test'],
  'AP Court Typist Test': byRoute['ap-court-typist-test'],
  'CSIR JSA Typing Test': byRoute['csir-jsa-test'],
  'EMRS JSA Typing Test': byRoute['emrs-jsa-test'],
  'WBPSC Clerkship Typing Test': byRoute['wbpsc-clerkship-test'],
  'UKSSSC Junior Assistant Typing Test': byRoute['uksssc-junior-assistant-test'],
  'MP Police ASI Typing Test': byRoute['mp-police-asi-test'],
  'BSSC Inter Level Typing Test': byRoute['bssc-inter-level-test'],
  'Agniveer Clerk Typing Test': byRoute['agniveer-clerk-test']
};

const relatedGuidesForExamName = (examName) => byExamName[examName] || DEFAULT_RELATED_GUIDES;
const relatedGuidesForRoute = (route) => byRoute[route] || DEFAULT_RELATED_GUIDES;
const HOME_FEATURED_GUIDES = pack('cgl', 'chsl', 'rrb', 'mistakes');

module.exports = {
  relatedGuidesForExamName,
  relatedGuidesForRoute,
  DEFAULT_RELATED_GUIDES,
  HUB_RELATED_GUIDES,
  HOME_FEATURED_GUIDES
};
