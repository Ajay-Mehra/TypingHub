import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import './SSCCGLTest.css'; // reuse same gov-style CSS

const config = {
  testName: 'Superintendent',
  timeLimit: 900,
  passageCategory: 'Superintendent',
  qualificationCriteria: {
    minWpm: 27,
    minAccuracy: 80
  }
};

const SuperintendentTest = () => (
  <div>
    <Helmet>
      <title>Superintendent Typing Test — Free CBSE Group B Skill Test Practice | TypingHub</title>
      <meta name="description" content="Practice Superintendent typing test online for free. CBSE Group B 15-minute typing skill test. 35 WPM English and 30 WPM Hindi with formal administrative passage content." />
      <meta name="keywords" content="Superintendent typing test, CBSE Superintendent typing, Group B typing test, Superintendent skill test, CBSE typing test Group B, NVS KVS Superintendent typing" />
      <link rel="canonical" href="https://typinghub.in/superintendent-test" />
      <meta property="og:title" content="Superintendent Typing Test — Free CBSE Group B Skill Test Practice | TypingHub" />
      <meta property="og:description" content="Free Superintendent typing test practice for CBSE Group B posts. 15-minute test with 35 WPM English target." />
      <meta property="og:url" content="https://typinghub.in/superintendent-test" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "Superintendent Typing Test",
        "description": "Free Superintendent typing skill test practice for CBSE and other Group B government posts",
        "url": "https://typinghub.in/superintendent-test",
        "isPartOf": { "@type": "WebSite", "url": "https://typinghub.in" }
      })}</script>
    </Helmet>
    <TypingEngine config={config} />

    <div className="ssc-cgl-info">

      {/* 1. Exam Overview */}
      <div className="info-section">
        <h2>📌 Superintendent Typing Test — Exam Overview</h2>
        <p className="intro-text">
          The <strong>Superintendent Typing Skill Test</strong> is a qualifying stage conducted by organisations
          such as <strong>CBSE (Central Board of Secondary Education)</strong> and other central/state government
          bodies for supervisory and senior clerical-level posts. The Superintendent post is a Group-B level
          position, higher in hierarchy than Junior Assistant, and typically requires a graduate-level qualification.
        </p>
        <p className="intro-text">
          The typing test is qualifying in nature — it does not add to the merit score. Candidates must clear
          the written examination (Tier-1 and/or Tier-2) before appearing for the skill test.
          The post involves supervisory duties, correspondence drafting, file management, and coordination
          with higher officials, making both speed and accuracy in typing essential job requirements.
        </p>
      </div>

      {/* 2. Basic Details */}
      <div className="info-section">
        <h2>📋 Basic Details</h2>
        <div className="details-grid">
          <div className="detail-card">
            <div className="detail-card-icon">⏱️</div>
            <div className="detail-card-label">Time Duration</div>
            <div className="detail-card-value">15 Minutes</div>
            <div className="detail-card-sub">Longer than Junior Assistant — tests endurance</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">⌨️</div>
            <div className="detail-card-label">Key Depressions</div>
            <div className="detail-card-value">~2000 Keys</div>
            <div className="detail-card-sub">Similar to SSC CGL DEST standard</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🌐</div>
            <div className="detail-card-label">Language</div>
            <div className="detail-card-value">English or Hindi</div>
            <div className="detail-card-sub">Chosen at application — cannot be changed later</div>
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
            <div className="detail-card-sub">Organisation-provided system and software</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">📄</div>
            <div className="detail-card-label">Passage Type</div>
            <div className="detail-card-value">Administrative Text</div>
            <div className="detail-card-sub">Official correspondence, circulars, formal letters</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🖊️</div>
            <div className="detail-card-label">Hindi Font</div>
            <div className="detail-card-value">Krutidev / Mangal</div>
            <div className="detail-card-sub">Depends on software used at exam center</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">📋</div>
            <div className="detail-card-label">Post Level</div>
            <div className="detail-card-value">Group B / Pay Level 6–7</div>
            <div className="detail-card-sub">Higher than Junior Assistant (Group C)</div>
          </div>
        </div>
      </div>

      {/* 3. Recruiting Organisations */}
      <div className="info-section">
        <h2>🏛️ Organisations That Recruit Superintendents</h2>
        <p>The Superintendent post is filled by various central and state government organisations:</p>
        <div className="two-col" style={{ marginTop: '10px' }}>
          <div className="inner-card">
            <h3>Central Government Bodies</h3>
            <div className="posts-list" style={{ marginTop: '8px' }}>
              {[
                'CBSE — Central Board of Secondary Education',
                'SSC CGL — equivalent Group B posts',
                'NVS — Navodaya Vidyalaya Samiti',
                'KVS — Kendriya Vidyalaya Sangathan',
                'Various Central Ministries & PSUs',
              ].map(org => (
                <span key={org} className="post-pill">{org}</span>
              ))}
            </div>
          </div>
          <div className="inner-card">
            <h3>CBSE Superintendent — Post Details</h3>
            <ul className="checklist">
              <li><span className="check info">i</span>Graduate degree from a recognised university is required</li>
              <li><span className="check info">i</span>Selection via Tier-1 CBT + Tier-2 CBT + Skill Test</li>
              <li><span className="check info">i</span>Pay Level 6 (₹35,400–₹1,12,400) as per 7th CPC</li>
              <li><span className="check info">i</span>Age limit: typically 18–27 years (relaxation for reserved categories)</li>
              <li><span className="check ok">✓</span>Merit based on Tier-1 + Tier-2 combined score — skill test is qualifying only</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 4. Qualifying Standards */}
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
                  <th>Recommended Target</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>English</strong></td>
                  <td><span className="badge badge-green">35 WPM</span></td>
                  <td>40+ WPM for comfort</td>
                </tr>
                <tr>
                  <td><strong>Hindi</strong></td>
                  <td><span className="badge badge-yellow">30 WPM</span></td>
                  <td>35+ WPM for comfort</td>
                </tr>
              </tbody>
            </table>
            <p style={{ marginTop: '8px', fontSize: '12px', color: 'var(--gov-subtext)' }}>
              ⚠️ Speed requirements vary by organisation. CBSE follows SSC CHSL-equivalent standards (35/30 WPM).
              Always verify with the specific notification for your exam.
            </p>
          </div>
          <div className="inner-card">
            <h3>Selection Process (CBSE Superintendent)</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Tier-1 CBT:</strong> MCQ-based written exam — general intelligence, English, GK, quantitative aptitude</li>
              <li><span className="tip-num">2</span><strong>Tier-2 CBT:</strong> Higher-level written exam — more detailed and advanced questions</li>
              <li><span className="tip-num">3</span><strong>Skill Test:</strong> Typing test in selected language — qualifying in nature only</li>
              <li><span className="tip-num">4</span><strong>Document Verification:</strong> Original certificates verified post skill test</li>
              <li><span className="tip-num">5</span><strong>Final Merit:</strong> Based on Tier-1 + Tier-2 combined score — skill test is not scored</li>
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
              <li><span className="tip-num">2</span>Login credentials provided by the invigilator</li>
              <li><span className="tip-num">3</span>Personal details shown on screen — verify and click <strong>CONFIRM</strong></li>
              <li><span className="tip-num">4</span>Passage displayed — administrative/official content in selected language</li>
              <li><span className="tip-num">5</span>Timer starts — candidate types the passage within 15 minutes</li>
              <li><span className="tip-num">6</span>Software locks after 15 minutes — no further input</li>
              <li><span className="tip-num">7</span>Net key depressions and error percentage calculated automatically</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Passage Content & Key Notes</h3>
            <ul className="checklist">
              <li><span className="check info">i</span>Passages are <strong>formal and administrative</strong> — official letters, office orders, government circulars</li>
              <li><span className="check info">i</span>Higher difficulty than Junior Assistant passages — longer sentences, formal vocabulary</li>
              <li><span className="check ok">✓</span>Backspace is generally <strong>allowed</strong> — errors can be corrected during the test</li>
              <li><span className="check ok">✓</span>Remaining time after completing the passage can be used for corrections</li>
              <li><span className="check info">i</span>Accuracy in punctuation and capitalisation is important — formal documents require precision</li>
              <li><span className="check warn">✗</span>Personal keyboards, external devices, and mobile phones are not permitted</li>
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
              <li><span className="check ok">✓</span>Requesting invigilator help for technical or login issues</li>
              <li><span className="check ok">✓</span>PwBD accommodations (extra time / scribe) if pre-approved</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>❌ What is NOT Allowed</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Changing language medium on the day of the test</li>
              <li><span className="check warn">✗</span>Using personal laptops, keyboards, or external devices</li>
              <li><span className="check warn">✗</span>Using mobile phones or electronic gadgets inside the hall</li>
              <li><span className="check warn">✗</span>Talking or communicating with other candidates during test</li>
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
            <h3>15-Minute Endurance Strategy</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Build endurance:</strong> Superintendent test is 15 min vs 10 min for Junior Assistant — practice full 15-min timed sessions regularly</li>
              <li><span className="tip-num">2</span><strong>Accuracy in formal text:</strong> Administrative passages have complex sentence structure — practice typing formal letters and circulars</li>
              <li><span className="tip-num">3</span><strong>Punctuation focus:</strong> Commas, semi-colons, colons, and full stops in formal text — these are common error points</li>
              <li><span className="tip-num">4</span><strong>Capitalisation awareness:</strong> Proper nouns, official titles, and acronyms must be capitalised correctly</li>
              <li><span className="tip-num">5</span><strong>Target buffer speed:</strong> Practice at 40+ WPM (English) to have a comfortable margin over the 35 WPM requirement</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Hindi Medium Preparation</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Font choice:</strong> Confirm Krutidev or Mangal for your exam center — both are available but different keyboard layouts</li>
              <li><span className="tip-num">2</span><strong>Formal Hindi:</strong> Administrative passages use formal Shuddh Hindi — practice government circulars and official correspondence</li>
              <li><span className="tip-num">3</span><strong>Matras and half-characters:</strong> These are frequent error points in Hindi administrative text — practice systematically</li>
              <li><span className="tip-num">4</span><strong>Numbers and dates:</strong> Official documents contain numbers in Hindi numerals or Devanagari format — practice these</li>
              <li><span className="tip-num">5</span><strong>30 WPM in 15 min:</strong> That's 450 words minimum — practice full sessions to build endurance for this target</li>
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
              <li><span className="check ok">✓</span>Carry Admit Card, original photo ID (Aadhaar / PAN / Passport), and recent passport-size photo</li>
              <li><span className="check ok">✓</span>Carry educational certificates, caste certificate (if applicable), and PwBD certificate if relevant</li>
              <li><span className="check ok">✓</span>Do light finger stretches before entering the exam hall</li>
              <li><span className="check warn">✗</span>Do not carry mobile phones, smart watches, or any electronic devices</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>During the Test</h3>
            <ul className="checklist">
              <li><span className="check ok">✓</span>Verify personal details carefully before clicking <strong>CONFIRM</strong></li>
              <li><span className="check ok">✓</span>Maintain good posture throughout the 15 minutes — back straight, wrists relaxed</li>
              <li><span className="check ok">✓</span>Type at a consistent pace — avoid rushing in first few minutes</li>
              <li><span className="check ok">✓</span>Use remaining time to correct errors after completing the passage</li>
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
            <p>May be <strong>exempted</strong> from the typing test with a certificate from a competent medical authority confirming physical incapacity. Must be claimed during the application process.</p>
          </div>
          <div className="inner-card">
            <h3>📝 PwBD — Scribe Eligible</h3>
            <p>Candidates who used a scribe in the written exam may receive <strong>extra time</strong> in the skill test (typically 5 additional minutes). Pre-approval required during registration.</p>
          </div>
          <div className="inner-card">
            <h3>👁️ Visually Handicapped (VH)</h3>
            <p>Extended time may be granted. Passage readers may be provided on similar terms as the written examination. All accommodations must be <strong>pre-approved</strong>.</p>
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
              <li><span className="check warn">✗</span>Practicing only 10-minute sessions — Superintendent test is 15 minutes</li>
              <li><span className="check warn">✗</span>Ignoring formal language content — passages are harder than news-style text</li>
              <li><span className="check warn">✗</span>Not practicing punctuation and capitalisation accuracy</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>During Test</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Typing too fast early on — losing accuracy on complex sentences</li>
              <li><span className="check warn">✗</span>Losing rhythm after a difficult word or sentence</li>
              <li><span className="check warn">✗</span>Not using the full 15 minutes — stopping early without checking errors</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Application Stage</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Selecting wrong language medium — cannot be changed after submission</li>
              <li><span className="check warn">✗</span>Not securing minimum Tier-1 score required to sit for Tier-2</li>
              <li><span className="check warn">✗</span>Not carrying all required original documents to Document Verification</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 11. Pro Tips */}
      <div className="info-section">
        <h2>💡 Pro Tips for Success</h2>
        <ul className="tips-list">
          <li><span className="tip-num">1</span><strong>Written exam is merit-based:</strong> Tier-1 + Tier-2 combined score determines final rank — typing is only qualifying. Prioritise written exam preparation alongside typing practice</li>
          <li><span className="tip-num">2</span><strong>15 minutes = endurance test:</strong> Most candidates struggle in minutes 12–15. Build stamina by always completing full 15-minute timed sessions in practice</li>
          <li><span className="tip-num">3</span><strong>Administrative passage simulation:</strong> Type official letters, government orders, and departmental circulars in practice — not just general English articles</li>
          <li><span className="tip-num">4</span><strong>35 WPM in 15 min = 525 words minimum:</strong> Track your word count at the 7-minute mark in practice — you should have ~262 words by then to stay on pace</li>
          <li><span className="tip-num">5</span><strong>Punctuation drills:</strong> Practice sentences with colons, semi-colons, parentheses, and formal salutations — these appear frequently in official correspondence</li>
          <li><span className="tip-num">6</span><strong>Hindi font confirmation:</strong> Check admit card or official notice for which Hindi font is supported at your specific exam center before arriving</li>
        </ul>
      </div>

      {/* 12. Disclaimer */}
      <div className="info-section">
        <h2>📢 Disclaimer & Latest Notification</h2>
        <div className="disclaimer-box">
          ⚠️ <strong>Always verify with the latest official notification before your exam.</strong> The Superintendent
          post is recruited by multiple organisations (CBSE, NVS, KVS, state departments, etc.) and each may
          have different speed requirements, selection process stages, and qualification criteria. This page
          reflects general guidelines based on CBSE Superintendent recruitment patterns (2024–2025). For accurate
          and updated information, refer to the official CBSE website at{' '}
          <a href="https://cbse.gov.in" target="_blank" rel="noopener noreferrer">cbse.gov.in</a>{' '}
          or your specific recruiting organisation's official portal.
        </div>
      </div>

    </div>
  </div>
);

export default SuperintendentTest;
