import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import './SSCCGLTest.css';

const config = {
  testName: 'UP Police',
  timeLimit: 600,
  passageCategory: 'UP Police',
  qualificationCriteria: {
    minWpm: 25,
    minAccuracy: 85
  }
};

const UPPoliceTest = () => (
  <div>
    <Helmet>
      <title>UP Police Typing Test — Free ASI Clerk Practice | TypingHub</title>
      <meta name="description" content="Practice UP Police typing test online for free. Hindi and English typing for ASI Clerk, ASI Accounts, SI Confidential and Computer Operator posts. Krutidev font support." />
      <meta name="keywords" content="UP Police typing test, UP Police ASI typing, UPPBPB typing test, Hindi typing UP Police, Krutidev typing test, UP Police ASI clerk typing" />
      <link rel="canonical" href="https://typinghub.in/up-police-test" />
      <meta property="og:title" content="UP Police Typing Test — Free ASI Clerk Practice | TypingHub" />
      <meta property="og:description" content="Free UP Police typing test practice for ASI Clerk, SI Confidential posts. Hindi Krutidev font supported." />
      <meta property="og:url" content="https://typinghub.in/up-police-test" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "UP Police Typing Test",
        "description": "Free UP Police typing test practice for ASI Clerk and other posts",
        "url": "https://typinghub.in/up-police-test",
        "isPartOf": { "@type": "WebSite", "url": "https://typinghub.in" }
      })}</script>
    </Helmet>
    <TypingEngine config={config} />

    <div className="ssc-cgl-info">

      {/* 1. Exam Overview */}
      <div className="info-section">
        <h2>📌 UP Police Typing Test — Exam Overview</h2>
        <p className="intro-text">
          The <strong>UP Police Typing Test</strong> is conducted by the <strong>Uttar Pradesh Police Recruitment
          and Promotion Board (UPPBPB / UPPRPB)</strong> for clerical and administrative posts in the UP Police
          force. It is a mandatory qualifying stage held after the written examination and physical tests.
        </p>
        <p className="intro-text">
          Typing tests are required for specific posts such as <strong>ASI (Clerk)</strong>, <strong>ASI (Accounts)</strong>,
          <strong>SI (Confidential)</strong>, and <strong>Computer Operator</strong>. Each post has different
          speed requirements — Hindi typing is primary for most UP Police posts since state-level work is
          conducted in Hindi. The test is qualifying in nature for most posts — it does not add to the merit
          score in the written exam.
        </p>
      </div>

      {/* 2. Basic Details */}
      <div className="info-section">
        <h2>📋 Basic Details</h2>
        <div className="details-grid">
          <div className="detail-card">
            <div className="detail-card-icon">⏱️</div>
            <div className="detail-card-label">Time Duration</div>
            <div className="detail-card-value">10–15 Minutes</div>
            <div className="detail-card-sub">Varies by post — check specific notification</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🌐</div>
            <div className="detail-card-label">Primary Language</div>
            <div className="detail-card-value">Hindi (Main)</div>
            <div className="detail-card-sub">English also required for SI Confidential & Computer Operator</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🏆</div>
            <div className="detail-card-label">Nature</div>
            <div className="detail-card-value">Qualifying Only</div>
            <div className="detail-card-sub">Does not add to written exam merit score</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">💻</div>
            <div className="detail-card-label">Mode</div>
            <div className="detail-card-value">Computer-Based</div>
            <div className="detail-card-sub">UPPBPB-provided systems at exam centers</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🖊️</div>
            <div className="detail-card-label">Hindi Font</div>
            <div className="detail-card-value">Krutidev</div>
            <div className="detail-card-sub">Remington/Krutidev layout — most UP Police exams</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">📄</div>
            <div className="detail-card-label">Passage Type</div>
            <div className="detail-card-value">Police / Admin Text</div>
            <div className="detail-card-sub">Hindi passages from police/administrative content</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">📋</div>
            <div className="detail-card-label">Conducting Body</div>
            <div className="detail-card-value">UPPBPB / UPPRPB</div>
            <div className="detail-card-sub">Uttar Pradesh Police Recruitment & Promotion Board</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🎯</div>
            <div className="detail-card-label">Post Level</div>
            <div className="detail-card-value">ASI / SI / Operator</div>
            <div className="detail-card-sub">Group C — clerical and administrative police posts</div>
          </div>
        </div>
      </div>

      {/* 3. Posts & Speed Requirements */}
      <div className="info-section">
        <h2>🏛️ Posts Requiring Typing Test & Speed Requirements</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>Post-wise Typing Speed (Official)</h3>
            <table className="standards-table">
              <thead>
                <tr>
                  <th>Post</th>
                  <th>Hindi</th>
                  <th>English</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>ASI Clerk</strong></td>
                  <td><span className="badge badge-green">25 WPM</span></td>
                  <td><span className="badge badge-blue">—</span></td>
                </tr>
                <tr>
                  <td><strong>ASI Accounts</strong></td>
                  <td><span className="badge badge-green">15 WPM</span></td>
                  <td><span className="badge badge-blue">—</span></td>
                </tr>
                <tr>
                  <td><strong>SI (Confidential)</strong></td>
                  <td><span className="badge badge-green">25 WPM</span></td>
                  <td><span className="badge badge-yellow">30 WPM</span></td>
                </tr>
                <tr>
                  <td><strong>Computer Operator Gr. A</strong></td>
                  <td><span className="badge badge-green">25 WPM</span></td>
                  <td><span className="badge badge-yellow">30 WPM</span></td>
                </tr>
                <tr>
                  <td><strong>SI (Clerk) — 2026</strong></td>
                  <td><span className="badge badge-green">25 WPM</span></td>
                  <td><span className="badge badge-yellow">35 WPM</span></td>
                </tr>
              </tbody>
            </table>
            <p style={{ marginTop: '8px', fontSize: '12px', color: 'var(--gov-subtext)' }}>
              ⚠️ Speed requirements vary by recruitment cycle. Always verify with the specific UPPBPB notification.
            </p>
          </div>
          <div className="inner-card">
            <h3>Selection Process (General Pattern)</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Written Exam:</strong> MCQ-based offline/online test — minimum 35% per subject and 40% overall required</li>
              <li><span className="tip-num">2</span><strong>PET (Physical Efficiency Test):</strong> Running, long jump etc. — for posts that require it</li>
              <li><span className="tip-num">3</span><strong>PST (Physical Standard Test):</strong> Height, chest measurement verification</li>
              <li><span className="tip-num">4</span><strong>Typing Test:</strong> Computer-based Hindi/English typing — qualifying stage</li>
              <li><span className="tip-num">5</span><strong>Document Verification:</strong> Original certificates verified post typing test</li>
              <li><span className="tip-num">6</span><strong>Medical Examination:</strong> Final fitness assessment before appointment</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 4. Test Pattern */}
      <div className="info-section">
        <h2>🖥️ Test Pattern — How the Typing Test is Conducted</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>Step-by-Step Process</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span>Candidate seated at UPPBPB-provided computer terminal</li>
              <li><span className="tip-num">2</span>Login credentials provided by invigilator</li>
              <li><span className="tip-num">3</span>Personal details on screen — verify and click <strong>CONFIRM</strong></li>
              <li><span className="tip-num">4</span>Hindi or English passage displayed depending on post</li>
              <li><span className="tip-num">5</span>Timer starts — type within the allotted time (10–15 min)</li>
              <li><span className="tip-num">6</span>Software locks after time is up — no further input</li>
              <li><span className="tip-num">7</span>Net words, key depressions, and error % calculated automatically</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Key Features of UP Police Typing Test</h3>
            <ul className="checklist">
              <li><span className="check info">i</span><strong>Hindi is primary:</strong> Most UP Police clerical posts require Hindi typing — Krutidev/Remington layout</li>
              <li><span className="check info">i</span>Passages are police/administrative content — orders, circulars, police report formats</li>
              <li><span className="check ok">✓</span>Backspace is generally allowed — errors can be corrected during the test</li>
              <li><span className="check ok">✓</span>Remaining time after completing passage can be used for corrections</li>
              <li><span className="check info">i</span>O Level certificate required for Computer Operator post alongside typing test</li>
              <li><span className="check warn">✗</span>Personal keyboards, devices, and mobile phones not permitted</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 5. Important Guidelines */}
      <div className="info-section">
        <h2>📜 Important Guidelines</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>✅ What is Allowed</h3>
            <ul className="checklist">
              <li><span className="check ok">✓</span>Using Backspace / Delete to correct errors during the test</li>
              <li><span className="check ok">✓</span>Using remaining time after passage completion for corrections</li>
              <li><span className="check ok">✓</span>Requesting invigilator for login or technical issues</li>
              <li><span className="check ok">✓</span>PwBD accommodations (extra time) if pre-approved at registration</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>❌ What is NOT Allowed</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Using personal keyboards, mice, or external devices</li>
              <li><span className="check warn">✗</span>Using mobile phones or electronic gadgets inside the hall</li>
              <li><span className="check warn">✗</span>Talking or communicating with other candidates</li>
              <li><span className="check warn">✗</span>Leaving the seat without invigilator's permission</li>
              <li><span className="check warn">✗</span>Changing language or font on exam day</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 6. Preparation Tips */}
      <div className="info-section">
        <h2>📚 Preparation Tips</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>Hindi Typing (Primary Focus)</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Krutidev / Remington layout:</strong> This is the standard for UP Police — practice specifically on this keyboard layout, not Unicode/Mangal</li>
              <li><span className="tip-num">2</span><strong>Target 30+ WPM Hindi:</strong> For ASI Clerk (25 WPM required), practice at 30 WPM for comfortable buffer</li>
              <li><span className="tip-num">3</span><strong>Matras and half-characters:</strong> aa (आ), ee (ई), half-characters — practice these extensively as they cause most errors</li>
              <li><span className="tip-num">4</span><strong>Police content:</strong> Practice with Hindi administrative text — FIR formats, police orders, departmental notices</li>
              <li><span className="tip-num">5</span><strong>Daily 30-min sessions:</strong> Consistent daily practice with timed tests builds muscle memory faster than weekend marathons</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>English Typing (SI Confidential / Computer Operator)</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>30–35 WPM English required:</strong> Practice at 38+ WPM in English for a comfortable buffer above the minimum</li>
              <li><span className="tip-num">2</span><strong>Touch typing:</strong> Learn home row — do not look at keyboard for both Hindi and English</li>
              <li><span className="tip-num">3</span><strong>O Level requirement:</strong> Computer Operator post requires O Level certificate along with typing — plan your preparation accordingly</li>
              <li><span className="tip-num">4</span><strong>Accuracy first:</strong> Since the test is qualifying, focus on staying error-free rather than hitting high WPM</li>
              <li><span className="tip-num">5</span><strong>Simulate exam conditions:</strong> Practice with timed 10–15 minute sessions to build endurance</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 7. Test Day Instructions */}
      <div className="info-section">
        <h2>📅 Test Day Instructions</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>Before the Test</h3>
            <ul className="checklist">
              <li><span className="check ok">✓</span>Arrive at least <strong>30 minutes early</strong> — late entry typically not permitted</li>
              <li><span className="check ok">✓</span>Carry Admit Card, original photo ID (Aadhaar / PAN / Voter ID), and passport-size photo</li>
              <li><span className="check ok">✓</span>Carry educational certificates, caste certificate (if applicable)</li>
              <li><span className="check ok">✓</span>Do light finger warm-up before entering the hall</li>
              <li><span className="check warn">✗</span>Do not carry mobile phone, smart watch, or any electronic device</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>During the Test</h3>
            <ul className="checklist">
              <li><span className="check ok">✓</span>Verify personal details carefully before clicking <strong>CONFIRM</strong></li>
              <li><span className="check ok">✓</span>Maintain good posture — back straight, wrists relaxed</li>
              <li><span className="check ok">✓</span>Type at a steady pace — Hindi passages require rhythm more than speed</li>
              <li><span className="check ok">✓</span>Use remaining time to correct errors after completing the passage</li>
              <li><span className="check warn">✗</span>Do not panic after a wrong character — continue typing forward</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 8. PWD / Special Accommodations */}
      <div className="info-section">
        <h2>♿ PWD & Special Accommodations</h2>
        <div className="three-col">
          <div className="inner-card">
            <h3>🦴 Orthopedically Handicapped</h3>
            <p>May be exempted from typing test with a valid certificate from a competent medical authority. Must be claimed at application stage — not on exam day.</p>
          </div>
          <div className="inner-card">
            <h3>📝 PwBD — Extra Time</h3>
            <p>Candidates eligible for scribe may receive <strong>additional time</strong> in the typing test as per UPPBPB rules. Pre-approval is mandatory during registration.</p>
          </div>
          <div className="inner-card">
            <h3>👁️ Visually Handicapped</h3>
            <p>Passage reader and extended time provided where applicable. All accommodations must be pre-approved — not claimable on the day of the test.</p>
          </div>
        </div>
      </div>

      {/* 9. Common Mistakes */}
      <div className="info-section">
        <h2>⚠️ Common Mistakes to Avoid</h2>
        <div className="three-col">
          <div className="inner-card">
            <h3>During Practice</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Practicing on Mangal/Unicode instead of Krutidev for UP Police Hindi</li>
              <li><span className="check warn">✗</span>Not doing timed full-length practice sessions</li>
              <li><span className="check warn">✗</span>Focusing only on English when post requires Hindi typing</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>During Test</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Typing too fast and making errors on complex Hindi matras</li>
              <li><span className="check warn">✗</span>Not using remaining time to fix errors after completing passage</li>
              <li><span className="check warn">✗</span>Panicking after early mistakes and losing rhythm</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Application Stage</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Not reading post-specific speed requirements — ASI Accounts (15 WPM) is different from ASI Clerk (25 WPM)</li>
              <li><span className="check warn">✗</span>Missing O Level certificate requirement for Computer Operator post</li>
              <li><span className="check warn">✗</span>Not verifying whether typing test is scheduled before or after PET/PST</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 10. Pro Tips */}
      <div className="info-section">
        <h2>💡 Pro Tips for Success</h2>
        <ul className="tips-list">
          <li><span className="tip-num">1</span><strong>Krutidev is non-negotiable:</strong> UP Police uses Krutidev/Remington layout for Hindi — practicing on Mangal will not help and may confuse muscle memory on exam day</li>
          <li><span className="tip-num">2</span><strong>Post-specific preparation:</strong> ASI Accounts needs only 15 WPM Hindi — don't over-prepare. SI Confidential needs both Hindi (25) + English (30–35) — plan accordingly</li>
          <li><span className="tip-num">3</span><strong>Written exam is the merit gate:</strong> Typing is qualifying — your written exam score determines your rank. Don't sacrifice written prep time for excessive typing practice</li>
          <li><span className="tip-num">4</span><strong>Hindi police vocabulary:</strong> Practice typing words like थाना, एफआईआर, दरोगा, प्रभारी, मुकदमा, गिरफ्तारी — these appear in police passages</li>
          <li><span className="tip-num">5</span><strong>UPPBPB notifications change:</strong> Speed requirements have varied between cycles. Always download and read the official notification PDF before starting preparation</li>
          <li><span className="tip-num">6</span><strong>Multiple stage selection:</strong> Typing test comes after PET/PST — arrive at exam center rested, not fatigued from physical exertion</li>
        </ul>
      </div>

      {/* 11. Disclaimer */}
      <div className="info-section">
        <h2>📢 Disclaimer & Latest Notification</h2>
        <div className="disclaimer-box">
          ⚠️ <strong>Always verify with the latest official UPPBPB notification before your exam.</strong> Typing
          speed requirements, post eligibility, and selection process stages vary between recruitment cycles and
          posts (ASI Clerk, ASI Accounts, SI Confidential, Computer Operator). This page reflects general
          guidelines based on recent UPPBPB recruitments (2024–2026). For accurate and current information,
          refer to the official UP Police Board website at{' '}
          <a href="https://uppbpb.gov.in" target="_blank" rel="noopener noreferrer">uppbpb.gov.in</a>.
        </div>
      </div>

    </div>
  </div>
);

export default UPPoliceTest;
