import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import './SSCCGLTest.css'; // reuse same gov-style CSS

const config = {
  testName: 'SSC CHSL',
  timeLimit: 600,
  passageCategory: 'SSC CHSL',
  qualificationCriteria: {
    minWpm: 25,
    minAccuracy: 85
  }
};

const SSCCHSLTest = () => (
  <div>
    <Helmet>
      <title>SSC CHSL Typing Test — Free Skill Test Practice | TypingHub</title>
      <meta name="description" content="Practice SSC CHSL typing test online for free. Computer-based test with real exam pattern for LDC, JSA, DEO and Postal Assistant posts. Hindi and English typing with speed and accuracy tracking." />
      <meta name="keywords" content="SSC CHSL typing test, SSC CHSL skill test, LDC typing practice, JSA typing test, DEO typing test, SSC CHSL Hindi typing, free typing test" />
      <link rel="canonical" href="https://typinghub.in/ssc-chsl-test" />
      <meta property="og:title" content="SSC CHSL Typing Test — Free Skill Test Practice | TypingHub" />
      <meta property="og:description" content="Free SSC CHSL typing test practice for LDC, JSA, DEO posts. Real exam pattern in Hindi and English." />
      <meta property="og:url" content="https://typinghub.in/ssc-chsl-test" />
      <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="TypingHub" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content="SSC CHSL Typing Test — Free Skill Test Practice | TypingHub" />
      <meta name="twitter:description" content="Practice SSC CHSL typing test online for free. Computer-based test with real exam pattern for LDC, JSA, DEO and Postal Assistant posts." />
      <meta name="twitter:image" content="https://typinghub.in/images/Main_LOGO.webp" />
      <meta name="twitter:site" content="@typinghub" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "SSC CHSL Typing Test",
        "description": "Free SSC CHSL typing skill test practice with real exam pattern for LDC, JSA and DEO posts",
        "url": "https://typinghub.in/ssc-chsl-test",
        "isPartOf": { "@type": "WebSite", "url": "https://typinghub.in" }
      })}</script>
    </Helmet>
    <TypingEngine config={config} />

    <div className="ssc-cgl-info">

      {/* 1. Exam Overview */}
      <div className="info-section">
        <h2>📌 SSC CHSL Typing Test — Exam Overview</h2>
        <p className="intro-text">
          The <strong>SSC CHSL Typing Skill Test</strong> is a qualifying stage conducted after Tier-1 and Tier-2
          written examinations. It is mandatory for posts that involve clerical and data entry duties. The test
          does not carry any marks — candidates simply need to qualify it at the prescribed speed and accuracy level.
        </p>
        <p className="intro-text">
          Unlike SSC CGL's DEST (which uses a printed passage), the CHSL typing test is fully <strong>computer-based</strong>.
          Candidates must choose their language medium (English or Hindi) at the time of application — this choice
          cannot be changed later.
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
            <div className="detail-card-sub">15 min for scribe-eligible; 20 min for VH candidates</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">⌨️</div>
            <div className="detail-card-label">Key Depressions</div>
            <div className="detail-card-value">1750 Keys (LDC/JSA)</div>
            <div className="detail-card-sub">2625 keys for DEO / DEO Grade-A posts</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🌐</div>
            <div className="detail-card-label">Language</div>
            <div className="detail-card-value">English or Hindi</div>
            <div className="detail-card-sub">Chosen during application — cannot be changed later</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🏆</div>
            <div className="detail-card-label">Nature</div>
            <div className="detail-card-value">Qualifying Only</div>
            <div className="detail-card-sub">No marks — pass/fail basis</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">💻</div>
            <div className="detail-card-label">Mode</div>
            <div className="detail-card-value">Computer-Based</div>
            <div className="detail-card-sub">Online interface — no printed passage unlike DEST</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">📄</div>
            <div className="detail-card-label">Passage Type</div>
            <div className="detail-card-value">On-Screen Text</div>
            <div className="detail-card-sub">Official / clerical content displayed on screen</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">📊</div>
            <div className="detail-card-label">Error Calculation</div>
            <div className="detail-card-value">Up to 2 Decimal</div>
            <div className="detail-card-sub">Precision error tracking by the software</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">⚙️</div>
            <div className="detail-card-label">Tier</div>
            <div className="detail-card-value">Post Tier-1 & 2</div>
            <div className="detail-card-sub">Conducted after both written stages are cleared</div>
          </div>
        </div>
      </div>

      {/* 3. Eligible Posts */}
      <div className="info-section">
        <h2>🏛️ Posts Requiring Typing Skill Test</h2>
        <p>The following posts under SSC CHSL require clearing the Typing Skill Test:</p>

        <div className="two-col" style={{ marginTop: '10px' }}>
          <div className="inner-card">
            <h3>LDC / JSA / Postal — 1750 Keystrokes in 10 min</h3>
            <div className="posts-list" style={{ marginTop: '8px' }}>
              {[
                'Lower Division Clerk (LDC)',
                'Junior Secretariat Assistant (JSA)',
                'Postal Assistant (PA)',
                'Sorting Assistant (SA)',
                'Court Clerk',
              ].map(post => (
                <span key={post} className="post-pill">{post}</span>
              ))}
            </div>
          </div>
          <div className="inner-card">
            <h3>DEO Posts — 2625 Keystrokes in 15 min</h3>
            <div className="posts-list" style={{ marginTop: '8px' }}>
              {[
                'Data Entry Operator (DEO) — Various Ministries',
                'DEO Grade-A — Office of CAG',
              ].map(post => (
                <span key={post} className="post-pill">{post}</span>
              ))}
            </div>
            <p style={{ fontSize: '12px', color: 'var(--gov-subtext)', marginTop: '8px' }}>
              ℹ️ DEO posts have a higher keystroke requirement and different time allocation.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Qualifying Standards */}
      <div className="info-section">
        <h2>🎯 Speed Requirements & Qualifying Standards</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>Speed Requirements by Post & Language</h3>
            <table className="standards-table">
              <thead>
                <tr>
                  <th>Post</th>
                  <th>Language</th>
                  <th>Required Speed</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>LDC / JSA / PA / SA</strong></td>
                  <td>English</td>
                  <td><span className="badge badge-green">35 WPM (~10,500 KDPH)</span></td>
                </tr>
                <tr>
                  <td><strong>LDC / JSA / PA / SA</strong></td>
                  <td>Hindi</td>
                  <td><span className="badge badge-yellow">30 WPM (~9,000 KDPH)</span></td>
                </tr>
                <tr>
                  <td><strong>DEO / DEO Grade-A</strong></td>
                  <td>English</td>
                  <td><span className="badge badge-green">8,000 KDPH</span></td>
                </tr>
                <tr>
                  <td><strong>DEO Grade-A (CAG)</strong></td>
                  <td>English</td>
                  <td><span className="badge badge-blue">15,000 KDPH</span></td>
                </tr>
              </tbody>
            </table>
            <p style={{ marginTop: '8px', fontSize: '12px', color: 'var(--gov-subtext)' }}>
              KDPH = Key Depressions Per Hour. WPM is calculated as (Total correct chars ÷ 5) ÷ minutes elapsed.
            </p>
          </div>
          <div className="inner-card">
            <h3>Category-wise Error Allowance</h3>
            <table className="standards-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Max Errors Allowed</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>UR (Unreserved)</strong></td>
                  <td><span className="badge badge-green">Up to 5% errors</span></td>
                </tr>
                <tr>
                  <td><strong>OBC / EWS</strong></td>
                  <td><span className="badge badge-yellow">Slight relaxation</span></td>
                </tr>
                <tr>
                  <td><strong>SC / ST</strong></td>
                  <td><span className="badge badge-red">Further relaxation</span></td>
                </tr>
                <tr>
                  <td><strong>PwBD (OH)</strong></td>
                  <td><span className="badge badge-blue">As per Commission norms</span></td>
                </tr>
              </tbody>
            </table>
            <p style={{ marginTop: '8px', fontSize: '12px', color: 'var(--gov-subtext)' }}>
              ⚠️ Exact error % varies by cycle. Always check the current year's official notification for precise limits.
            </p>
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
              <li><span className="tip-num">1</span>Candidate is seated at an SSC-provided computer terminal</li>
              <li><span className="tip-num">2</span>Login credentials provided by the invigilator</li>
              <li><span className="tip-num">3</span>Personal details shown on screen — verify and click <strong>CONFIRM</strong></li>
              <li><span className="tip-num">4</span>Passage is displayed directly on screen (no printed copy)</li>
              <li><span className="tip-num">5</span>Timer starts — type the on-screen passage within 10 minutes</li>
              <li><span className="tip-num">6</span>Software auto-locks after time is up — no further input accepted</li>
              <li><span className="tip-num">7</span>Net key depressions and error % calculated automatically</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Key Differences from SSC CGL DEST</h3>
            <ul className="checklist">
              <li><span className="check info">i</span>CHSL uses on-screen passage; CGL DEST uses a printed passage</li>
              <li><span className="check info">i</span>CHSL duration is 10 minutes; CGL DEST is 15 minutes</li>
              <li><span className="check info">i</span>CHSL allows Hindi or English; CGL DEST is English only</li>
              <li><span className="check info">i</span>CHSL has 1750 keystrokes for LDC/JSA; CGL DEST has ~2000</li>
              <li><span className="check ok">✓</span>Both are qualifying only — no marks awarded</li>
              <li><span className="check ok">✓</span>Backspace allowed in both to correct errors</li>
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
              <li><span className="check ok">✓</span>Using Backspace / Delete to correct typing mistakes</li>
              <li><span className="check ok">✓</span>Using remaining time to correct errors after completing passage</li>
              <li><span className="check ok">✓</span>Requesting invigilator help for technical or login issues</li>
              <li><span className="check ok">✓</span>PwBD accommodations (extra time / scribe) if pre-approved</li>
              <li><span className="check ok">✓</span>Kannada / regional font keyboards for Hindi medium where applicable</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>❌ What is NOT Allowed</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Changing language medium on the day of test</li>
              <li><span className="check warn">✗</span>Using personal keyboards, mice, or external devices</li>
              <li><span className="check warn">✗</span>Using mobile phones or electronic gadgets in the hall</li>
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
            <h3>Language-Specific Strategy</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>English medium:</strong> Target 40+ WPM in practice — gives you a comfortable buffer over the 35 WPM requirement</li>
              <li><span className="tip-num">2</span><strong>Hindi medium:</strong> Practice Krutidev or Mangal font depending on which keyboard layout is used in your exam center</li>
              <li><span className="tip-num">3</span><strong>Decide early:</strong> Commit to one language and focus — switching late affects consistency</li>
              <li><span className="tip-num">4</span><strong>Clerical content:</strong> Practice with government letters, notices, and official documents</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Speed & Accuracy Building</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>10-min mock tests:</strong> Practice full-length 10-minute timed sessions regularly — not just short drills</li>
              <li><span className="tip-num">2</span><strong>Accuracy first:</strong> Keep errors under 3% in practice — exam allows up to 5% for UR</li>
              <li><span className="tip-num">3</span><strong>Touch typing:</strong> Use all fingers and avoid looking at keyboard — builds muscle memory</li>
              <li><span className="tip-num">4</span><strong>Steady rhythm:</strong> Avoid typing in bursts — consistent pace gives better results than fast-slow cycles</li>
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
              <li><span className="check ok">✓</span>Arrive <strong>30 minutes early</strong> — late entry may not be permitted</li>
              <li><span className="check ok">✓</span>Carry Admit Card, original photo ID, and a recent passport-size photograph</li>
              <li><span className="check ok">✓</span>Carry disability certificate if applying for PwBD accommodations</li>
              <li><span className="check ok">✓</span>Do light finger warm-up stretches before the session</li>
              <li><span className="check warn">✗</span>Do not carry mobile phone, smart watch, or any electronic device</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>During the Test</h3>
            <ul className="checklist">
              <li><span className="check ok">✓</span>Carefully verify personal details on screen before clicking <strong>CONFIRM</strong></li>
              <li><span className="check ok">✓</span>Maintain good posture — back straight, wrists relaxed, feet flat</li>
              <li><span className="check ok">✓</span>Read ahead on screen — train your eyes to be 1–2 words ahead of your fingers</li>
              <li><span className="check ok">✓</span>If you finish early, use remaining time to review and fix errors</li>
              <li><span className="check warn">✗</span>Do not panic at early mistakes — stay calm and maintain rhythm</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 9. PWD / Special Accommodations */}
      <div className="info-section">
        <h2>♿ PWD & Special Accommodations</h2>
        <div className="three-col">
          <div className="inner-card">
            <h3>⏰ Standard Candidates</h3>
            <p><strong>10 minutes</strong> for LDC/JSA/PA/SA posts.</p>
            <p>DEO posts get <strong>15 minutes</strong> for 2625 keystrokes.</p>
          </div>
          <div className="inner-card">
            <h3>📝 Scribe Eligible (PwBD)</h3>
            <p><strong>15 minutes</strong> — additional 5 minutes granted for candidates who are eligible for scribe assistance under PwBD norms.</p>
            <p>Must be pre-approved during the application process.</p>
          </div>
          <div className="inner-card">
            <h3>👁️ Visually Handicapped (VH)</h3>
            <p><strong>20 minutes</strong> — extended time for visually impaired candidates.</p>
            <p>A passage reader is provided to VH candidates who used scribes in the written exam.</p>
          </div>
        </div>
        <div style={{ marginTop: '10px' }}>
          <ul className="checklist">
            <li><span className="check info">i</span>Orthopedically handicapped (OH) candidates may apply for exemption with a certificate from a competent medical authority</li>
            <li><span className="check info">i</span>All PwBD accommodations must be applied for at the time of registration — cannot be requested on exam day</li>
          </ul>
        </div>
      </div>

      {/* 10. Common Mistakes to Avoid */}
      <div className="info-section">
        <h2>⚠️ Common Mistakes to Avoid</h2>
        <div className="three-col">
          <div className="inner-card">
            <h3>During Practice</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Practicing only in English even when exam medium is Hindi</li>
              <li><span className="check warn">✗</span>Ignoring on-screen passage format — CHSL shows text on screen, not on paper</li>
              <li><span className="check warn">✗</span>Practicing short 1–2 min sessions instead of full 10-min mocks</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>During Test</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Wasting time re-reading the entire passage before starting</li>
              <li><span className="check warn">✗</span>Over-correcting minor errors mid-passage instead of continuing</li>
              <li><span className="check warn">✗</span>Losing rhythm after a mistake and slowing down excessively</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Application Stage</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Choosing language medium casually — this decision is permanent</li>
              <li><span className="check warn">✗</span>Not applying for PwBD accommodations at registration time</li>
              <li><span className="check warn">✗</span>Selecting wrong post category that has different keystroke requirements</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 11. Pro Tips */}
      <div className="info-section">
        <h2>💡 Pro Tips for Success</h2>
        <ul className="tips-list">
          <li><span className="tip-num">1</span><strong>Know your keystroke target:</strong> LDC/JSA needs 1750 correct keystrokes in 10 min — that's 175 per minute or ~2.9 per second. Track this in practice</li>
          <li><span className="tip-num">2</span><strong>Hindi font matters:</strong> If choosing Hindi, confirm whether your exam center uses Krutidev or Unicode/Mangal and practice on that specific layout</li>
          <li><span className="tip-num">3</span><strong>On-screen reading:</strong> Unlike CGL, you read from screen — practice looking up at a screen while typing, not down at a sheet</li>
          <li><span className="tip-num">4</span><strong>Error budget awareness:</strong> At 1750 keystrokes, 5% error allowance for UR = ~87 mistakes. Type confidently knowing you have buffer</li>
          <li><span className="tip-num">5</span><strong>Government content practice:</strong> Practice typing official letters, circulars, and government notices — CHSL passages are usually administrative in nature</li>
          <li><span className="tip-num">6</span><strong>Warm up before exam:</strong> 5 minutes of light typing on any text before entering the hall helps your fingers get into rhythm faster</li>
        </ul>
      </div>

      {/* 12. Disclaimer */}
      <div className="info-section">
        <h2>📢 Disclaimer & Latest Notification</h2>
        <div className="disclaimer-box">
          ⚠️ <strong>Always verify with the latest official SSC notification before your exam.</strong> Keystroke requirements,
          qualifying standards, eligible posts, and error allowances may change between recruitment cycles.
          This page reflects general guidelines based on recent SSC CHSL cycles (2022–2024). For the most accurate
          and up-to-date information, refer to the official SSC website at{' '}
          <a href="https://ssc.gov.in" target="_blank" rel="noopener noreferrer">ssc.gov.in</a>.
        </div>
      </div>

    </div>
  </div>
);

export default SSCCHSLTest;
