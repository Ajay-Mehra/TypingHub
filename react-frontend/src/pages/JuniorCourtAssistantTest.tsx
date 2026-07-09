import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import './SSCCGLTest.css'; // reuse same gov-style CSS

const config = {
  testName: 'Junior Court Assistant',
  timeLimit: 600,
  passageCategory: 'Junior Court Assistant',
  qualificationCriteria: {
    minWpm: 25,
    minAccuracy: 85
  }
};

const JuniorCourtAssistantTest = () => (
  <div>
    <Helmet>
      <title>Junior Court Assistant Typing Test — Free Legal Typing Practice | TypingHub</title>
      <meta name="description" content="Practice Junior Court Assistant typing test online for free. Legal passage typing for Supreme Court, High Courts and District Courts. 35 WPM English target with court-style content." />
      <meta name="keywords" content="Junior Court Assistant typing test, court typing test, Supreme Court JCA typing, High Court typing test, legal typing practice, court clerk typing, district court typing test" />
      <link rel="canonical" href="https://typinghub.in/junior-court-assistant-test" />
      <meta property="og:title" content="Junior Court Assistant Typing Test — Free Legal Typing Practice | TypingHub" />
      <meta property="og:description" content="Free Junior Court Assistant typing test practice. Legal passage typing for Supreme Court, High Courts and District Courts." />
      <meta property="og:url" content="https://typinghub.in/junior-court-assistant-test" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "Junior Court Assistant Typing Test",
        "description": "Free Junior Court Assistant typing test practice with legal passage content",
        "url": "https://typinghub.in/junior-court-assistant-test",
        "isPartOf": { "@type": "WebSite", "url": "https://typinghub.in" }
      })}</script>
    </Helmet>
    <TypingEngine config={config} />

    <div className="ssc-cgl-info">

      {/* 1. Exam Overview */}
      <div className="info-section">
        <h2>📌 Junior Court Assistant Typing Test — Exam Overview</h2>
        <p className="intro-text">
          The <strong>Junior Court Assistant (JCA)</strong> is a clerical-level post recruited by various High Courts
          and District Courts across India — including the Supreme Court of India, Allahabad High Court, Gauhati
          High Court, J&K High Court, and others. The typing skill test is a mandatory qualifying stage conducted
          after the written examination.
        </p>
        <p className="intro-text">
          Court typing tests are distinct from SSC/RRB tests in that the passages are drawn from
          <strong> legal documents, court orders, judgments, and official correspondence</strong>. High accuracy
          is especially important since errors in legal documents can have serious consequences. Most courts require
          a minimum of <strong>35 WPM in English</strong>, with some courts also accepting Hindi medium candidates.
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
            <div className="detail-card-sub">Standard for most courts — verify with specific notification</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">⌨️</div>
            <div className="detail-card-label">Key Depressions</div>
            <div className="detail-card-value">~1500–1750 Keys</div>
            <div className="detail-card-sub">Varies by court — check your specific notification</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🌐</div>
            <div className="detail-card-label">Language</div>
            <div className="detail-card-value">English (Primary)</div>
            <div className="detail-card-sub">Some courts also accept Hindi — check notification</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🏆</div>
            <div className="detail-card-label">Nature</div>
            <div className="detail-card-value">Qualifying Only</div>
            <div className="detail-card-sub">Must pass to proceed — does not add to merit score</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">💻</div>
            <div className="detail-card-label">Mode</div>
            <div className="detail-card-value">Computer-Based</div>
            <div className="detail-card-sub">Court-provided computers — no personal devices</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">📄</div>
            <div className="detail-card-label">Passage Type</div>
            <div className="detail-card-value">Legal / Judicial Text</div>
            <div className="detail-card-sub">Court orders, judgments, official notices</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🎯</div>
            <div className="detail-card-label">Accuracy Focus</div>
            <div className="detail-card-value">High — 90%+ expected</div>
            <div className="detail-card-sub">Legal docs demand precision — errors are penalised heavily</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">📋</div>
            <div className="detail-card-label">Post Level</div>
            <div className="detail-card-value">Group C / Clerical</div>
            <div className="detail-card-sub">Pay Level 4–5 depending on court and state</div>
          </div>
        </div>
      </div>

      {/* 3. Recruiting Courts */}
      <div className="info-section">
        <h2>🏛️ Courts That Recruit Junior Court Assistants</h2>
        <p>JCA posts are recruited by courts at multiple levels across India:</p>
        <div className="two-col" style={{ marginTop: '10px' }}>
          <div className="inner-card">
            <h3>High Courts & Supreme Court</h3>
            <div className="posts-list" style={{ marginTop: '8px' }}>
              {[
                'Supreme Court of India — JCA',
                'Allahabad High Court — Group C',
                'Gauhati High Court — Junior Judicial Assistant',
                'J&K High Court — Junior Assistant',
                'Madras High Court — Junior Assistant',
                'Bombay High Court — Clerk',
                'Delhi High Court — Junior Judicial Assistant',
              ].map(c => (
                <span key={c} className="post-pill">{c}</span>
              ))}
            </div>
          </div>
          <div className="inner-card">
            <h3>District & Sessions Courts</h3>
            <div className="posts-list" style={{ marginTop: '8px' }}>
              {[
                'District Court Clerk cum Typist (all states)',
                'Junior Clerk cum Copyist',
                'Civil Court Reader / Process Server',
                'Steno Typist — District Courts',
                'Computer Operator — District Court',
              ].map(c => (
                <span key={c} className="post-pill">{c}</span>
              ))}
            </div>
            <p style={{ fontSize: '12px', color: 'var(--gov-subtext)', marginTop: '8px' }}>
              ℹ️ Each court has its own notification with specific speed, language, and qualification requirements.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Qualifying Standards */}
      <div className="info-section">
        <h2>🎯 Speed Requirements & Qualifying Standards</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>Court-wise Speed Requirements</h3>
            <table className="standards-table">
              <thead>
                <tr>
                  <th>Court</th>
                  <th>English</th>
                  <th>Hindi</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Supreme Court (JCA)</strong></td>
                  <td><span className="badge badge-green">35 WPM</span></td>
                  <td><span className="badge badge-blue">N/A</span></td>
                </tr>
                <tr>
                  <td><strong>Gauhati HC</strong></td>
                  <td><span className="badge badge-green">35 WPM</span></td>
                  <td><span className="badge badge-blue">N/A</span></td>
                </tr>
                <tr>
                  <td><strong>Allahabad HC (Comp. Asst.)</strong></td>
                  <td><span className="badge badge-yellow">25 WPM</span></td>
                  <td><span className="badge badge-yellow">25 WPM</span></td>
                </tr>
                <tr>
                  <td><strong>District Courts (General)</strong></td>
                  <td><span className="badge badge-green">30–35 WPM</span></td>
                  <td><span className="badge badge-yellow">25–30 WPM</span></td>
                </tr>
              </tbody>
            </table>
            <p style={{ marginTop: '8px', fontSize: '12px', color: 'var(--gov-subtext)' }}>
              ⚠️ Requirements differ by court and recruitment cycle. Always check the specific official notification.
            </p>
          </div>
          <div className="inner-card">
            <h3>Selection Process (General Pattern)</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Written Exam (Prelims):</strong> MCQ-based — General English, GK, Reasoning, Computer Knowledge</li>
              <li><span className="tip-num">2</span><strong>Written Exam (Mains):</strong> Some courts hold a separate mains — descriptive or objective</li>
              <li><span className="tip-num">3</span><strong>Typing Skill Test:</strong> Computer-based test — qualifying in nature (some courts give it 50 marks)</li>
              <li><span className="tip-num">4</span><strong>Interview (some courts):</strong> Gauhati HC includes a personal interview — most courts skip this</li>
              <li><span className="tip-num">5</span><strong>Document Verification:</strong> Educational, category, and identity certificates verified last</li>
            </ul>
          </div>
        </div>
        <div style={{ marginTop: '10px' }}>
          <div className="inner-card">
            <h3>⚖️ Allahabad HC — Typing Test Has Marks (Not Just Qualifying)</h3>
            <ul className="checklist">
              <li><span className="check info">i</span>Allahabad HC RO/ARO: Part A (Written, 200 marks) + Part B (Typing Test, 50 marks) — conducted same day</li>
              <li><span className="check info">i</span>Typing test carries <strong>50 marks</strong> — NOT purely qualifying, directly affects merit in some Allahabad HC posts</li>
              <li><span className="check ok">✓</span>English typing: 25 WPM minimum; Hindi typing: 25 WPM minimum for specific posts</li>
              <li><span className="check warn">✗</span>This is an exception — most other court typing tests are purely qualifying (no marks)</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 5. Test Pattern */}
      <div className="info-section">
        <h2>🖥️ Test Pattern — How the Typing Test is Conducted</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>Step-by-Step Process</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span>Candidate seated at court-provided computer terminal</li>
              <li><span className="tip-num">2</span>Login credentials given by invigilator</li>
              <li><span className="tip-num">3</span>Personal details on screen — verify and click <strong>CONFIRM</strong></li>
              <li><span className="tip-num">4</span>Legal passage displayed on screen — court order, judgment, or notice</li>
              <li><span className="tip-num">5</span>Timer starts — 10 minutes (varies by court)</li>
              <li><span className="tip-num">6</span>Software locks after time is up — no further input</li>
              <li><span className="tip-num">7</span>Net words, key depressions, and errors calculated automatically</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>What Makes Court Typing Different</h3>
            <ul className="checklist">
              <li><span className="check info">i</span><strong>Legal vocabulary:</strong> Passages contain legal Latin phrases (habeas corpus, prima facie, sub judice), case numbers, and citations</li>
              <li><span className="check info">i</span><strong>Complex punctuation:</strong> Colons, semi-colons, parentheses, and dashes are common in court documents</li>
              <li><span className="check info">i</span><strong>Capitalization rules:</strong> Court names, judge titles, and legal designations require specific capitalisation</li>
              <li><span className="check ok">✓</span>Backspace generally allowed — check court-specific software rules</li>
              <li><span className="check info">i</span><strong>Higher accuracy standard:</strong> Courts typically expect 90%+ accuracy — lower than SSC's 80–85%</li>
              <li><span className="check warn">✗</span>Personal keyboards or devices not permitted</li>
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
              <li><span className="check ok">✓</span>Using Backspace / Delete to correct errors (where enabled by court software)</li>
              <li><span className="check ok">✓</span>Using remaining time after completing passage for corrections</li>
              <li><span className="check ok">✓</span>Requesting invigilator for login or technical issues</li>
              <li><span className="check ok">✓</span>PwBD accommodations (extra time / scribe) if pre-approved at application stage</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>❌ What is NOT Allowed</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Using personal keyboards, mice, or external devices</li>
              <li><span className="check warn">✗</span>Using mobile phones or electronic gadgets in the hall</li>
              <li><span className="check warn">✗</span>Talking or communicating with other candidates</li>
              <li><span className="check warn">✗</span>Changing language medium on the day of test</li>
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
            <h3>Legal Content Practice</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Type court judgments:</strong> Download and type actual SC/HC judgments from indiankanoon.org — best way to get familiar with legal passage style</li>
              <li><span className="tip-num">2</span><strong>Legal Latin terms:</strong> Practice common legal phrases — habeas corpus, sub judice, ex parte, prima facie, inter alia — these appear frequently</li>
              <li><span className="tip-num">3</span><strong>Case number formats:</strong> Practice typing formats like "W.P.(C) No. 1234/2024" and "Civil Appeal No. 567 of 2025" accurately</li>
              <li><span className="tip-num">4</span><strong>Punctuation mastery:</strong> Court documents use colons, semi-colons, and dashes heavily — practice these specifically</li>
              <li><span className="tip-num">5</span><strong>Accuracy target:</strong> Practice at 95%+ accuracy — court standard is 90% minimum, so maintain buffer</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Speed & Technique</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Touch typing:</strong> Learn home row — do not look at keyboard, especially for legal terms you type repeatedly</li>
              <li><span className="tip-num">2</span><strong>Capitalisation shortcuts:</strong> Practice Shift key for proper nouns — court names, judge designations, legal terms</li>
              <li><span className="tip-num">3</span><strong>Read-ahead technique:</strong> Train eyes to read 2–3 words ahead while typing — especially important for complex legal sentences</li>
              <li><span className="tip-num">4</span><strong>10-minute mock tests:</strong> Use legal passages for all practice sessions — general news text doesn't prepare you for court terminology</li>
              <li><span className="tip-num">5</span><strong>Target 40 WPM:</strong> Practice at 40+ WPM with legal content — gives comfortable buffer over 35 WPM requirement</li>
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
              <li><span className="check ok">✓</span>Arrive at least <strong>30 minutes early</strong> — courts are strict about punctuality</li>
              <li><span className="check ok">✓</span>Carry Admit Card, original photo ID (Aadhaar / PAN / Passport), and passport-size photo</li>
              <li><span className="check ok">✓</span>Carry educational certificates, caste certificate (if applicable), and PwBD certificate if relevant</li>
              <li><span className="check ok">✓</span>Do light finger warm-up stretches before the session</li>
              <li><span className="check warn">✗</span>Do not carry mobile phones, smart watches, or electronic gadgets</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>During the Test</h3>
            <ul className="checklist">
              <li><span className="check ok">✓</span>Verify personal details carefully before clicking <strong>CONFIRM</strong></li>
              <li><span className="check ok">✓</span>Maintain good posture — back straight, wrists relaxed throughout</li>
              <li><span className="check ok">✓</span>Type at a steady, accurate pace — legal text rewards accuracy over raw speed</li>
              <li><span className="check ok">✓</span>Use remaining time to review and correct errors after completing the passage</li>
              <li><span className="check warn">✗</span>Do not panic at legal terminology — just type what you see, character by character</li>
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
            <p>May be exempted from typing with a valid certificate from a competent medical authority. Must be applied for at the time of registration. Court's discretion applies.</p>
          </div>
          <div className="inner-card">
            <h3>📝 PwBD — Extra Time</h3>
            <p>Candidates with benchmark disability who are eligible for scribe during written exam may receive <strong>additional time</strong> in the typing test. Pre-approval required during application.</p>
          </div>
          <div className="inner-card">
            <h3>👁️ Visually Handicapped (VH)</h3>
            <p>Passage reader and extended time provided for VH candidates on similar terms as written examination. All accommodations must be pre-approved — not claimable on exam day.</p>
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
              <li><span className="check warn">✗</span>Practicing only with general or news-style text — legal passages are fundamentally different</li>
              <li><span className="check warn">✗</span>Ignoring legal Latin and technical terms — these cause errors on exam day</li>
              <li><span className="check warn">✗</span>Prioritizing speed over accuracy — courts penalise errors more than SSC exams</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>During Test</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Getting confused by unfamiliar legal terms — just type character by character</li>
              <li><span className="check warn">✗</span>Skipping case numbers or citations — these are part of the passage and must be typed</li>
              <li><span className="check warn">✗</span>Ignoring capitalisation of court names and legal designations</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Application Stage</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Not checking whether the specific court's typing test carries marks or is purely qualifying</li>
              <li><span className="check warn">✗</span>Applying without verifying the educational and typing speed eligibility criteria</li>
              <li><span className="check warn">✗</span>Missing the PwBD accommodation request at registration time</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 11. Pro Tips */}
      <div className="info-section">
        <h2>💡 Pro Tips for Success</h2>
        <ul className="tips-list">
          <li><span className="tip-num">1</span><strong>indiankanoon.org is your best practice resource:</strong> Download short SC/HC judgments and type them directly — this is the most realistic preparation for court typing passages</li>
          <li><span className="tip-num">2</span><strong>Check if typing test carries marks:</strong> Allahabad HC gives 50 marks to typing test — it's not just qualifying. Know the rules for your specific court before you prepare</li>
          <li><span className="tip-num">3</span><strong>Legal term muscle memory:</strong> Repeatedly typing terms like "Whereas", "Respondent", "Appellant", "Hereinafter", and "Aforesaid" builds speed on these high-frequency legal words</li>
          <li><span className="tip-num">4</span><strong>90% accuracy = allow ~10% errors:</strong> At 1500 keystrokes, that's ~150 errors maximum. Practice to consistently stay under 7–8% to have a safe buffer</li>
          <li><span className="tip-num">5</span><strong>Case citation practice:</strong> Formats like "(2024) 5 SCC 123" and "AIR 2023 SC 456" appear in court passages — practice typing these accurately at speed</li>
          <li><span className="tip-num">6</span><strong>Court-specific preparation:</strong> Always find and practice with previous year passages from the specific court you are appearing for — each court has a distinct style of passage</li>
        </ul>
      </div>

      {/* 12. Disclaimer */}
      <div className="info-section">
        <h2>📢 Disclaimer & Latest Notification</h2>
        <div className="disclaimer-box">
          ⚠️ <strong>Always verify with the latest official notification before your exam.</strong> Each court —
          Supreme Court, High Courts, and District Courts — has its own recruitment rules, speed requirements,
          language options, and whether the typing test is qualifying or merit-based. This page provides general
          guidance based on recent recruitment patterns (2024–2026) across major courts. For accurate information,
          refer to your specific court's official website:
          {' '}<a href="https://main.sci.gov.in" target="_blank" rel="noopener noreferrer">Supreme Court</a>,
          {' '}<a href="https://allahabadhighcourt.nic.in" target="_blank" rel="noopener noreferrer">Allahabad HC</a>,
          {' or your respective state High Court / District Court portal.'}.
        </div>
      </div>

    </div>
  </div>
);

export default JuniorCourtAssistantTest;
