/**
 * Partner welcome email (sent when a partner is approved or created by an
 * admin). Pure: builds subject/text/html from plain values, no I/O. Rendered
 * with the shared site layout in utils/emailLayout.js.
 */
const logic = require('./logic');
const { renderEmail } = require('../utils/emailLayout');

const POPULAR_COURSES = [
  { slug: 'ssc-chsl', label: 'SSC CHSL Typing Course' },
  { slug: 'ssc-cgl', label: 'SSC CGL DEST Typing Course' },
  { slug: 'rrb-ntpc', label: 'RRB NTPC Typing Course' },
  { slug: 'complete-typing-course', label: 'Complete 30-Level Typing Course' }
];

function partnerWelcomeMail({ name, code, rateBps, settings = logic.DEFAULT_SETTINGS, origin = 'https://typinghub.in', contactEmail = '', logoSrc }) {
  const base = String(origin || 'https://typinghub.in').replace(/\/$/, '');
  const rate = logic.bpsToLabel(rateBps || settings.defaultCommissionBps || logic.DEFAULT_SETTINGS.defaultCommissionBps);
  const windowDays = settings.attributionWindowDays || 30;
  const holdDays = settings.holdDays || 7;
  const minPayout = Math.round((settings.minimumPayoutPaise || 50000) / 100);
  const dashboard = `${base}/affiliate/dashboard`;
  const mainLink = logic.buildReferralUrl(base, { code });
  const courseLinks = POPULAR_COURSES.map((c) => ({ ...c, url: logic.buildReferralUrl(base, { code, courseId: c.slug }) }));
  const contact = contactEmail || 'support@typinghub.in';
  const who = String(name || '').trim();

  const subject = `Welcome to the TypingHub Partner Programme — your code ${code}`;

  const { html, text } = renderEmail({
    origin: base,
    logoSrc,
    eyebrow: 'Partner Program',
    context: 'Your partner profile is approved',
    preheader: `Your partner code is ${code} and your commission is ${rate}%.`,
    title: who ? `Welcome aboard, ${who}` : 'Welcome aboard',
    blocks: [
      'Welcome to the TypingHub Partner Programme! Your partner profile is approved. Share TypingHub\'s government-exam typing courses and earn on every verified sale.',
      { highlight: [
        { label: 'Your partner code', value: code, tone: 'blue' },
        { label: 'Your commission', value: `${rate}%`, sub: 'of what the student pays for an eligible TypingHub course', tone: 'blue' }
      ] },
      { heading: 'Your referral links' },
      ['Students who open your link are linked to you for ', { b: `${windowDays} days` }, '. They can also type ', { code }, ' at checkout.'],
      { links: [{ label: 'All typing courses', url: mainLink }, ...courseLinks.map((c) => ({ label: c.label, url: c.url }))] },
      { heading: 'Where to promote' },
      { list: [
        [{ b: 'YouTube:' }, ' put your link in the video description and pinned comment.'],
        [{ b: 'Telegram / WhatsApp:' }, ' share your link with your exam-preparation groups.'],
        [{ b: 'Instagram:' }, ' add your link to your bio and stories.'],
        [{ b: 'Coaching / classroom:' }, ' give students your code to use at checkout.'],
        [{ b: 'Website or blog:' }, ' link to the course pages above.']
      ] },
      { note: ['Always label promotions as ', { b: '"Affiliate"' }, ' or ', { b: '"Paid partnership"' }, '.'], tone: 'amber' },
      { heading: 'Start in 3 steps' },
      { ordered: true, list: [
        ['Sign in to TypingHub with ', { b: 'this email' }, ` (${base}). New to TypingHub? Register with this same email.`],
        'Open your partner dashboard. Google sign-in links it at once; password accounts get a one-time code by email.',
        'Accept the partner terms, then copy your links and watch your sales and commission.'
      ] }
    ],
    button: { label: 'Open my partner dashboard', url: dashboard },
    after: [
      { heading: 'Payouts' },
      `Commission stays pending for ${holdDays} days (refund window), then becomes available. Request a payout from the dashboard once you reach ₹${minPayout}; we pay by UPI or bank transfer.`,
      { chips: [
        { text: `${rate}% commission`, tone: 'blue' },
        { text: `${holdDays}-day hold`, tone: 'neutral' },
        { text: `Payout from ₹${minPayout}`, tone: 'green' }
      ] },
      { small: 'Buying through your own link or code does not earn commission.' }
    ],
    help: ['Questions? Reply to this email or write to ', { a: contact, href: `mailto:${contact}` }, '.'],
    reason: 'You received this email because your TypingHub partner application was approved.'
  });

  return { subject, text, html };
}

module.exports = { partnerWelcomeMail, POPULAR_COURSES };
