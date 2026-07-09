import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import './SSCCGLTest.css'; // reuse same gov-style CSS

const config = {
  testName: 'Junior Assistant',
  timeLimit: 600,
  passageCategory: 'Junior Assistant',
  qualificationCriteria: {
    minWpm: 25,
    minAccuracy: 85
  }
};

const JuniorAssistantTest = () => (
  <div>
    <Helmet>
      <title>Junior Assistant Typing Test — Free CBSE Skill Test Practice | TypingHub</title>
      <meta name="description" content="Practice Junior Assistant typing test online for free. CBSE, UPSSSC and state govt typing skill test. 35 WPM English and 30 WPM Hindi. Real exam pattern with speed and accuracy tracking." />
      <meta name="keywords" content="Junior Assistant typing test, CBSE Junior Assistant typing, junior assistant skill test, CBSE typing test, UPSSSC typing test, junior assistant exam preparation" />
      <link rel="canonical" href="https://typinghub.in/junior-assistant-test" />
      <meta property="og:title" content="Junior Assistant Typing Test — Free CBSE Skill Test Practice | TypingHub" />
      <meta property="og:description" content="Free Junior Assistant typing test practice for CBSE and state govt posts. 35 WPM English and 30 WPM Hindi." />
      <meta property="og:url" content="https://typinghub.in/junior-assistant-test" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "Junior Assistant Typing Test",
        "description": "Free Junior Assistant typing skill test practice for CBSE and government posts",
        "url": "https://typinghub.in/junior-assistant-test",
        "isPartOf": { "@type": "WebSite", "url": "https://typinghub.in" }
      })}</script>
    </Helmet>
    <TypingEngine config={config} />

    <div className="ssc-cgl-info">

      {/* 1. Exam Overview */}
      <div className="info-section">
        <h2>📌 Junior Assistant Typing Test — Exam Overview</h2>
        <p className="intro-text">
          The <strong>Junior Assistant Typing Skill Test</strong> is a mandatory qualifying stage conducted by
          organisations such as <strong>CBSE (Central Board of Secondary Education)</strong> and various state
          government departments. It is held after the Tier-1 written (MCQ) examination. Candidates must clear
          both the written stage and the skill test to be considered for final selection.
        </p>
        <p className="intro-text">
          The post involves routine clerical duties — data entry, file handling, record maintenance, and
          assisting senior officials. As per CBSE 2025 notification, candidates must have a typing speed of
          <strong> 35 WPM in English</strong> or <strong>30 WPM in Hindi</strong> on computer. The skill test
          is qualifying — it does not add to the merit score.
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
            <div className="detail-card-sub">Standard for all general candidates</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">⌨️</div>
            <div className="detail-card-label">Key Depressions</div>
            <div className="detail-card-value">~1750 Keys</div>
            <div className="detail-card-sub">~10,500 KDPH English / ~9,000 KDPH Hindi</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🌐</div>
            <div className="detail-card-label">Language</div>
            <div className="detail-card-value">English or Hindi</div>
            <div className="detail-card-sub">Chosen at time of application — cannot be changed</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🏆</div>
            <div className="detail-card-label">Nature</div>
            <div className="detail-card-value">Qualifying Only</div>
            <div className="detail-card-sub">No marks — must pass to proceed to DV</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">💻</div>
            <div className="detail-card-label">Mode</div>
            <div className="detail-card-value">Computer-Based</div>
            <div className="detail-card-sub">Organisation-provided computer and software</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">📄</div>
            <div className="detail-card-label">Passage Type</div>
            <div className="detail-card-value">On-Screen Text</div>
            <div className="detail-card-sub">Official / clerical content — moderate difficulty</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🖊️</div>
            <div className="detail-card-label">Hindi Font</div>
            <div className="detail-card-value">Krutidev / Mangal</div>
            <div className="detail-card-sub">Hindi candidates must be familiar with either</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">📋</div>
            <div className="detail-card-label">Tier</div>
            <div className="detail-card-value">After Tier-1 CBT</div>
            <div className="detail-card-sub">Candidates must score min. 30% in Tier-1 to qualify</div>
          </div>
        </div>
      </div>

      {/* 3. Recruiting Organisations */}
      <div className="info-section">
        <h2>🏛️ Organisations That Recruit Junior Assistants</h2>
        <p>The Junior Assistant post is filled by several central and state government organisations:</p>
        <div className="two-col" style={{ marginTop: '10px' }}>
          <div className="inner-card">
            <h3>Central Government Bodies</h3>
            <div className="posts-list" style={{ marginTop: '8px' }}>
              {[
                'CBSE — Central Board of Secondary Education',
                'UPSSSC — Uttar Pradesh Subordinate Services',
                'DSSSB — Delhi Subordinate Services Board',
                'SSC CHSL — LDC / JSA equivalent posts',
                'Various PSUs and Central Ministries',
              ].map(org => (
                <span key={org} className="post-pill">{org}</span>
              ))}
            </div>
          </div>
          <div className="inner-card">
            <h3>State Government Bodies</h3>
            <div className="posts-list" style={{ marginTop: '8px' }}>
              {[
                'State Secretariat / Mantralaya',
                'State PSC / RPSC / MPPSC affiliated depts',
                'Revenue & Treasury Departments',
                'Education & Health Departments',
                'District level offices (Collectorate, etc.)',
              ].map(org => (
                <span key={org} className="post-pill">{org}</span>
              ))}
            </div>
            <p style={{ fontSize: '12px', color: 'var(--gov-subtext)', marginTop: '8px' }}>
              ℹ️ Speed requirements may slightly vary by organisation. Always check the specific notification.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Qualifying Standards */}
      <div className="info-section">
        <h2>🎯 Speed Requirements & Qualifying Standards</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>Minimum Speed Requirements (CBSE / Standard)</h3>
            <table className="standards-table">
              <thead>
                <tr>
                  <th>Language</th>
                  <th>Min Speed</th>
                  <th>Approx KDPH</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>English</strong></td>
                  <td><span className="badge badge-green">35 WPM</span></td>
                  <td>~10,500 KDPH</td>
                </tr>
                <tr>
                  <td><strong>Hindi</strong></td>
                  <td><span className="badge badge-yellow">30 WPM</span></td>
                  <td>~9,000 KDPH</td>
                </tr>
              </tbody>
            </table>
            <p style={{ marginTop: '8px', fontSize: '12px', color: 'var(--gov-subtext)' }}>
              KDPH = Key Depressions Per Hour. Some organisations may specify slightly different speeds —
              always verify with the official notification.
            </p>
          </div>
          <div className="inner-card">
            <h3>Selection Process (CBSE Junior Assistant)</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Tier-1 CBT:</strong> MCQ-based written exam — must score minimum 30% to proceed</li>
              <li><span className="tip-num">2</span><strong>Skill Test:</strong> Typing test in chosen language — qualifying in nature</li>
              <li><span className="tip-num">3</span><strong>Document Verification:</strong> Original certificates verified after clearing skill test</li>
              <li><span className="tip-num">4</span><strong>Final Merit:</strong> Based on Tier-1 score only — skill test is qualifying, not scored</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 5. Test Pattern */}
      <div className="info-section">
        <h2>🖥️ Test Pattern — How the Skill Test is Conducted</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>Step-by-Step Process</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span>Candidate seated at organisation-provided computer terminal</li>
              <li><span className="tip-num">2</span>Login credentials given by invigilator</li>
              <li><span className="tip-num">3</span>Personal details shown on screen — verify and click <strong>CONFIRM</strong></li>
              <li><span className="tip-num">4</span>Passage displayed on screen in selected language</li>
              <li><span className="tip-num">5</span>Timer starts — candidate types the passage within 10 minutes</li>
              <li><span className="tip-num">6</span>Software locks after 10 minutes — no further input accepted</li>
              <li><span className="tip-num">7</span>Net words typed and error percentage calculated automatically</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Passage & Content Details</h3>
            <ul className="checklist">
              <li><span className="check info">i</span>Passages are typically <strong>official / administrative</strong> in nature — government letters, circulars, notices</li>
              <li><span className="check info">i</span>Moderate difficulty level — no highly technical vocabulary</li>
              <li><span className="check ok">✓</span>Backspace is generally <strong>allowed</strong> — candidates can correct errors during the test</li>
              <li><span className="check ok">✓</span>Remaining time after completing passage can be used for corrections</li>
              <li><span className="check info">i</span>Software calculates net words / keystrokes and error percentage automatically</li>
              <li><span className="check warn">✗</span>Personal keyboards and external devices are not permitted</li>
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
              <li><span className="check ok">✓</span>Using Backspace / Delete to correct errors during the test</li>
              <li><span className="check ok">✓</span>Using remaining time after passage completion for corrections</li>
              <li><span className="check ok">✓</span>Choosing Hindi font (Krutidev or Mangal) as per preference</li>
              <li><span className="check ok">✓</span>Requesting invigilator for technical or login assistance</li>
              <li><span className="check ok">✓</span>PwBD accommodations (extra time / scribe) if pre-approved</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>❌ What is NOT Allowed</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Changing language medium on the day of the test</li>
              <li><span className="check warn">✗</span>Using personal laptops, keyboards, or external devices</li>
              <li><span className="check warn">✗</span>Using mobile phones or electronic gadgets inside the hall</li>
              <li><span className="check warn">✗</span>Talking or communicating with other candidates</li>
              <li><span className="check warn">✗</span>Leaving the seat without invigilator's permission</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 7. Preparation Tips */}
      <div className="info-section">
        <h2>📚 Preparation Tips</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>Speed & Accuracy Strategy</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Accuracy first:</strong> Aim for less than 5% errors before trying to push speed above 35 WPM</li>
              <li><span className="tip-num">2</span><strong>Target buffer:</strong> Practice at 40+ WPM (English) / 35+ WPM (Hindi) for comfortable qualification</li>
              <li><span className="tip-num">3</span><strong>Touch typing:</strong> Learn home row position — avoid looking at keyboard</li>
              <li><span className="tip-num">4</span><strong>Daily sessions:</strong> 30–45 min daily timed practice is more effective than occasional long sessions</li>
              <li><span className="tip-num">5</span><strong>Govt content:</strong> Practice with official letters, circulars, and administrative text — CBSE passages are clerical in nature</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Hindi Medium Preparation</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Choose font early:</strong> Pick Krutidev or Mangal and practice only on that layout — don't switch mid-preparation</li>
              <li><span className="tip-num">2</span><strong>Krutidev:</strong> Phonetic/Remington-style — commonly used in state govt offices, widely familiar</li>
              <li><span className="tip-num">3</span><strong>Mangal:</strong> Unicode-based — used in modern central govt software; check which your exam center uses</li>
              <li><span className="tip-num">4</span><strong>Matras and half-chars:</strong> Practice aa (आ), ee (ई), oo (ऊ) matras and half-letters — these cause the most errors</li>
              <li><span className="tip-num">5</span><strong>Mock tests:</strong> Use Hindi typing simulators that match the actual exam interface</li>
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
              <li><span className="check ok">✓</span>Arrive at least <strong>30 minutes early</strong> — late entry is typically not permitted</li>
              <li><span className="check ok">✓</span>Carry Admit Card, original photo ID (Aadhaar / PAN / Passport), and a recent passport-size photo</li>
              <li><span className="check ok">✓</span>Carry educational certificates, caste certificate (if applicable), and PwBD certificate if relevant</li>
              <li><span className="check ok">✓</span>Do light finger warm-up exercises before the session</li>
              <li><span className="check warn">✗</span>Do not carry mobile phones, smart watches, or electronic gadgets</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>During the Test</h3>
            <ul className="checklist">
              <li><span className="check ok">✓</span>Verify your personal details carefully before clicking <strong>CONFIRM</strong></li>
              <li><span className="check ok">✓</span>Maintain proper posture — back straight, wrists relaxed, feet flat on floor</li>
              <li><span className="check ok">✓</span>Type continuously — use remaining time to fix errors after completing the passage</li>
              <li><span className="check ok">✓</span>Stay calm after errors — a few mistakes will not disqualify you</li>
              <li><span className="check warn">✗</span>Do not retype the entire passage — only correct specific errors</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 9. PWD / Special Accommodations */}
      <div className="info-section">
        <h2>♿ PWD & Special Accommodations</h2>
        <div className="three-col">
          <div className="inner-card">
            <h3>🦴 Orthopedically Handicapped (OH)</h3>
            <p>May be <strong>exempted from the typing test</strong> if a certificate from a competent medical authority confirms physical incapacity to type. Must be claimed at application stage.</p>
          </div>
          <div className="inner-card">
            <h3>📝 PwBD — Scribe Eligible</h3>
            <p>Candidates eligible for scribe during written exam may receive <strong>5 additional minutes</strong> in the skill test. Passage reader provided to VH candidates on similar terms.</p>
          </div>
          <div className="inner-card">
            <h3>👁️ Visually Handicapped (VH)</h3>
            <p>Extended time may be granted. Passage readers provided. Accommodations must be <strong>pre-approved</strong> during the application process — not claimable on exam day.</p>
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
              <li><span className="check warn">✗</span>Practicing only for speed and ignoring accuracy — errors reduce effective WPM</li>
              <li><span className="check warn">✗</span>Practicing in wrong language — must match application choice</li>
              <li><span className="check warn">✗</span>Not practicing on full 10-minute timed sessions</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>During Test</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Panicking after early errors and losing typing rhythm</li>
              <li><span className="check warn">✗</span>Spending too long correcting minor errors mid-passage</li>
              <li><span className="check warn">✗</span>Not using remaining time for corrections after completing passage</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Application Stage</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Selecting wrong language medium — cannot be changed after submission</li>
              <li><span className="check warn">✗</span>Not claiming PwBD accommodations at registration time</li>
              <li><span className="check warn">✗</span>Missing Tier-1 minimum cutoff (30%) — skill test will not be applicable</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 11. Pro Tips */}
      <div className="info-section">
        <h2>💡 Pro Tips for Success</h2>
        <ul className="tips-list">
          <li><span className="tip-num">1</span><strong>Tier-1 is merit-based:</strong> The skill test only qualifies you — your Tier-1 CBT score decides the final rank. Don't neglect written exam preparation in favour of only typing practice</li>
          <li><span className="tip-num">2</span><strong>Practice at exam speed:</strong> Simulate 10-minute timed sessions on a desktop/laptop keyboard — not on phone or tablet</li>
          <li><span className="tip-num">3</span><strong>Clerical content focus:</strong> CBSE / govt junior assistant passages are administrative — practice typing official letters, government notices, and formal correspondence</li>
          <li><span className="tip-num">4</span><strong>35 WPM = ~58 keys per minute:</strong> That's roughly one word per 1.7 seconds. Track your per-minute word count in practice to gauge readiness</li>
          <li><span className="tip-num">5</span><strong>Hindi font confirmation:</strong> Check the exam admit card or official notice for which Hindi font (Krutidev / Mangal) is supported at your exam center before the test</li>
          <li><span className="tip-num">6</span><strong>Documents checklist:</strong> CBSE and similar organisations require original certificates at DV stage — keep educational, caste, and identity documents ready in advance</li>
        </ul>
      </div>

      {/* 12. Disclaimer */}
      <div className="info-section">
        <h2>📢 Disclaimer & Latest Notification</h2>
        <div className="disclaimer-box">
          ⚠️ <strong>Always verify with the latest official notification before your exam.</strong> The Junior
          Assistant post is recruited by multiple organisations (CBSE, UPSSSC, DSSSB, state departments, etc.)
          and each may have slightly different speed requirements, error tolerances, and selection processes.
          This page reflects general guidelines based on CBSE Junior Assistant recruitment (2024–2025). For
          accurate and updated information, refer to the official CBSE website at{' '}
          <a href="https://cbse.gov.in" target="_blank" rel="noopener noreferrer">cbse.gov.in</a>{' '}
          or your specific recruiting organisation's official portal.
        </div>
      </div>

    </div>
  </div>
);

export default JuniorAssistantTest;
