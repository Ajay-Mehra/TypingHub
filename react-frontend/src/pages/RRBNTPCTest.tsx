import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import './SSCCGLTest.css'; // reuse same gov-style CSS

const config = {
  testName: 'RRB NTPC',
  timeLimit: 600,
  passageCategory: 'RRB NTPC',
  qualificationCriteria: {
    minWpm: 25,
    minAccuracy: 85
  }
};

const RRBNTPCTest = () => (
  <div>
    <Helmet>
      <title>RRB NTPC Typing Test — Free CBTST Practice | TypingHub</title>
      <meta name="description" content="Practice RRB NTPC typing test online for free. Computer-Based Typing Skill Test with no-backspace mode for Junior Clerk and Accounts Clerk posts. Hindi and English typing practice." />
      <meta name="keywords" content="RRB NTPC typing test, CBTST practice, RRB NTPC typing speed, Junior Clerk typing, no backspace typing test, RRB Hindi typing, railway typing test" />
      <link rel="canonical" href="https://typinghub.in/rrb-ntpc-test" />
      <meta property="og:title" content="RRB NTPC Typing Test — Free CBTST Practice | TypingHub" />
      <meta property="og:description" content="Free RRB NTPC CBTST typing practice. No-backspace mode for realistic exam simulation for Junior Clerk posts." />
      <meta property="og:url" content="https://typinghub.in/rrb-ntpc-test" />
      <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="TypingHub" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content="RRB NTPC Typing Test — Free CBTST Practice | TypingHub" />
      <meta name="twitter:description" content="Practice RRB NTPC typing test online for free. Computer-Based Typing Skill Test with no-backspace mode for Junior Clerk and Accounts Clerk posts." />
      <meta name="twitter:image" content="https://typinghub.in/images/Main_LOGO.webp" />
      <meta name="twitter:site" content="@typinghub" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "RRB NTPC Typing Test",
        "description": "Free RRB NTPC Computer-Based Typing Skill Test practice",
        "url": "https://typinghub.in/rrb-ntpc-test",
        "isPartOf": { "@type": "WebSite", "url": "https://typinghub.in" }
      })}</script>
    </Helmet>
    <TypingEngine config={config} />

    <div className="ssc-cgl-info">

      {/* 1. Exam Overview */}
      <div className="info-section">
        <h2>📌 RRB NTPC Typing Skill Test — Exam Overview</h2>
        <p className="intro-text">
          The <strong>Computer Based Typing Skill Test (CBTST)</strong> is a qualifying stage in the RRB NTPC
          selection process, conducted after Stage 1 CBT and Stage 2 CBT. It is mandatory only for specific
          clerical and typist posts. The test is qualifying in nature — it does not contribute to the final merit
          list but must be cleared to proceed to Document Verification.
        </p>
        <p className="intro-text">
          A key difference from SSC typing tests: <strong>Backspace and editing tools are disabled</strong> in RRB
          NTPC typing software. Errors are tracked and classified as Full Mistakes or Half Mistakes. Candidates
          must type as accurately as possible without the option to correct errors during the test.
        </p>
      </div>

      {/* 2. Basic Details */}
      <div className="info-section">
        <h2>📋 Basic Details</h2>
        <div className="details-grid">
          <div className="detail-card">
            <div className="detail-card-icon">⏱️</div>
            <div className="detail-card-label">Time Duration</div>
            <div className="detail-card-value">10 Minutes</div>
            <div className="detail-card-sub">Standard for all candidates (PwBD may get extra)</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🚫</div>
            <div className="detail-card-label">Backspace</div>
            <div className="detail-card-value">DISABLED</div>
            <div className="detail-card-sub">No editing — errors counted, not correctable</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🌐</div>
            <div className="detail-card-label">Language</div>
            <div className="detail-card-value">English or Hindi</div>
            <div className="detail-card-sub">Selected on RRB portal — default is English if not chosen</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🏆</div>
            <div className="detail-card-label">Nature</div>
            <div className="detail-card-value">Qualifying Only</div>
            <div className="detail-card-sub">No marks — pass/fail, not counted in merit</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">💻</div>
            <div className="detail-card-label">Mode</div>
            <div className="detail-card-value">Computer-Based</div>
            <div className="detail-card-sub">RRB-provided system — TCS platform in recent cycles</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🖊️</div>
            <div className="detail-card-label">Hindi Font</div>
            <div className="detail-card-value">Krutidev / Mangal</div>
            <div className="detail-card-sub">Both options available for Hindi medium candidates</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">📊</div>
            <div className="detail-card-label">Error System</div>
            <div className="detail-card-value">Full & Half Mistakes</div>
            <div className="detail-card-sub">Two-tier error classification system</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">📄</div>
            <div className="detail-card-label">Passage</div>
            <div className="detail-card-value">On-Screen</div>
            <div className="detail-card-sub">Passage displayed on screen — type alongside</div>
          </div>
        </div>
      </div>

      {/* 3. Eligible Posts */}
      <div className="info-section">
        <h2>🏛️ Posts Requiring Typing Skill Test</h2>
        <p>CBTST is mandatory only for the following posts in RRB NTPC:</p>
        <div className="two-col" style={{ marginTop: '10px' }}>
          <div className="inner-card">
            <h3>Undergraduate Level Posts (10+2)</h3>
            <div className="posts-list" style={{ marginTop: '8px' }}>
              {[
                'Junior Clerk cum Typist',
                'Accounts Clerk cum Typist',
              ].map(post => (
                <span key={post} className="post-pill">{post}</span>
              ))}
            </div>
            <p style={{ fontSize: '12px', color: 'var(--gov-subtext)', marginTop: '10px' }}>
              ℹ️ These posts recruit candidates who have passed 10+2 (Intermediate) level.
            </p>
          </div>
          <div className="inner-card">
            <h3>Graduate Level Posts (NOT requiring typing test)</h3>
            <div className="posts-list" style={{ marginTop: '8px' }}>
              {[
                'Junior Account Assistant cum Typist',
                'Senior Commercial cum Ticket Clerk',
                'Station Master',
                'Goods Guard',
                'Senior Time Keeper',
              ].map(post => (
                <span key={post} className="post-pill">{post}</span>
              ))}
            </div>
            <p style={{ fontSize: '12px', color: 'var(--gov-subtext)', marginTop: '10px' }}>
              ℹ️ These posts require CBAT (Computer Based Aptitude Test) instead of typing test.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Speed Requirements & Qualifying Standards */}
      <div className="info-section">
        <h2>🎯 Speed Requirements & Qualifying Standards</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>Minimum Speed Requirements</h3>
            <table className="standards-table">
              <thead>
                <tr>
                  <th>Language</th>
                  <th>Min Speed</th>
                  <th>Min Words in 10 min</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>English</strong></td>
                  <td><span className="badge badge-green">30 WPM</span></td>
                  <td>300 words</td>
                </tr>
                <tr>
                  <td><strong>Hindi</strong></td>
                  <td><span className="badge badge-yellow">25 WPM</span></td>
                  <td>250 words</td>
                </tr>
              </tbody>
            </table>
            <p style={{ marginTop: '8px', fontSize: '12px', color: 'var(--gov-subtext)' }}>
              ⚠️ Failing to type the minimum required words results in automatic disqualification,
              regardless of accuracy.
            </p>
          </div>
          <div className="inner-card">
            <h3>Error Classification & Tolerance</h3>
            <table className="standards-table">
              <thead>
                <tr>
                  <th>Error Type</th>
                  <th>Definition</th>
                  <th>Penalty</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Full Mistake</strong></td>
                  <td>Wrong word typed completely</td>
                  <td><span className="badge badge-red">1 mistake counted</span></td>
                </tr>
                <tr>
                  <td><strong>Half Mistake</strong></td>
                  <td>Minor error (spacing, case, punctuation)</td>
                  <td><span className="badge badge-yellow">0.5 mistake counted</span></td>
                </tr>
                <tr>
                  <td><strong>Ignored Errors</strong></td>
                  <td>Up to 5% of words typed</td>
                  <td><span className="badge badge-green">Not penalised</span></td>
                </tr>
              </tbody>
            </table>
            <p style={{ marginTop: '8px', fontSize: '12px', color: 'var(--gov-subtext)' }}>
              Errors are calculated up to two decimal places. At 300 words (English), up to ~15 mistakes are ignored.
            </p>
          </div>
        </div>
      </div>

      {/* 5. Test Pattern */}
      <div className="info-section">
        <h2>🖥️ Test Pattern — How CBTST is Conducted</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>Step-by-Step Process</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span>Candidate is seated at RRB-provided computer terminal</li>
              <li><span className="tip-num">2</span>Login with credentials provided by invigilator</li>
              <li><span className="tip-num">3</span>Verify personal details on screen — click <strong>CONFIRM</strong></li>
              <li><span className="tip-num">4</span>Passage displayed on screen — begins typing in the input area</li>
              <li><span className="tip-num">5</span>Timer runs for 10 minutes — <strong>Backspace is disabled</strong></li>
              <li><span className="tip-num">6</span>Software auto-locks at 10 minutes — no further input</li>
              <li><span className="tip-num">7</span>System counts words typed, full mistakes, and half mistakes automatically</li>
              <li><span className="tip-num">8</span>Result: Qualified / Not Qualified based on speed + error calculation</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>How Errors are Counted (No Backspace)</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Backspace, Delete, and arrow keys are <strong>completely disabled</strong></li>
              <li><span className="check warn">✗</span>Spell check and autocorrect are disabled</li>
              <li><span className="check warn">✗</span>Copy-paste functionality is blocked</li>
              <li><span className="check info">i</span>Every incorrectly typed word is marked as Full Mistake or Half Mistake</li>
              <li><span className="check info">i</span>If candidate finishes early and the passage scrolls again, they may continue typing</li>
              <li><span className="check ok">✓</span>5% of total typed words worth of errors are forgiven in final calculation</li>
              <li><span className="check ok">✓</span>Errors calculated to two decimal places for precise evaluation</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 6. Important Guidelines */}
      <div className="info-section">
        <h2>📜 Important Guidelines</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>✅ What is Allowed</h3>
            <ul className="checklist">
              <li><span className="check ok">✓</span>Choosing English or Hindi on the RRB portal before the test</li>
              <li><span className="check ok">✓</span>Hindi candidates can choose Krutidev or Mangal font layout</li>
              <li><span className="check ok">✓</span>Continuing to type if passage resets after completion (within 10 min)</li>
              <li><span className="check ok">✓</span>Requesting invigilator help for login or technical issues</li>
              <li><span className="check ok">✓</span>PwBD accommodations (extra time / exemption) if pre-approved</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>❌ What is NOT Allowed</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Using Backspace, Delete, or any editing key — completely disabled</li>
              <li><span className="check warn">✗</span>Using personal keyboards, mice, or external devices</li>
              <li><span className="check warn">✗</span>Changing language medium on the day of the test</li>
              <li><span className="check warn">✗</span>Using mobile phones or electronic devices in the exam hall</li>
              <li><span className="check warn">✗</span>Talking or communicating with other candidates during the test</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 7. Preparation Tips */}
      <div className="info-section">
        <h2>📚 Preparation Tips</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>The No-Backspace Strategy</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Practice without backspace:</strong> Most critical — disable backspace in your practice software and train yourself to type forward only</li>
              <li><span className="tip-num">2</span><strong>Accuracy over speed:</strong> Since you cannot correct errors, focus on getting each word right the first time</li>
              <li><span className="tip-num">3</span><strong>Read ahead:</strong> Train your eyes to read 2–3 words ahead — gives time to mentally prepare for difficult words</li>
              <li><span className="tip-num">4</span><strong>Rhythm consistency:</strong> Maintain a steady pace — panic after a wrong word leads to more errors</li>
              <li><span className="tip-num">5</span><strong>Target buffer speed:</strong> Aim for 35+ WPM (English) or 30+ WPM (Hindi) in practice to have buffer over the minimum</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Hindi Medium Preparation</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Choose font early:</strong> Decide between Krutidev and Mangal and stick to one — they have different keyboard layouts</li>
              <li><span className="tip-num">2</span><strong>Krutidev layout:</strong> Phonetic-style layout — most common in state govt exams, easier to learn</li>
              <li><span className="tip-num">3</span><strong>Mangal (Unicode):</strong> Used for modern Hindi typing — check which font your exam center uses</li>
              <li><span className="tip-num">4</span><strong>Matras practice:</strong> Practice matras (aa, ee, oo) and half-characters specifically — these cause most errors</li>
              <li><span className="tip-num">5</span><strong>Mock tests:</strong> Use RRB-style typing simulators that replicate the no-backspace environment</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 8. Test Day Instructions */}
      <div className="info-section">
        <h2>📅 Test Day Instructions</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>Before the Test</h3>
            <ul className="checklist">
              <li><span className="check ok">✓</span>Arrive at least <strong>30 minutes early</strong> — late entry will not be permitted</li>
              <li><span className="check ok">✓</span>Carry Admit Card, original photo ID (Aadhaar / PAN / Passport), and passport-size photo</li>
              <li><span className="check ok">✓</span>Carry PwBD certificate if claiming accommodation or exemption</li>
              <li><span className="check ok">✓</span>Do light finger stretching before entering the exam hall</li>
              <li><span className="check warn">✗</span>Do not carry mobile phone, smart watch, or any electronic gadgets</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>During the Test</h3>
            <ul className="checklist">
              <li><span className="check ok">✓</span>Verify personal details carefully before clicking <strong>CONFIRM</strong></li>
              <li><span className="check ok">✓</span>Keep a steady, consistent typing rhythm throughout the 10 minutes</li>
              <li><span className="check ok">✓</span>If you make an error — continue forward, do not pause or try to fix it</li>
              <li><span className="check ok">✓</span>Track rough word count mentally — aim for 30+ words per minute mark</li>
              <li><span className="check warn">✗</span>Do not instinctively reach for Backspace — it will type a character or do nothing</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 9. PWD / Special Accommodations */}
      <div className="info-section">
        <h2>♿ PWD & Special Accommodations</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>Exemptions from Typing Test</h3>
            <ul className="checklist">
              <li><span className="check info">i</span><strong>Blindness (permanent):</strong> Candidates with permanent blindness may be exempted with a certificate from a competent medical authority</li>
              <li><span className="check info">i</span><strong>Cerebral Palsy:</strong> Candidates with cerebral palsy affecting motor control may be exempted with appropriate medical documentation</li>
              <li><span className="check info">i</span><strong>Loss of both hands:</strong> Candidates unable to operate a keyboard due to physical disability may apply for exemption</li>
              <li><span className="check ok">✓</span>All exemptions must be claimed at the time of application with valid medical certificates</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>PwBD Accommodations</h3>
            <ul className="checklist">
              <li><span className="check info">i</span>PwBD candidates eligible for scribe during written exam may get <strong>compensatory time</strong> in typing test</li>
              <li><span className="check info">i</span>Candidates with one-handed disability may get modified keyboard arrangement</li>
              <li><span className="check ok">✓</span>All accommodations are based on Railway Recruitment Board's discretion and the nature of disability</li>
              <li><span className="check ok">✓</span>Must be pre-approved during the application stage — not claimable on exam day</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 10. Common Mistakes to Avoid */}
      <div className="info-section">
        <h2>⚠️ Common Mistakes to Avoid</h2>
        <div className="three-col">
          <div className="inner-card">
            <h3>During Practice</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Practicing with backspace enabled — completely different from actual exam</li>
              <li><span className="check warn">✗</span>Focusing only on speed — accuracy matters more when errors can't be corrected</li>
              <li><span className="check warn">✗</span>Not practicing Hindi font layout if planning to type in Hindi</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>During Test</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Pausing after an error — wastes time and breaks rhythm</li>
              <li><span className="check warn">✗</span>Reaching for Backspace instinctively mid-test</li>
              <li><span className="check warn">✗</span>Typing too fast and accumulating many errors instead of steady accurate pace</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Application Stage</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Not selecting language medium on RRB portal — defaults to English</li>
              <li><span className="check warn">✗</span>Applying for posts that require CBAT (aptitude test) instead of typing test</li>
              <li><span className="check warn">✗</span>Not carrying required documents and PwBD certificates to exam center</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 11. Pro Tips */}
      <div className="info-section">
        <h2>💡 Pro Tips for Success</h2>
        <ul className="tips-list">
          <li><span className="tip-num">1</span><strong>The no-backspace mindset:</strong> Train yourself to mentally accept each error and move on — dwelling on a mistake costs you more words than the mistake itself</li>
          <li><span className="tip-num">2</span><strong>Know your 5% buffer:</strong> At 300 words (English), ~15 mistakes are ignored. Type confidently knowing small errors won't disqualify you</li>
          <li><span className="tip-num">3</span><strong>Full vs Half mistake awareness:</strong> Spacing errors and punctuation are Half Mistakes (0.5) — wrong words are Full Mistakes (1). Focus on getting words right, not punctuation perfection</li>
          <li><span className="tip-num">4</span><strong>RRB simulator practice:</strong> Use TCS iON typing simulator or RRB-specific no-backspace typing tools — standard typing websites don't simulate actual exam conditions</li>
          <li><span className="tip-num">5</span><strong>Consistent daily practice:</strong> 20–30 min daily of no-backspace timed sessions for 4–6 weeks is enough to build the required muscle memory and calm under pressure</li>
          <li><span className="tip-num">6</span><strong>Language default trap:</strong> If you do not select a language on the RRB portal, English is automatically assigned. Log in to your application dashboard and confirm your choice before the admit card is issued</li>
        </ul>
      </div>

      {/* 12. Disclaimer */}
      <div className="info-section">
        <h2>📢 Disclaimer & Latest Notification</h2>
        <div className="disclaimer-box">
          ⚠️ <strong>Always verify with the latest official RRB notification before your exam.</strong> Typing speed
          requirements, error tolerance, eligible posts, and PwBD accommodation rules may vary between notifications
          (Graduate Level vs Undergraduate Level) and recruitment cycles. This page reflects general guidelines based
          on recent RRB NTPC cycles (CEN 05/2024 and CEN 06/2024). For the most accurate information, refer to the
          official Railway Recruitment Board websites such as{' '}
          <a href="https://www.rrbcdg.gov.in" target="_blank" rel="noopener noreferrer">rrbcdg.gov.in</a>{' '}
          and your respective regional RRB portal.
        </div>
      </div>

    </div>
  </div>
);

export default RRBNTPCTest;
