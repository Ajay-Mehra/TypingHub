import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import './SSCCGLTest.css';

const config = {
  testName: 'Bihar Police',
  timeLimit: 600,
  passageCategory: 'Bihar Police',
  qualificationCriteria: {
    minWpm: 25,
    minAccuracy: 85
  }
};

const BiharPoliceTest = () => (
  <div>
    <Helmet>
      <title>Bihar Police Typing Test — Free BPSSC Practice | TypingHub</title>
      <meta name="description" content="Practice Bihar Police typing test online for free. BPSSC typing test for ASI Steno and Havildar Clerk posts. Hindi and English typing with 30 WPM target. Krutidev font support." />
      <meta name="keywords" content="Bihar Police typing test, BPSSC typing test, Bihar Police ASI Steno typing, Havildar Clerk typing, Bihar Police Hindi typing, BPSSC exam preparation" />
      <link rel="canonical" href="https://typinghub.in/bihar-police-test" />
      <meta property="og:title" content="Bihar Police Typing Test — Free BPSSC Practice | TypingHub" />
      <meta property="og:description" content="Free Bihar Police BPSSC typing test practice for ASI Steno and Havildar Clerk posts. Hindi Krutidev supported." />
      <meta property="og:url" content="https://typinghub.in/bihar-police-test" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "Bihar Police Typing Test",
        "description": "Free Bihar Police BPSSC typing test practice for ASI Steno and clerical posts",
        "url": "https://typinghub.in/bihar-police-test",
        "isPartOf": { "@type": "WebSite", "url": "https://typinghub.in" }
      })}</script>
    </Helmet>
    <TypingEngine config={config} />

    <div className="ssc-cgl-info">

      {/* 1. Exam Overview */}
      <div className="info-section">
        <h2>📌 Bihar Police Typing Test — Exam Overview</h2>
        <p className="intro-text">
          The <strong>Bihar Police Typing Test</strong> is conducted by the <strong>Bihar Police Subordinate
          Services Commission (BPSSC)</strong> for clerical, steno, and administrative posts in the Bihar Police
          force. It is a mandatory qualifying stage held after the written examination.
        </p>
        <p className="intro-text">
          Key posts requiring typing include <strong>Havildar Clerk (अधिनायक लिपिक)</strong>,
          <strong>ASI Steno (Assistant Sub-Inspector Stenographer)</strong>, and other clerical-level positions.
          As per the BPSSC ASI Steno 2024 notification, candidates must type at a minimum speed of
          <strong> 30 WPM in both Hindi and English</strong>. Hindi is primary for most Bihar Police posts.
          The typing test is qualifying in nature — it does not contribute to the final merit score.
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
            <div className="detail-card-sub">Standard for most BPSSC typing tests</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🌐</div>
            <div className="detail-card-label">Language</div>
            <div className="detail-card-value">Hindi + English</div>
            <div className="detail-card-sub">30 WPM minimum in both (ASI Steno) — varies by post</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🏆</div>
            <div className="detail-card-label">Nature</div>
            <div className="detail-card-value">Qualifying Only</div>
            <div className="detail-card-sub">Pass/fail — does not affect final merit score</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">💻</div>
            <div className="detail-card-label">Mode</div>
            <div className="detail-card-value">Computer-Based</div>
            <div className="detail-card-sub">BPSSC-provided systems at designated centers</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🖊️</div>
            <div className="detail-card-label">Hindi Font</div>
            <div className="detail-card-value">Krutidev / Remington</div>
            <div className="detail-card-sub">Standard Hindi font for Bihar Police exams</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">📄</div>
            <div className="detail-card-label">Passage Type</div>
            <div className="detail-card-value">Police / Admin Text</div>
            <div className="detail-card-sub">Administrative notices, police orders in Hindi</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">📋</div>
            <div className="detail-card-label">Conducting Body</div>
            <div className="detail-card-value">BPSSC</div>
            <div className="detail-card-sub">Bihar Police Subordinate Services Commission</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🎯</div>
            <div className="detail-card-label">Post Level</div>
            <div className="detail-card-value">ASI / Havildar / Clerk</div>
            <div className="detail-card-sub">Group C — clerical and steno police posts</div>
          </div>
        </div>
      </div>

      {/* 3. Posts & Speed Requirements */}
      <div className="info-section">
        <h2>🏛️ Posts Requiring Typing Test & Speed Requirements</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>Post-wise Typing Speed (BPSSC)</h3>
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
                  <td><strong>ASI Steno (Stenographer)</strong></td>
                  <td><span className="badge badge-green">30 WPM</span></td>
                  <td><span className="badge badge-yellow">30 WPM</span></td>
                </tr>
                <tr>
                  <td><strong>Havildar Clerk (Adinayak Lipik)</strong></td>
                  <td><span className="badge badge-green">25–30 WPM</span></td>
                  <td><span className="badge badge-blue">—</span></td>
                </tr>
                <tr>
                  <td><strong>General Clerical Posts</strong></td>
                  <td><span className="badge badge-green">25 WPM</span></td>
                  <td><span className="badge badge-blue">—</span></td>
                </tr>
              </tbody>
            </table>
            <p style={{ marginTop: '8px', fontSize: '12px', color: 'var(--gov-subtext)' }}>
              ⚠️ Speed requirements are confirmed from BPSSC ASI Steno 2024 notification (NDTV). Verify
              Havildar Clerk speed from the specific recruitment notification.
            </p>
          </div>
          <div className="inner-card">
            <h3>Selection Process (General Pattern)</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Written Exam (Prelims):</strong> MCQ-based test — General Knowledge, Hindi, Reasoning, Current Affairs</li>
              <li><span className="tip-num">2</span><strong>Written Exam (Mains):</strong> For ASI Steno — 2-paper mains held over multiple days</li>
              <li><span className="tip-num">3</span><strong>Typing / Dictation Test:</strong> ASI Steno requires both dictation (shorthand) test and typing test</li>
              <li><span className="tip-num">4</span><strong>Document Verification:</strong> Original certificates after qualifying typing stage</li>
              <li><span className="tip-num">5</span><strong>Medical Examination:</strong> Fitness assessment before final appointment</li>
            </ul>
          </div>
        </div>
        <div style={{ marginTop: '10px' }}>
          <div className="inner-card">
            <h3>🎤 ASI Steno — Dictation Test (Additional Requirement)</h3>
            <ul className="checklist">
              <li><span className="check info">i</span>ASI Steno post requires <strong>shorthand dictation</strong> in addition to computer typing — this is unique to steno posts</li>
              <li><span className="check info">i</span>Dictation is given at a specific WPM speed (typically 80–100 WPM shorthand) — candidate must then type the dictated content</li>
              <li><span className="check ok">✓</span>Computer typing test (30 WPM Hindi + 30 WPM English) is a separate qualifying stage from the steno dictation test</li>
              <li><span className="check warn">✗</span>Havildar Clerk post does NOT require shorthand — only computer typing test</li>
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
              <li><span className="tip-num">1</span>Candidate seated at BPSSC-provided computer terminal</li>
              <li><span className="tip-num">2</span>Login credentials given by invigilator</li>
              <li><span className="tip-num">3</span>Personal details on screen — verify and click <strong>CONFIRM</strong></li>
              <li><span className="tip-num">4</span>Passage displayed in Hindi or English as per post requirement</li>
              <li><span className="tip-num">5</span>Timer starts — type the passage within 10 minutes</li>
              <li><span className="tip-num">6</span>Software locks after time is up — no further input accepted</li>
              <li><span className="tip-num">7</span>Net words and error percentage calculated automatically</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Key Features</h3>
            <ul className="checklist">
              <li><span className="check info">i</span>Hindi is the primary language — passages are police/administrative Hindi text</li>
              <li><span className="check info">i</span>Krutidev/Remington keyboard layout used for Hindi typing</li>
              <li><span className="check ok">✓</span>Backspace is generally allowed — errors can be corrected during test</li>
              <li><span className="check ok">✓</span>Remaining time after passage completion can be used for corrections</li>
              <li><span className="check warn">✗</span>Personal keyboards, devices, and mobile phones not permitted</li>
              <li><span className="check info">i</span>Conducted at BPSSC-designated exam centers across Bihar</li>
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
            <h3>Hindi Typing Strategy</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Krutidev layout:</strong> Practice exclusively on Krutidev/Remington — do not mix with Mangal/Unicode</li>
              <li><span className="tip-num">2</span><strong>Target 35 WPM Hindi:</strong> BPSSC requires 30 WPM — practice at 35 for a comfortable buffer</li>
              <li><span className="tip-num">3</span><strong>Matras and half-chars:</strong> aa (आ), ee (ई), oo (ऊ), half-characters — most Hindi errors come from these</li>
              <li><span className="tip-num">4</span><strong>Police vocabulary in Hindi:</strong> Practice words like थाना, बयान, एफआईआर, आरोपी, प्राथमिकी, गवाह — common in police passages</li>
              <li><span className="tip-num">5</span><strong>Daily 30-min timed practice:</strong> Consistent short sessions beat occasional long practice</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>ASI Steno — Additional Preparation</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Shorthand separately:</strong> Steno dictation and typing test are two different stages — practice both independently</li>
              <li><span className="tip-num">2</span><strong>English typing (30 WPM):</strong> ASI Steno requires 30 WPM English alongside Hindi — practice both languages daily</li>
              <li><span className="tip-num">3</span><strong>Transcription speed:</strong> After shorthand dictation, you need to type the content quickly — practice transcription timing</li>
              <li><span className="tip-num">4</span><strong>Accuracy is critical:</strong> Shorthand errors compound when typed — focus on clean shorthand notes first</li>
              <li><span className="tip-num">5</span><strong>Separate mock tests:</strong> Do combined shorthand + typing practice sessions to simulate real exam conditions</li>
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
              <li><span className="check ok">✓</span>Arrive at least <strong>30 minutes early</strong> — BPSSC centers are strict about punctuality</li>
              <li><span className="check ok">✓</span>Carry Admit Card, original photo ID (Aadhaar / PAN / Voter ID), and passport-size photo</li>
              <li><span className="check ok">✓</span>Carry educational certificates, caste certificate, and PwBD certificate if applicable</li>
              <li><span className="check ok">✓</span>Do light finger warm-up stretches before entering the hall</li>
              <li><span className="check warn">✗</span>Do not carry mobile phone, smart watch, or any electronic device</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>During the Test</h3>
            <ul className="checklist">
              <li><span className="check ok">✓</span>Verify personal details carefully before clicking <strong>CONFIRM</strong></li>
              <li><span className="check ok">✓</span>Maintain steady posture — back straight, wrists relaxed throughout</li>
              <li><span className="check ok">✓</span>Type at a consistent pace — Hindi typing benefits from rhythm over bursts</li>
              <li><span className="check ok">✓</span>Use remaining time after completing passage to review and fix errors</li>
              <li><span className="check warn">✗</span>Do not panic after a wrong matra — stay calm and continue forward</li>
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
            <p>May be exempted from typing with a certificate from a competent medical authority confirming physical incapacity. Must be claimed at the time of application.</p>
          </div>
          <div className="inner-card">
            <h3>📝 PwBD — Extra Time</h3>
            <p>Candidates eligible for scribe during written exam may receive <strong>additional time</strong> in typing test. Pre-approval required during the application/registration stage.</p>
          </div>
          <div className="inner-card">
            <h3>👁️ Visually Handicapped</h3>
            <p>Passage reader and extended time provided where applicable, on terms consistent with the written examination. All accommodations must be pre-approved.</p>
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
              <li><span className="check warn">✗</span>Practicing on Mangal/Unicode instead of Krutidev for Bihar Police Hindi</li>
              <li><span className="check warn">✗</span>Not practicing shorthand if applying for ASI Steno post</li>
              <li><span className="check warn">✗</span>Only practicing English when post primarily requires Hindi typing</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>During Test</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Getting confused by matras and half-characters — practice these specifically</li>
              <li><span className="check warn">✗</span>Not using remaining time after completing passage for corrections</li>
              <li><span className="check warn">✗</span>Typing too fast and losing accuracy on complex Hindi words</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Application Stage</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Applying for ASI Steno without preparing for shorthand dictation stage</li>
              <li><span className="check warn">✗</span>Not verifying post-specific speed requirements from the BPSSC notification</li>
              <li><span className="check warn">✗</span>Missing PwBD accommodation request at registration — cannot claim later</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 10. Pro Tips */}
      <div className="info-section">
        <h2>💡 Pro Tips for Success</h2>
        <ul className="tips-list">
          <li><span className="tip-num">1</span><strong>Krutidev is essential:</strong> Bihar Police uses Krutidev/Remington layout — practicing on Mangal builds wrong muscle memory and will hurt you on exam day</li>
          <li><span className="tip-num">2</span><strong>ASI Steno is a two-stage skill test:</strong> Shorthand dictation + typing test are separate. Clear the dictation stage first, then type transcription accurately — practice both in sequence</li>
          <li><span className="tip-num">3</span><strong>30 WPM in 10 min = 300 words minimum:</strong> Track your word count at the 5-minute mark — you should have ~150 words by then to stay on pace</li>
          <li><span className="tip-num">4</span><strong>Bihar-specific police vocabulary:</strong> Practice Hindi words like थाना प्रभारी, दारोगा, एसपी, डीएसपी, वारंट, गिरफ्तारी वारंट — these appear in administrative police passages</li>
          <li><span className="tip-num">5</span><strong>Written exam is the merit gate:</strong> Typing is qualifying — your written score decides rank. Balance your preparation time between written and typing practice</li>
          <li><span className="tip-num">6</span><strong>Check BPSSC notification carefully:</strong> Speed requirements may differ between ASI Steno (30 WPM both) and Havildar Clerk — don't assume they're the same</li>
        </ul>
      </div>

      {/* 11. Disclaimer */}
      <div className="info-section">
        <h2>📢 Disclaimer & Latest Notification</h2>
        <div className="disclaimer-box">
          ⚠️ <strong>Always verify with the latest official BPSSC notification before your exam.</strong> Typing
          speed requirements, qualifying criteria, and selection process stages vary between posts (ASI Steno,
          Havildar Clerk, etc.) and recruitment cycles. This page reflects general guidelines based on recent
          BPSSC recruitments (2024–2026) including ASI Steno 2024 notification data. For accurate and current
          information, refer to the official BPSSC website at{' '}
          <a href="https://bpssc.bihar.gov.in" target="_blank" rel="noopener noreferrer">bpssc.bihar.gov.in</a>.
        </div>
      </div>

    </div>
  </div>
);

export default BiharPoliceTest;
