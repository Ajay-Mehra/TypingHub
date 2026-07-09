import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import './SSCCGLTest.css';

const config = {
  testName: 'SSC CGL',
  timeLimit: 600,
  passageCategory: 'SSC CGL',
  qualificationCriteria: {
    minWpm: 25,
    minAccuracy: 85
  }
};

const SSCCGLTest = () => (
  <div>
    <Helmet>
      <title>SSC CGL Typing Test — Free DEST Practice | TypingHub</title>
      <meta name="description" content="Practice SSC CGL DEST typing test online for free. Real exam pattern, 15-minute timed test, English typing with speed and accuracy tracking. Prepare for Tax Assistant and other SSC CGL posts." />
      <meta name="keywords" content="SSC CGL typing test, DEST practice, SSC CGL DEST online, free typing test SSC, Tax Assistant typing, SSC CGL typing speed" />
      <link rel="canonical" href="https://typinghub.in/ssc-cgl-test" />
      <meta property="og:title" content="SSC CGL Typing Test — Free DEST Practice | TypingHub" />
      <meta property="og:description" content="Practice SSC CGL DEST typing test online for free. Real exam pattern with 15-minute timed sessions." />
      <meta property="og:url" content="https://typinghub.in/ssc-cgl-test" />
      <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="TypingHub" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content="SSC CGL Typing Test — Free DEST Practice | TypingHub" />
      <meta name="twitter:description" content="Practice SSC CGL DEST typing test online for free. Real exam pattern, 15-minute timed test, English typing with speed and accuracy tracking." />
      <meta name="twitter:image" content="https://typinghub.in/images/Main_LOGO.webp" />
      <meta name="twitter:site" content="@typinghub" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "SSC CGL Typing Test",
        "description": "Free SSC CGL DEST typing practice with real exam pattern",
        "url": "https://typinghub.in/ssc-cgl-test",
        "isPartOf": { "@type": "WebSite", "url": "https://typinghub.in" }
      })}</script>
    </Helmet>
    <TypingEngine config={config} />

    <div className="ssc-cgl-info">

      {/* 1. Exam Overview */}
      <div className="info-section">
        <h2>📌 SSC CGL DEST — Exam Overview</h2>
        <p className="intro-text">
          The <strong>Data Entry Speed Test (DEST)</strong> is a skill-based qualifying round conducted as part of
          SSC CGL Tier-2 (Paper-I, Module-II, Section-III). It does not carry any marks — candidates must simply
          qualify it to proceed to final selection. The test measures typing speed and accuracy on SSC-provided computers
          using official software.
        </p>
        <p className="intro-text">
          DEST is mandatory for posts such as <strong>Tax Assistant</strong> (CBDT & CBIC) and certain other Group-C
          positions. Posts like Assistant Section Officer (ASO) require a separate Computer Proficiency Test (CPT),
          not DEST.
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
            <div className="detail-card-sub">Fixed — no extension for general candidates</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">⌨️</div>
            <div className="detail-card-label">Key Depressions</div>
            <div className="detail-card-value">~2000 Keys</div>
            <div className="detail-card-sub">Approx. 8000 KDPH (key depressions per hour)</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🌐</div>
            <div className="detail-card-label">Language</div>
            <div className="detail-card-value">English</div>
            <div className="detail-card-sub">Passage provided in English only</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🏆</div>
            <div className="detail-card-label">Nature</div>
            <div className="detail-card-value">Qualifying Only</div>
            <div className="detail-card-sub">No marks awarded — pass/fail basis</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">💻</div>
            <div className="detail-card-label">Equipment</div>
            <div className="detail-card-value">SSC Computers</div>
            <div className="detail-card-sub">Commission-provided systems only</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">📄</div>
            <div className="detail-card-label">Passage Type</div>
            <div className="detail-card-value">Printed Passage</div>
            <div className="detail-card-sub">Typed from a given printed English passage</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">🖊️</div>
            <div className="detail-card-label">Typing Mode</div>
            <div className="detail-card-value">Touch Typing</div>
            <div className="detail-card-sub">All fingers recommended — no specific requirement</div>
          </div>
          <div className="detail-card">
            <div className="detail-card-icon">⚙️</div>
            <div className="detail-card-label">Software</div>
            <div className="detail-card-value">SSC Official Software</div>
            <div className="detail-card-sub">NIC-developed custom application</div>
          </div>
        </div>
      </div>

      {/* 3. Eligible Posts */}
      <div className="info-section">
        <h2>🏛️ Posts Requiring DEST</h2>
        <p>The following posts under SSC CGL require clearing the DEST:</p>
        <div className="posts-list">
          {[
            'Tax Assistant — CBDT',
            'Tax Assistant — CBIC',
            'Sub-Inspector — Central Bureau of Narcotics',
            'Junior Statistical Officer (JSO)',
            'Statistical Investigator Gr. II',
            'Compiler — RGI',
            'Junior Accountant',
          ].map(post => (
            <span key={post} className="post-pill">{post}</span>
          ))}
        </div>
        <p style={{ marginTop: '10px', fontSize: '13px', color: 'var(--gov-subtext)' }}>
          ℹ️ Posts requiring CPT (not DEST): ASO in CSS, MEA, SFIO, AFHQ, IB, Intelligence Bureau, etc.
        </p>
      </div>

      {/* 4. Qualifying Standards */}
      <div className="info-section">
        <h2>🎯 Eligibility & Qualifying Standards</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>Category-wise Error Allowance</h3>
            <table className="standards-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Max Errors Allowed</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>UR (Unreserved)</strong></td>
                  <td>Up to 20% of key depressions</td>
                  <td><span className="badge badge-green">~400 errors</span></td>
                </tr>
                <tr>
                  <td><strong>OBC / EWS</strong></td>
                  <td>Up to 25% of key depressions</td>
                  <td><span className="badge badge-yellow">~500 errors</span></td>
                </tr>
                <tr>
                  <td><strong>SC / ST</strong></td>
                  <td>Up to 30% of key depressions</td>
                  <td><span className="badge badge-red">~600 errors</span></td>
                </tr>
                <tr>
                  <td><strong>PwBD (OH)</strong></td>
                  <td>Up to 30% of key depressions</td>
                  <td><span className="badge badge-blue">+5 min extra</span></td>
                </tr>
              </tbody>
            </table>
            <p style={{ marginTop: '8px', fontSize: '12px', color: 'var(--gov-subtext)' }}>
              ⚠️ Error % is calculated on total key depressions in the passage (~2000). Standards may vary
              based on total qualified candidates and available vacancies.
            </p>
          </div>
          <div className="inner-card">
            <h3>Important Qualifying Notes</h3>
            <ul className="checklist">
              <li><span className="check ok">✓</span> Qualifying standards are set based on overall candidate performance and vacancy count</li>
              <li><span className="check ok">✓</span> Standards will not be set below SSC's minimum prescribed error limits</li>
              <li><span className="check ok">✓</span> Candidates can use remaining time to correct errors — no need to retype</li>
              <li><span className="check ok">✓</span> Only net key depressions (correct) are counted for qualifying</li>
              <li><span className="check warn">✗</span> Marks are NOT awarded — it is purely qualifying in nature</li>
              <li><span className="check warn">✗</span> Candidates who do not appear for DEST will be disqualified</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 5. Test Pattern */}
      <div className="info-section">
        <h2>🖥️ Test Pattern — How DEST is Conducted</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>Step-by-Step Process</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span>Candidate is seated at an SSC-provided computer terminal</li>
              <li><span className="tip-num">2</span>Login credentials are provided by invigilator</li>
              <li><span className="tip-num">3</span>Personal details shown on screen — candidate must verify and click <strong>CONFIRM</strong></li>
              <li><span className="tip-num">4</span>A printed English passage (~2000 key depressions) is provided</li>
              <li><span className="tip-num">5</span>Timer starts — candidate types the passage within 15 minutes</li>
              <li><span className="tip-num">6</span>After 15 minutes, the software auto-locks — no further input accepted</li>
              <li><span className="tip-num">7</span>System calculates net key depressions and error percentage automatically</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Software & Error Handling</h3>
            <ul className="checklist">
              <li><span className="check info">i</span>SSC uses NIC-developed proprietary software — similar to but not identical to standard typing software</li>
              <li><span className="check ok">✓</span>Backspace and delete keys are allowed to correct errors</li>
              <li><span className="check ok">✓</span>After completing the passage, remaining time can be used for corrections</li>
              <li><span className="check warn">✗</span>Candidates cannot go back and retype passages from scratch once completed</li>
              <li><span className="check info">i</span>Both typed text and errors are recorded by the software automatically</li>
              <li><span className="check info">i</span>Result is declared as Qualified / Not Qualified on the spot or within hours</li>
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
              <li><span className="check ok">✓</span>Using Backspace / Delete to correct mistakes during the test</li>
              <li><span className="check ok">✓</span>Using remaining time after completing the passage for error correction</li>
              <li><span className="check ok">✓</span>Requesting invigilator help for login or technical issues</li>
              <li><span className="check ok">✓</span>Requesting PwBD accommodations (scribe / extra time) if pre-approved</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>❌ What is NOT Allowed</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Using personal laptops, keyboards, or external devices</li>
              <li><span className="check warn">✗</span>Switching keyboard layout or using special software</li>
              <li><span className="check warn">✗</span>Talking or communicating with other candidates during the test</li>
              <li><span className="check warn">✗</span>Using mobile phones or electronic devices in the test hall</li>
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
              <li><span className="tip-num">1</span><strong>Accuracy first:</strong> Aim for less than 5% errors before trying to increase speed</li>
              <li><span className="tip-num">2</span><strong>Daily practice:</strong> 30–45 min daily is more effective than occasional long sessions</li>
              <li><span className="tip-num">3</span><strong>Touch typing:</strong> Learn home row position and avoid looking at the keyboard</li>
              <li><span className="tip-num">4</span><strong>Target speed:</strong> Aim for 35–40 WPM for comfortable qualification</li>
              <li><span className="tip-num">5</span><strong>Mock tests:</strong> Practice full 15-minute timed sessions regularly</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Content & Keyboard Tips</h3>
            <ul className="tips-list">
              <li><span className="tip-num">1</span><strong>Read ahead:</strong> Train your eyes to read 1–2 words ahead while typing</li>
              <li><span className="tip-num">2</span><strong>Special characters:</strong> Practice commas, full stops, apostrophes, and capital letters</li>
              <li><span className="tip-num">3</span><strong>Rhythm:</strong> Maintain a steady typing rhythm — avoid bursts followed by pauses</li>
              <li><span className="tip-num">4</span><strong>Familiar content:</strong> Practice with government-style passages — similar to actual DEST content</li>
              <li><span className="tip-num">5</span><strong>Error correction:</strong> Practice using Backspace efficiently without breaking rhythm</li>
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
              <li><span className="check ok">✓</span>Arrive at least <strong>30 minutes early</strong> — late entry may not be permitted</li>
              <li><span className="check ok">✓</span>Carry Admit Card, original photo ID (Aadhaar / PAN / Passport), and recent passport photo</li>
              <li><span className="check ok">✓</span>Carry all relevant disability / category certificates if applicable</li>
              <li><span className="check ok">✓</span>Do light finger warm-up exercises before entering the hall</li>
              <li><span className="check warn">✗</span>Do not carry mobile phones, smart watches, or electronic gadgets</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>During the Test</h3>
            <ul className="checklist">
              <li><span className="check ok">✓</span>Verify your personal details on screen carefully before clicking <strong>CONFIRM</strong></li>
              <li><span className="check ok">✓</span>Maintain proper posture — feet flat, back straight, wrists relaxed</li>
              <li><span className="check ok">✓</span>Type continuously — use remaining time to fix errors after completing the passage</li>
              <li><span className="check ok">✓</span>Do not panic if you make errors — stay focused on rhythm and accuracy</li>
              <li><span className="check warn">✗</span>Do not retype the entire passage — it wastes time unnecessarily</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 9. PWD / Special Accommodations */}
      <div className="info-section">
        <h2>♿ PWD & Special Accommodations</h2>
        <div className="two-col">
          <div className="inner-card">
            <h3>Orthopedically Handicapped (OH)</h3>
            <p>Candidates with orthopedic disability may be <strong>exempt from DEST</strong> if they submit a certificate
              (Annexure-XV) from a competent medical authority confirming physical incapacity to type.</p>
            <p>Exemption must be claimed during the application process. Commission will verify the certificate
              before granting exemption.</p>
          </div>
          <div className="inner-card">
            <h3>Other PwBD Categories</h3>
            <ul className="checklist">
              <li><span className="check info">i</span><strong>Extra time:</strong> PwBD candidates eligible for scribe get <strong>5 additional minutes</strong> in DEST</li>
              <li><span className="check info">i</span><strong>Passage readers:</strong> VH candidates who used scribes in written exam will be provided passage readers during DEST</li>
              <li><span className="check info">i</span><strong>Error limit:</strong> PwBD (OH) candidates get up to 30% error allowance regardless of category</li>
              <li><span className="check ok">✓</span>All PwBD accommodations must be pre-approved during the application stage</li>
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
              <li><span className="check warn">✗</span>Practicing only for speed without focusing on accuracy</li>
              <li><span className="check warn">✗</span>Looking at keyboard instead of screen/passage</li>
              <li><span className="check warn">✗</span>Skipping special characters (commas, apostrophes) during practice</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>During Test</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Spending too much time correcting minor errors mid-way</li>
              <li><span className="check warn">✗</span>Retyping completed portions unnecessarily</li>
              <li><span className="check warn">✗</span>Not confirming personal details before test begins</li>
            </ul>
          </div>
          <div className="inner-card">
            <h3>Mindset Mistakes</h3>
            <ul className="checklist">
              <li><span className="check warn">✗</span>Panicking after making initial errors — composure is key</li>
              <li><span className="check warn">✗</span>Not practicing on similar software before exam day</li>
              <li><span className="check warn">✗</span>Underestimating the importance of posture and hand position</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 11. Pro Tips */}
      <div className="info-section">
        <h2>💡 Pro Tips for Success</h2>
        <ul className="tips-list">
          <li><span className="tip-num">1</span><strong>Simulate exam conditions:</strong> Practice with 15-min timed tests using similar software — don't just do short drills</li>
          <li><span className="tip-num">2</span><strong>Error budget:</strong> At 2000 key depressions, UR candidates can afford ~400 errors. Know your budget and type confidently</li>
          <li><span className="tip-num">3</span><strong>Correction strategy:</strong> Fix only obvious large errors mid-passage — correct the rest at the end with remaining time</li>
          <li><span className="tip-num">4</span><strong>Consistent WPM target:</strong> Achieving 35–40 WPM consistently is better than peaking at 50 WPM with many errors</li>
          <li><span className="tip-num">5</span><strong>Know the passage type:</strong> DEST passages are formal English government content — practice with government notifications, policy documents, and official letters</li>
          <li><span className="tip-num">6</span><strong>Start slow, finish strong:</strong> Build rhythm in the first 2–3 minutes, then maintain steady pace through the remaining 12 minutes</li>
        </ul>
      </div>

      {/* 12. Disclaimer */}
      <div className="info-section">
        <h2>📢 Disclaimer & Latest Notification</h2>
        <div className="disclaimer-box">
          ⚠️ <strong>Always verify with the latest official SSC notification before your exam.</strong> Exam patterns,
          qualifying standards, eligible posts, and error allowances are subject to change with each recruitment cycle.
          This page provides general guidance based on recent SSC CGL cycles (2023–2025) and may not reflect the most
          current rules. Refer to the official SSC website at{' '}
          <a href="https://ssc.gov.in" target="_blank" rel="noopener noreferrer">ssc.gov.in</a>{' '}
          for the latest notifications, admit cards, and result updates.
        </div>
      </div>

    </div>
  </div>
);

export default SSCCGLTest;
