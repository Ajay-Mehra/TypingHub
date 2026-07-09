import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import './SSCCGLTest.css';

const config = {
  testName: 'AIIMS CRC',
  timeLimit: 600,
  passageCategory: 'AIIMS CRC',
  qualificationCriteria: {
    minWpm: 25,
    minAccuracy: 85
  }
};

const AIIMSCRCTest = () => (
  <div>
    <Helmet>
      <title>AIIMS CRC Typing Test — Free CRE Skill Test Practice | TypingHub</title>
      <meta name="description" content="Practice AIIMS CRC/CRE typing test online for free. English typing for LDC, UDC, DEO and Stenographer posts across all AIIMS campuses. 35 WPM target with medical passage practice." />
      <meta name="keywords" content="AIIMS CRC typing test, AIIMS CRE typing, AIIMS LDC typing, AIIMS DEO typing test, AIIMS exam typing practice, aiimsexams typing test" />
      <link rel="canonical" href="https://typinghub.in/aiims-crc-test" />
      <meta property="og:title" content="AIIMS CRC Typing Test — Free CRE Skill Test Practice | TypingHub" />
      <meta property="og:description" content="Free AIIMS CRC/CRE typing test practice for LDC, UDC, DEO posts across all AIIMS campuses." />
      <meta property="og:url" content="https://typinghub.in/aiims-crc-test" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "AIIMS CRC Typing Test",
        "description": "Free AIIMS Common Recruitment Examination typing skill test practice",
        "url": "https://typinghub.in/aiims-crc-test",
        "isPartOf": { "@type": "WebSite", "url": "https://typinghub.in" }
      })}</script>
    </Helmet>
    <TypingEngine config={config} />

    <div className="ssc-cgl-info">

      {/* 1. Exam Overview */}
      <div className="info-section">
        <h2>📌 AIIMS CRC / CRE Typing Test — Exam Overview</h2>
        <p className="intro-text">
          The <strong>AIIMS Common Recruitment Examination (CRE)</strong> — formerly referred to as CRC
          (Common Recruitment Cell) — is a centralized examination conducted by <strong>AIIMS New Delhi</strong>
          on behalf of multiple AIIMS institutions across India. It recruits candidates for Group B and Group C
          non-faculty posts across 13+ AIIMS campuses through a single Computer-Based Test (CBT).
        </p>
        <p className="intro-text">
          A typing skill test is a mandatory qualifying stage for posts that involve clerical and data entry work —
          such as <strong>LDC (Lower Division Clerk)</strong>, <strong>UDC (Upper Division Clerk)</strong>,
          <strong>DEO (Data Entry Operator)</strong>, and <strong>Stenographer</strong>. The typing test is
          conducted after the written CBT and is qualifying in nature — it does not add to the merit score.
          Passages are in English and include general administrative as well as medical/healthcare content.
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
            <div className="detail-card-sub">Varies by post — LDC: 10 min, DEO: 15 min typically</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">⌨️</div>
            <div className="detail-card-label">Key Depressions</div>
            <div className="detail-card-value">~1750–2625 Keys</div>
            <div className="detail-card-sub">LDC: ~1750 / DEO: ~2625 (similar to SSC CHSL pattern)</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🌐</div>
            <div className="detail-card-label">Language</div>
            <div className="detail-card-value">English (Primary)</div>
            <div className="detail-card-sub">Medical institution — English is the primary medium</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🏆</div>
            <div className="detail-card-label">Nature</div>
            <div className="detail-card-value">Qualifying Only</div>
            <div className="detail-card-sub">No marks — pass/fail; merit from CBT score</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">💻</div>
            <div className="detail-card-label">Mode</div>
            <div className="detail-card-value">Computer-Based</div>
            <div className="detail-card-sub">AIIMS-provided systems at designated exam centers</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">📄</div>
            <div className="detail-card-label">Passage Type</div>
            <div className="detail-card-value">Medical / Admin Text</div>
            <div className="detail-card-sub">Healthcare notices, administrative correspondence</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">📋</div>
            <div className="detail-card-label">Conducting Body</div>
            <div className="detail-card-value">AIIMS New Delhi (CRE)</div>
            <div className="detail-card-sub">Centralized for all AIIMS — aiimsexams.ac.in</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🎯</div>
            <div className="detail-card-label">Post Level</div>
            <div className="detail-card-value">Group B & C</div>
            <div className="detail-card-sub">LDC, UDC, DEO, Steno, JAA, SAA and others</div>
          </div>
        </div>
      </div>

      {/* 3. Posts & Speed Requirements */}
      <div className="info-section">
        <h2>🏛️ Posts Requiring Typing Test & Speed Requirements</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>Post-wise Typing Speed</h3>
            <table className="standards-table">
              <thead>
                <tr>
                  <th>Post</th>
                  <th>English</th>
                  <th>Keystrokes</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>LDC (Lower Division Clerk)</strong></td>
                  <td><span className="badge badge-green">35 WPM</span></td>
                  <td>~10,500 KDPH</td>
                </tr>
                <tr>
                  <td><strong>UDC (Upper Division Clerk)</strong></td>
                  <td><span className="badge badge-green">35 WPM</span></td>
                  <td>~10,500 KDPH</td>
                </tr>
                <tr>
                  <td><strong>DEO (Data Entry Operator)</strong></td>
                  <td><span className="badge badge-yellow">8,000 KDPH</span></td>
                  <td>~2625 in 15 min</td>
                </tr>
                <tr>
                  <td><strong>Stenographer</strong></td>
                  <td><span className="badge badge-blue">Shorthand + Typing</span></td>
                  <td>Dictation + transcription</td>
                </tr>
                <tr>
                  <td><strong>JAA / SAA</strong></td>
                  <td><span className="badge badge-green">35 WPM</span></td>
                  <td>As per notification</td>
                </tr>
              </tbody>
            </table>
            <p style={{ marginTop: '8px', fontSize: '12px', color: 'var(--gov-subtext)' }}>
              ⚠️ Speed requirements follow SSC CHSL/CGL-equivalent standards (35 WPM English / ~10,500 KDPH).
              Verify exact requirements from the specific CRE notification at aiimsexams.ac.in.
            </p>
          </div>
          <div className="inner-card">
            <h3>Selection Process (AIIMS CRE)</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>CBT Stage 1 (Prelims):</strong> Objective MCQ test — General Awareness, Reasoning, English, Computer Knowledge</li>
              <li><span className="tip-num">2</span><strong>CBT Stage 2 (Mains):</strong> Some posts have a separate mains CBT with advanced questions</li>
              <li><span className="tip-num">3</span><strong>Skill/Typing Test:</strong> Computer-based typing test — qualifying in nature for LDC/UDC/DEO posts</li>
              <li><span className="tip-num">4</span><strong>Document Verification:</strong> Original certificates verified after clearing skill test</li>
              <li><span className="tip-num">5</span><strong>Final Merit:</strong> Based on CBT score — typing test is qualifying, not scored</li>
            </ul>
          </div>
        </div>
        <div style={{ marginTop: '10px' }}>
          <div className="inner-card">
            <h3>Posts Covered Under AIIMS CRE</h3>
            <div className="posts-list" style={{ marginTop: '8px' }}>
              {[
                'LDC — Lower Division Clerk',
                'UDC — Upper Division Clerk',
                'DEO — Data Entry Operator',
                'Stenographer Grade C & D',
                'JAA — Junior Administrative Assistant',
                'SAA — Senior Administrative Assistant',
                'Lab Attendant / MTS',
                'Store Keeper',
                'Various Group B technical posts',
              ].map(post => (
                <span key={post} className="post-pill">{post}</span>
              ))}
            </div>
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
              <li><span className="tip-num">1</span>Candidate seated at AIIMS-provided computer terminal</li>
              <li><span className="tip-num">2</span>Login credentials given by invigilator</li>
              <li><span className="tip-num">3</span>Personal details on screen — verify and click <strong>CONFIRM</strong></li>
              <li><span className="tip-num">4</span>English passage displayed — administrative or medical content</li>
              <li><span className="tip-num">5</span>Timer starts — type the passage within allotted time</li>
              <li><span className="tip-num">6</span>Software locks after time is up — no further input</li>
              <li><span className="tip-num">7</span>Net keystrokes and error percentage calculated automatically</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>What Makes AIIMS Typing Passages Unique</h3>
            <ul className="checklist">
              <li><span className="check info">i</span><strong>Medical vocabulary:</strong> Passages may include medical terminology — drug names, procedure names, department names</li>
              <li><span className="check info">i</span><strong>Healthcare admin text:</strong> Hospital circulars, patient record procedures, departmental orders</li>
              <li><span className="check info">i</span><strong>English only:</strong> Unlike UP Police (Hindi primary), AIIMS is English-dominant</li>
              <li><span className="check ok">✓</span>Backspace generally allowed — errors can be corrected during test</li>
              <li><span className="check ok">✓</span>Remaining time after passage completion can be used for corrections</li>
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
            <h3>Medical Vocabulary Practice</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Medical terms are not complex to type:</strong> Most are long but phonetic — practice words like paracetamol, hypertension, cardiology, ophthalmology, radiology</li>
              <li><span className="tip-num">2</span><strong>Hospital admin content:</strong> Type AIIMS circulars, patient admission forms, department notices — freely available on aiims.edu website</li>
              <li><span className="tip-num">3</span><strong>Abbreviations:</strong> AIIMS passages use abbreviations like OPD, ICU, MRI, MBBS, MD, MS — practice these for fast accurate typing</li>
              <li><span className="tip-num">4</span><strong>Accuracy first:</strong> Medical text errors could theoretically affect records — focus on 95%+ accuracy in practice</li>
              <li><span className="tip-num">5</span><strong>Target 40 WPM:</strong> Practice at 40 WPM English for a comfortable buffer above the 35 WPM requirement</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>General Typing Strategy</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Touch typing:</strong> Learn home row — do not look at keyboard, especially for long medical words</li>
              <li><span className="tip-num">2</span><strong>Timed practice sessions:</strong> Use 10–15 minute timed sessions with English passages — general and medical content mix</li>
              <li><span className="tip-num">3</span><strong>Read-ahead technique:</strong> Train eyes to read 2–3 words ahead — helps with long medical terminology</li>
              <li><span className="tip-num">4</span><strong>Capital letters and hyphens:</strong> Medical text uses specific capitalisation (ICU, OPD) and hyphens (anti-inflammatory) — practice these specifically</li>
              <li><span className="tip-num">5</span><strong>CBT is the merit gate:</strong> Typing is qualifying — spend majority of prep time on written CBT subjects</li>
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
              <li><span className="check ok">✓</span>Arrive at least <strong>30 minutes early</strong> — late entry not permitted</li>
              <li><span className="check ok">✓</span>Carry Admit Card, original photo ID (Aadhaar / PAN / Passport), and passport-size photo</li>
              <li><span className="check ok">✓</span>Carry educational and category certificates</li>
              <li><span className="check ok">✓</span>Do light finger stretches before the session</li>
              <li><span className="check warn">✗</span>Do not carry mobile phone, smart watch, or any electronic device</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>During the Test</h3>
            <ul className="checklist">
              <li><span className="check ok">✓</span>Verify personal details carefully before clicking <strong>CONFIRM</strong></li>
              <li><span className="check ok">✓</span>Maintain good posture — back straight, wrists relaxed</li>
              <li><span className="check ok">✓</span>Don't slow down on medical terms — type character by character at steady pace</li>
              <li><span className="check ok">✓</span>Use remaining time to correct errors after completing the passage</li>
              <li><span className="check warn">✗</span>Don't stop to think about the meaning of medical terms — just type what you see</li>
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
            <p>May be exempted from typing with a valid certificate from a competent medical authority. Must be claimed at application stage — not claimable on exam day.</p>
          </div>
          <div className="inner-card">
            <h3>📝 PwBD — Extra Time</h3>
            <p>Candidates eligible for scribe during CBT may receive <strong>additional time</strong> in the typing test. Pre-approval required during the CRE registration process.</p>
          </div>
          <div className="inner-card">
            <h3>👁️ Visually Handicapped</h3>
            <p>Extended time and passage reader provided where applicable. AIIMS being a medical institution follows strict PwBD norms — all accommodations must be pre-approved.</p>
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
              <li><span className="check warn">✗</span>Practicing only with general text — medical passages have different vocabulary density</li>
              <li><span className="check warn">✗</span>Not practicing medical abbreviations and capitalized terms (OPD, ICU, MBBS)</li>
              <li><span className="check warn">✗</span>Spending too much time on typing and neglecting CBT preparation</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>During Test</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Slowing down when encountering unfamiliar medical terms — just type characters</li>
              <li><span className="check warn">✗</span>Not using remaining time to check and correct errors</li>
              <li><span className="check warn">✗</span>Over-correcting minor errors mid-passage instead of continuing forward</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Application Stage</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Not checking whether your specific post requires typing test</li>
              <li><span className="check warn">✗</span>Missing PwBD accommodation request during registration</li>
              <li><span className="check warn">✗</span>Applying without meeting the educational qualification for the specific post</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 10. Pro Tips */}
      <div className="info-section">
        <h2>💡 Pro Tips for Success</h2>
        <ul className="tips-list">
          <li><span className="tip-num">1</span><strong>Medical terms are just long English words:</strong> Don't be intimidated — "hypertension", "ophthalmology", "paediatrics" are regular phonetic words. Practice typing them 10–15 times each and they become automatic</li>
          <li><span className="tip-num">2</span><strong>Use AIIMS website for practice content:</strong> Download notices, circulars, and press releases from aiims.edu — these closely match the style and vocabulary of actual CRE passages</li>
          <li><span className="tip-num">3</span><strong>CBT is the merit decider:</strong> Typing is qualifying only — your final rank depends entirely on CBT score. Balance preparation time accordingly (80% written, 20% typing)</li>
          <li><span className="tip-num">4</span><strong>35 WPM in 10 min = 350 words minimum:</strong> At the 5-minute mark, you should have typed ~175 words. Track this in practice to ensure you are on pace</li>
          <li><span className="tip-num">5</span><strong>Capitalisation drill:</strong> AIIMS passages have department names and post abbreviations in capitals — do a 5-minute daily drill on typing capital letter sequences smoothly</li>
          <li><span className="tip-num">6</span><strong>CRE covers 13+ AIIMS campuses:</strong> One exam, multiple AIIMS locations — a single good performance can qualify you for posts at AIIMS Delhi, Jodhpur, Bhopal, Bhubaneswar, Rishikesh, and more</li>
        </ul>
      </div>

      {/* 11. Disclaimer */}
      <div className="info-section">
        <h2>📢 Disclaimer & Latest Notification</h2>
        <div className="disclaimer-box">
          ⚠️ <strong>Always verify with the latest official AIIMS CRE notification before your exam.</strong> Speed
          requirements, post eligibility, and selection stages vary between CRE cycles. This page reflects general
          guidelines based on recent AIIMS CRE patterns (CRE-3 / CRE-4, 2024–2025). Not all AIIMS CRE posts
          require a typing test — check your specific post carefully. For accurate and current information,
          refer to the official AIIMS examination portal at{' '}
          <a href="https://aiimsexams.ac.in" target="_blank" rel="noopener noreferrer">aiimsexams.ac.in</a>.
        </div>
      </div>

    </div>
  </div>
);

export default AIIMSCRCTest;
