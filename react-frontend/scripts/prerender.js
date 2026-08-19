const fs = require('fs');
const path = require('path');

const BUILD_DIR = path.join(__dirname, '..', 'build');
const TEMPLATE_PATH = path.join(BUILD_DIR, 'index.html');

if (!fs.existsSync(TEMPLATE_PATH)) {
  console.error(`[Prerender Error] Build template not found at ${TEMPLATE_PATH}. Please run build first.`);
  process.exit(1);
}

const template = fs.readFileSync(TEMPLATE_PATH, 'utf8');

const pages = {
  'typing-course': {
    title: 'Complete Touch Typing Course | TypingHub.in',
    description: 'Master touch typing in 30 days. Level-by-level typing course with real-time accuracy and speed tracking designed for beginners and government exam students.',
    canonical: 'https://typinghub.in/typing-course/'
  },
  'about-us': {
    title: 'About Us — TypingHub.in',
    description: 'Learn about TypingHub.in, the leading platform providing state-of-the-art touch typing resources, expert guides, and mock tests for government exam preparation.',
    canonical: 'https://typinghub.in/about-us/'
  },
  'contact-us': {
    title: 'Contact Us — TypingHub.in',
    description: 'Have questions or need assistance? Get in touch with the TypingHub.in support team. We are here to help you solve typing exam queries and technical issues.',
    canonical: 'https://typinghub.in/contact-us/'
  },
  'faq': {
    title: 'Frequently Asked Questions (FAQ) — TypingHub.in',
    description: 'Find answers to common questions about typing speeds, backspace rules, government exams, certificates, and mock tests on TypingHub.in.',
    canonical: 'https://typinghub.in/faq/'
  },
  'terms-of-service': {
    title: 'Terms of Service — TypingHub.in',
    description: 'Read the official terms and conditions for using the TypingHub.in website, services, mock tests, and certification portal.',
    canonical: 'https://typinghub.in/terms-of-service/'
  },
  'privacy-policy': {
    title: 'Privacy Policy — TypingHub.in',
    description: 'Learn how TypingHub.in handles, stores, and protects user data and personal credentials securely.',
    canonical: 'https://typinghub.in/privacy-policy/'
  },
  'refund-policy': {
    title: 'Refund Policy — TypingHub.in',
    description: 'Review the refund policies for premium typing course packages and verified typing test certification orders on TypingHub.in.',
    canonical: 'https://typinghub.in/refund-policy/'
  },
  'typegear': {
    title: 'TypeGear Store — TypingHub.in',
    description: 'Explore and buy premium keyboard accessories, keycaps, mechanical switches, and ergonomics typing gears on TypingHub.in.',
    canonical: 'https://typinghub.in/typegear/'
  },
  'ssc-cgl-test': {
    title: 'SSC CGL DEST Mock Test Practice — TypingHub.in',
    description: 'Free online SSC CGL DEST typing tests with official layout, real-time WPM calculation, backspace count, and exam-standard evaluation rules.',
    canonical: 'https://typinghub.in/ssc-cgl-test/'
  },
  'ssc-chsl-test': {
    title: 'SSC CHSL Typing Test Mock Practice — TypingHub.in',
    description: 'Practice SSC CHSL typing mock test with actual layout, evaluation rules, and standard speed parameters.',
    canonical: 'https://typinghub.in/ssc-chsl-test/'
  },
  'rrb-ntpc-test': {
    title: 'RRB NTPC TST Mock Test Practice — TypingHub.in',
    description: 'Prepare for RRB NTPC typing skill test with simulated exam keyboard engine and high-standard practice passages.',
    canonical: 'https://typinghub.in/rrb-ntpc-test/'
  }
};

console.log('=== Starting SEO Pre-rendering ===');

for (const [route, meta] of Object.entries(pages)) {
  const dirPath = path.join(BUILD_DIR, route);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }

  let html = template;

  // Replace Title
  html = html.replace(/<title>.*?<\/title>/i, `<title>${meta.title}</title>`);
  
  // Replace Open Graph Title
  html = html.replace(/<meta property="og:title" content=".*?"/gi, `<meta property="og:title" content="${meta.title}"`);
  html = html.replace(/<meta property="twitter:title" content=".*?"/gi, `<meta property="twitter:title" content="${meta.title}"`);

  // Replace Meta Description
  html = html.replace(/<meta\s+name="description"\s+content=".*?"/i, `<meta name="description" content="${meta.description}"`);
  html = html.replace(/<meta property="og:description" content=".*?"/gi, `<meta property="og:description" content="${meta.description}"`);
  html = html.replace(/<meta property="twitter:description" content=".*?"/gi, `<meta property="twitter:description" content="${meta.description}"`);

  // Replace Canonical Link
  html = html.replace(/<link rel="canonical" href=".*?"/i, `<link rel="canonical" href="${meta.canonical}"`);

  fs.writeFileSync(path.join(dirPath, 'index.html'), html, 'utf8');
  console.log(`Generated pre-rendered index.html for: /${route}`);
}

console.log('=== Pre-rendering Completed Successfully ===');
