/**
 * Partner welcome email (sent when a partner is approved or created by an
 * admin). Pure: builds subject/text/html from plain values, no I/O.
 */
const logic = require('./logic');

const POPULAR_COURSES = [
  { slug: 'ssc-chsl', label: 'SSC CHSL Typing Course' },
  { slug: 'ssc-cgl', label: 'SSC CGL DEST Typing Course' },
  { slug: 'rrb-ntpc', label: 'RRB NTPC Typing Course' },
  { slug: 'complete-typing-course', label: 'Complete 30-Level Typing Course' }
];

function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function partnerWelcomeMail({ name, code, rateBps, settings = logic.DEFAULT_SETTINGS, origin = 'https://typinghub.in', contactEmail = '' }) {
  const base = String(origin || 'https://typinghub.in').replace(/\/$/, '');
  const rate = logic.bpsToLabel(rateBps || settings.defaultCommissionBps || logic.DEFAULT_SETTINGS.defaultCommissionBps);
  const windowDays = settings.attributionWindowDays || 30;
  const holdDays = settings.holdDays || 7;
  const minPayout = Math.round((settings.minimumPayoutPaise || 50000) / 100);
  const dashboard = `${base}/affiliate/dashboard`;
  const mainLink = logic.buildReferralUrl(base, { code });
  const courseLinks = POPULAR_COURSES.map((c) => ({ ...c, url: logic.buildReferralUrl(base, { code, courseId: c.slug }) }));
  const contact = contactEmail || 'support@typinghub.in';

  const subject = `Welcome to the TypingHub Partner Programme — your code ${code}`;

  const text = [
    `Hello ${name},`,
    '',
    'Welcome to the TypingHub Partner Programme! Your partner profile is approved.',
    '',
    `Your partner code: ${code}`,
    `Your commission: ${rate}% of what the student pays for an eligible TypingHub course.`,
    '',
    'YOUR LINKS (share these anywhere)',
    `All courses: ${mainLink}`,
    ...courseLinks.map((c) => `${c.label}: ${c.url}`),
    '',
    `Students can also type your code ${code} at checkout. A referral link is remembered for ${windowDays} days.`,
    '',
    'WHERE TO PROMOTE',
    '- YouTube: put your link in the video description and pinned comment.',
    '- Telegram / WhatsApp: share your link with your exam-preparation groups.',
    '- Instagram: add your link to your bio and stories.',
    '- Coaching / classroom: give students your code to use at checkout.',
    '- Website or blog: link to the course pages above.',
    'Always label promotions as "Affiliate" or "Paid partnership".',
    '',
    'START IN 3 STEPS',
    `1. Sign in to TypingHub with this email (${base}). New to TypingHub? Register with this same email.`,
    `2. Open your dashboard: ${dashboard} — Google sign-in links it at once; password accounts get a one-time code by email.`,
    '3. Accept the partner terms, then copy your links and watch your sales and commission.',
    '',
    'PAYOUTS',
    `Commission stays pending for ${holdDays} days (refund window), then becomes available. Request a payout from the dashboard once you reach ₹${minPayout}; we pay by UPI or bank transfer.`,
    'Buying through your own link or code does not earn commission.',
    '',
    `Questions? Reply to this email or write to ${contact}.`,
    '',
    'Team TypingHub',
    base
  ].join('\n');

  const linkRow = (label, url) => `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;">
          <div style="font-size:12px;color:#64748b;font-weight:600;">${esc(label)}</div>
          <a href="${esc(url)}" style="font-size:13px;color:#1d4ed8;word-break:break-all;">${esc(url)}</a>
        </td>
      </tr>`;

  const html = `<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;">
        <tr><td style="background:#0f172a;padding:20px 24px;">
          <div style="font-size:20px;font-weight:800;color:#ffffff;">TypingHub<span style="color:#f97316;">.in</span></div>
          <div style="font-size:12px;color:#94a3b8;margin-top:2px;">Partner Programme</div>
        </td></tr>
        <tr><td style="padding:24px;">
          <h1 style="margin:0 0 8px;font-size:22px;line-height:1.3;">Welcome aboard, ${esc(name)}! 🎉</h1>
          <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#334155;">Your TypingHub partner profile is approved. Share TypingHub's government-exam typing courses and earn on every verified sale.</p>

          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;">
            <tr>
              <td style="padding:16px;" width="50%">
                <div style="font-size:11px;font-weight:700;letter-spacing:.5px;color:#1e3a8a;text-transform:uppercase;">Your partner code</div>
                <div style="font-size:24px;font-weight:800;color:#1e3a8a;letter-spacing:1px;margin-top:4px;">${esc(code)}</div>
              </td>
              <td style="padding:16px;" width="50%">
                <div style="font-size:11px;font-weight:700;letter-spacing:.5px;color:#166534;text-transform:uppercase;">Your commission</div>
                <div style="font-size:24px;font-weight:800;color:#166534;margin-top:4px;">${esc(rate)}%</div>
                <div style="font-size:11px;color:#475569;">of what the student pays</div>
              </td>
            </tr>
          </table>

          <h2 style="margin:22px 0 6px;font-size:16px;">Your referral links</h2>
          <p style="margin:0 0 6px;font-size:13px;color:#475569;">Students who open your link are linked to you for ${esc(windowDays)} days. They can also type <strong>${esc(code)}</strong> at checkout.</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            ${linkRow('All typing courses', mainLink)}
            ${courseLinks.map((c) => linkRow(c.label, c.url)).join('')}
          </table>

          <h2 style="margin:22px 0 6px;font-size:16px;">Where to promote</h2>
          <ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.7;color:#334155;">
            <li><strong>YouTube:</strong> link in the description and pinned comment.</li>
            <li><strong>Telegram / WhatsApp:</strong> share with your exam-preparation groups.</li>
            <li><strong>Instagram:</strong> link in bio and stories.</li>
            <li><strong>Coaching / classroom:</strong> give students your code for checkout.</li>
            <li><strong>Website or blog:</strong> link to the course pages above.</li>
          </ul>
          <p style="margin:8px 0 0;font-size:12px;color:#92400e;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:8px 10px;">Always label promotions as <strong>Affiliate</strong> or <strong>Paid partnership</strong>.</p>

          <h2 style="margin:22px 0 6px;font-size:16px;">Start in 3 steps</h2>
          <ol style="margin:0;padding-left:18px;font-size:13px;line-height:1.7;color:#334155;">
            <li>Sign in to TypingHub with <strong>this email</strong> (new? register with the same email).</li>
            <li>Open your partner dashboard and accept the partner terms.</li>
            <li>Copy your links and track clicks, sales and commission live.</li>
          </ol>
          <p style="margin:18px 0;text-align:center;">
            <a href="${esc(dashboard)}" style="display:inline-block;background:#1e3a8a;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 22px;border-radius:8px;">Open my partner dashboard</a>
          </p>

          <h2 style="margin:6px 0 6px;font-size:16px;">Payouts</h2>
          <p style="margin:0;font-size:13px;line-height:1.6;color:#334155;">Commission stays pending for ${esc(holdDays)} days (refund window), then becomes available. Request a payout from your dashboard once you reach ₹${esc(minPayout)} — we pay by UPI or bank transfer. Purchases through your own link or code don't earn commission.</p>

          <p style="margin:20px 0 0;font-size:13px;color:#475569;">Questions? Just reply, or write to <a href="mailto:${esc(contact)}" style="color:#1d4ed8;">${esc(contact)}</a>.</p>
          <p style="margin:10px 0 0;font-size:13px;color:#0f172a;font-weight:700;">Team TypingHub</p>
        </td></tr>
        <tr><td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:12px 24px;font-size:11px;color:#64748b;">
          TypingHub is an independent typing practice website and is not affiliated with SSC, RRB or any government body. <a href="${esc(base)}" style="color:#64748b;">${esc(base.replace(/^https?:\/\//, ''))}</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  return { subject, text, html };
}

module.exports = { partnerWelcomeMail, POPULAR_COURSES };
