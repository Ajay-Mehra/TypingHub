import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import './SSCCGLTest.css';

const config = {
  testName: 'Allahabad High Court',
  timeLimit: 600,
  passageCategory: 'Allahabad High Court',
  qualificationCriteria: {
    minWpm: 25,
    minAccuracy: 85
  }
};

const AllahabadHighCourtTest = () => (
  <div>
    <Helmet>
      <title>Allahabad High Court Typing Test — Free RO ARO Practice | TypingHub</title>
      <meta name="description" content="Practice Allahabad High Court typing test online for free. RO ARO Part B typing carries 50 marks. Legal passage practice for Review Officer, ARO and Computer Assistant posts. English and Hindi typing." />
      <meta name="keywords" content="Allahabad High Court typing test, AHC RO ARO typing, Allahabad High Court RO typing, ARO typing practice, AHC Part B typing, Allahabad HC Computer Assistant typing" />
      <link rel="canonical" href="https://typinghub.in/allahabad-high-court-test" />
      <meta property="og:title" content="Allahabad High Court Typing Test — Free RO ARO Practice | TypingHub" />
      <meta property="og:description" content="Free Allahabad High Court typing test practice. RO/ARO Part B carries 50 marks — legal passage preparation." />
      <meta property="og:url" content="https://typinghub.in/allahabad-high-court-test" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "Allahabad High Court Typing Test",
        "description": "Free Allahabad High Court typing test practice for RO, ARO and Computer Assistant posts",
        "url": "https://typinghub.in/allahabad-high-court-test",
        "isPartOf": { "@type": "WebSite", "url": "https://typinghub.in" }
      })}</script>
    </Helmet>
    <TypingEngine config={config} />

    <div className="ssc-cgl-info">

      {/* 1. Exam Overview */}
      <div className="info-section">
        <h2>📌 Allahabad High Court Typing Test — Exam Overview</h2>
        <p className="intro-text">
          The <strong>Allahabad High Court</strong> (also known as the High Court of Judicature at Allahabad)
          conducts recruitment for various Group B and Group C posts including <strong>Review Officer (RO)</strong>,
          <strong>Assistant Review Officer (ARO)</strong>, <strong>Computer Assistant</strong>, and clerical staff.
          The typing skill test is a mandatory qualifying/scored stage conducted after the written examination.
        </p>
        <p className="intro-text">
          A significant distinction here: for the <strong>RO/ARO recruitment</strong>, Part B (Typing Test) carries
          <strong> 50 marks</strong> — it is not purely qualifying, it directly affects your final score. This makes
          preparation more critical than for most other court exams. The minimum English typing speed required is
          <strong> 25 WPM</strong> along with computer knowledge for Computer Assistant posts.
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
            <div className="detail-card-sub">Standard for most AHC Group C typing tests</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">⌨️</div>
            <div className="detail-card-label">Key Depressions</div>
            <div className="detail-card-value">~1500 Keys</div>
            <div className="detail-card-sub">Approximately 9,000 KDPH standard</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🌐</div>
            <div className="detail-card-label">Language</div>
            <div className="detail-card-value">English + Hindi</div>
            <div className="detail-card-sub">Both languages — 25 WPM minimum each</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🏆</div>
            <div className="detail-card-label">Nature (RO/ARO)</div>
            <div className="detail-card-value">50 Marks</div>
            <div className="detail-card-sub">NOT purely qualifying — directly affects merit score</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">💻</div>
            <div className="detail-card-label">Mode</div>
            <div className="detail-card-value">Computer-Based</div>
            <div className="detail-card-sub">Court-provided systems at designated centers</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">📄</div>
            <div className="detail-card-label">Passage Type</div>
            <div className="detail-card-value">Legal / Admin Text</div>
            <div className="detail-card-sub">Court orders, judgments, UP GK-based content</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">📋</div>
            <div className="detail-card-label">Conducting Body</div>
            <div className="detail-card-value">Allahabad High Court</div>
            <div className="detail-card-sub">allahabadhighcourt.nic.in</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🎯</div>
            <div className="detail-card-label">Post Level</div>
            <div className="detail-card-value">Group B & C</div>
            <div className="detail-card-sub">RO, ARO, Computer Assistant, clerical posts</div>
          </div>
        </div>
      </div>

      {/* 3. Posts & Exam Pattern */}
      <div className="info-section">
        <h2>🏛️ Posts & Exam Pattern</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>Post-wise Details & Typing Speed</h3>
            <table className="standards-table">
              <thead>
                <tr>
                  <th>Post</th>
                  <th>Typing Speed</th>
                  <th>Test Marks</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Review Officer (RO)</strong></td>
                  <td><span className="badge badge-yellow">25 WPM English</span></td>
                  <td><span className="badge badge-blue">50 Marks</span></td>
                </tr>
                <tr>
                  <td><strong>Asst. Review Officer (ARO)</strong></td>
                  <td><span className="badge badge-yellow">25 WPM English</span></td>
                  <td><span className="badge badge-blue">50 Marks</span></td>
                </tr>
                <tr>
                  <td><strong>Computer Assistant</strong></td>
                  <td><span className="badge badge-yellow">25 WPM English</span></td>
                  <td><span className="badge badge-green">Qualifying</span></td>
                </tr>
                <tr>
                  <td><strong>Junior Assistant / Group C</strong></td>
                  <td><span className="badge badge-yellow">25–30 WPM</span></td>
                  <td><span className="badge badge-green">Qualifying</span></td>
                </tr>
              </tbody>
            </table>
            <p style={{ marginTop: '8px', fontSize: '12px', color: 'var(--gov-subtext)' }}>
              ⚠️ RO/ARO Part B typing test carries 50 marks total — not purely qualifying. High typing score
              gives significant advantage in final merit.
            </p>
          </div>
          <div className="inner-card">
            <h3>RO/ARO Exam Pattern (2026)</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Part A — Written Exam:</strong> 200 MCQ questions, 200 marks — General Studies, Hindi, English, Computer Knowledge, UP GK, Reasoning, Current Affairs</li>
              <li><span className="tip-num">2</span><strong>Part B — Typing Test:</strong> 50 marks — conducted on same day as Part A</li>
              <li><span className="tip-num">3</span><strong>Final Merit:</strong> Part A (200) + Part B (50) = 250 marks total — both contribute to ranking</li>
              <li><span className="tip-num">4</span><strong>Document Verification:</strong> Original certificates verified after final selection</li>
            </ul>
          </div>
        </div>
        <div style={{ marginTop: '10px' }}>
          <div className="inner-card">
            <h3>⚠️ Important: Typing Test Carries Marks Here</h3>
            <ul className="checklist">
              <li><span className="check info">i</span>Unlike SSC and most other court tests, Allahabad HC RO/ARO Part B carries <strong>50 marks</strong> that count in final merit</li>
              <li><span className="check info">i</span>Part A (200 marks) + Part B (50 marks) = 250 marks total for ranking</li>
              <li><span className="check ok">✓</span>This means candidates who type at 30+ WPM with high accuracy score significantly higher than those at bare minimum 25 WPM</li>
              <li><span className="check warn">✗</span>Do NOT treat this as just a qualifying test — your typing score directly affects your rank</li>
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
              <li><span className="tip-num">1</span>Candidate seated at court-provided computer terminal</li>
              <li><span className="tip-num">2</span>Login credentials given by invigilator</li>
              <li><span className="tip-num">3</span>Personal details on screen — verify and click <strong>CONFIRM</strong></li>
              <li><span className="tip-num">4</span>English or Hindi passage displayed — legal/administrative content</li>
              <li><span className="tip-num">5</span>Timer starts — 10 minutes to type the passage</li>
              <li><span className="tip-num">6</span>Software locks after 10 minutes — no further input</li>
              <li><span className="tip-num">7</span>Net keystrokes, words typed, and errors calculated automatically</li>
              <li><span className="tip-num">8</span>Score out of 50 assigned based on speed and accuracy</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Passage Content & Key Notes</h3>
            <ul className="checklist">
              <li><span className="check info">i</span>Passages are <strong>legal/judicial or UP administrative</strong> — court orders, UP government circulars, official letters</li>
              <li><span className="check info">i</span>English passages may include legal terminology — practice case citations and formal language</li>
              <li><span className="check ok">✓</span>Backspace is generally allowed — errors can be corrected during the test</li>
              <li><span className="check ok">✓</span>Remaining time after completing passage can be used for corrections</li>
              <li><span className="check info">i</span>Typing score out of 50 — higher accuracy and speed = higher score, not just pass/fail</li>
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
              <li><span className="check ok">✓</span>PwBD accommodations (extra time / scribe) if pre-approved</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>❌ What is NOT Allowed</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Using personal keyboards, mice, or external devices</li>
              <li><span className="check warn">✗</span>Using mobile phones or electronic gadgets inside the hall</li>
              <li><span className="check warn">✗</span>Talking or communicating with other candidates during test</li>
              <li><span className="check warn">✗</span>Leaving the seat without invigilator's permission</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 6. Preparation Tips */}
      <div className="info-section">
        <h2>📚 Preparation Tips</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>Typing Strategy (Since It Carries Marks)</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Don't stop at 25 WPM:</strong> Since Part B contributes 50 marks to merit, maximize your typing score — aim for 35+ WPM with 95% accuracy</li>
              <li><span className="tip-num">2</span><strong>Legal and UP admin content:</strong> Practice with UP government orders, high court notices, and formal correspondence in English and Hindi</li>
              <li><span className="tip-num">3</span><strong>indiankanoon.org:</strong> Download Allahabad HC judgments and type them directly — best preparation for legal passage style</li>
              <li><span className="tip-num">4</span><strong>Part A + Part B balance:</strong> Unlike SSC where typing is only qualifying, here you must prepare both written exam AND typing to high standard</li>
              <li><span className="tip-num">5</span><strong>Accuracy matters more:</strong> Errors reduce your score out of 50 — focus on staying under 5% error rate consistently</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Legal Content Practice</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Legal vocabulary:</strong> Practice typing — Respondent, Appellant, Petitioner, Writ Petition, Affidavit, Deponent, Decree, Ex parte, Prima facie</li>
              <li><span className="tip-num">2</span><strong>Case citation formats:</strong> "(2024) 5 AWC 1234", "Civil Misc. Writ Petition No. 5678 of 2025" — unique to Allahabad HC</li>
              <li><span className="tip-num">3</span><strong>Hindi legal text:</strong> Practice formal Hindi — याचिकाकर्ता, प्रतिवादी, न्यायालय, आदेश, निर्णय — for Hindi medium passages</li>
              <li><span className="tip-num">4</span><strong>Punctuation precision:</strong> Court documents use colons, semi-colons, parentheses, and em dashes — practice these specifically</li>
              <li><span className="tip-num">5</span><strong>UP-specific content:</strong> Passages may include UP GK references — practice UP government department names and official terminology</li>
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
              <li><span className="check ok">✓</span>Arrive at least <strong>30 minutes early</strong> — court punctuality is strict</li>
              <li><span className="check ok">✓</span>Carry Admit Card, original photo ID (Aadhaar / PAN / Voter ID), and passport-size photo</li>
              <li><span className="check ok">✓</span>Carry educational certificates, caste certificate (if applicable), and domicile certificate</li>
              <li><span className="check ok">✓</span>Do light finger warm-up stretches before entering the hall</li>
              <li><span className="check warn">✗</span>Do not carry mobile phone, smart watch, or any electronic device</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>During the Test</h3>
            <ul className="checklist">
              <li><span className="check ok">✓</span>Verify personal details carefully before clicking <strong>CONFIRM</strong></li>
              <li><span className="check ok">✓</span>Remember — this is scored (50 marks), not just qualifying. Give full effort</li>
              <li><span className="check ok">✓</span>Type at a steady accurate pace — higher accuracy = better score</li>
              <li><span className="check ok">✓</span>Use remaining time to carefully check and fix errors</li>
              <li><span className="check warn">✗</span>Do not rush just to type more words — accuracy is rewarded in scoring</li>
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
            <p>May be exempted from typing with a valid certificate from a competent medical authority. Must be claimed at the time of application — not on exam day.</p>
          </div>
          <div className="inner-card">
            <h3>📝 PwBD — Extra Time</h3>
            <p>Candidates eligible for scribe may receive <strong>additional time</strong> in the typing test. Pre-approval required during registration. Since typing carries 50 marks, this accommodation is especially important.</p>
          </div>
          <div className="inner-card">
            <h3>👁️ Visually Handicapped</h3>
            <p>Passage reader and extended time provided where applicable. All accommodations must be pre-approved during the application stage.</p>
          </div>
        </div>
      </div>

      {/* 9. Common Mistakes */}
      <div className="info-section">
        <h2>⚠️ Common Mistakes to Avoid</h2>
        <div className="three-col">
          <div className="inner-card">
            <h3>During Preparation</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Treating AHC typing as just qualifying — it carries 50 marks here</li>
              <li><span className="check warn">✗</span>Practicing only general text instead of legal/UP administrative content</li>
              <li><span className="check warn">✗</span>Focusing only on Part A and neglecting typing practice</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>During Test</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Prioritizing quantity over accuracy — errors reduce your 50-mark score</li>
              <li><span className="check warn">✗</span>Getting confused by legal case citations — type character by character</li>
              <li><span className="check warn">✗</span>Not using remaining time to review and fix errors</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Application Stage</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Not checking whether the specific post (RO vs Computer Assistant) has scored or qualifying typing test</li>
              <li><span className="check warn">✗</span>Missing UP domicile or educational qualification requirements</li>
              <li><span className="check warn">✗</span>Not applying for PwBD accommodations at registration time</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 10. Pro Tips */}
      <div className="info-section">
        <h2>💡 Pro Tips for Success</h2>
        <ul className="tips-list">
          <li><span className="tip-num">1</span><strong>50 marks = rank difference:</strong> At the same Part A score, a candidate typing 35 WPM at 95% accuracy will score ~10–15 marks more in Part B than one at 25 WPM with 80% accuracy — enough to change rank significantly</li>
          <li><span className="tip-num">2</span><strong>AWC citation practice:</strong> Allahabad HC uses specific citation format — Allahabad Weekly Cases (AWC). Practice typing "(2024) 5 AWC 1234" and similar formats until it's automatic</li>
          <li><span className="tip-num">3</span><strong>Same-day exam:</strong> Part A (200 marks MCQ) and Part B (50 marks typing) are conducted on the same day — manage your mental energy. Don't exhaust yourself in Part A</li>
          <li><span className="tip-num">4</span><strong>UP administrative vocabulary:</strong> Practice names of UP government departments — सचिवालय, मंत्रिमंडल, विधान सभा, जिलाधिकारी — these appear in Hindi typing passages</li>
          <li><span className="tip-num">5</span><strong>allahabadhighcourt.nic.in:</strong> Download official orders and cause lists from the court website for realistic practice passages</li>
          <li><span className="tip-num">6</span><strong>Computer knowledge required:</strong> Computer Assistant post requires computer knowledge along with typing — prepare MS Office, basic IT fundamentals alongside typing practice</li>
        </ul>
      </div>

      {/* 11. Disclaimer */}
      <div className="info-section">
        <h2>📢 Disclaimer & Latest Notification</h2>
        <div className="disclaimer-box">
          ⚠️ <strong>Always verify with the latest official Allahabad High Court notification before your exam.</strong>
          Marking scheme, typing speed requirements, post eligibility, and whether Part B carries marks (50) or is
          purely qualifying may vary between different AHC recruitment cycles and posts. This page reflects
          guidelines based on Allahabad HC RO/ARO 2026 recruitment pattern. For accurate and current information,
          refer to the official Allahabad High Court website at{' '}
          <a href="https://allahabadhighcourt.nic.in" target="_blank" rel="noopener noreferrer">allahabadhighcourt.nic.in</a>.
        </div>
      </div>

    </div>
  </div>
);

export default AllahabadHighCourtTest;
