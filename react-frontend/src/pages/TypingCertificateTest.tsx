import React from 'react';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';

const TypingCertificateTest = () => {
  const config = {
    testName: "Typing Certificate Test",
    timeLimit: 600, // 10 minutes for certificate test
    passageCategory: "Certificate Test",
    qualificationCriteria: {
      minWpm: 20,
      minAccuracy: 75
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', padding: '0 0 40px 0' }}>
      <Helmet>
        <title>Typing Certificate Test — Get Certified Online | TypingHub</title>
        <meta name="description" content="Take the official TypingHub typing certificate test online. 10-minute timed typing exam with standardized speed and accuracy tracking. Get verified certificate." />
        <link rel="canonical" href="https://typinghub.in/typing-certificate-test" />
        <meta property="og:title" content="Typing Certificate Test — Get Certified Online | TypingHub" />
        <meta property="og:description" content="Take the official TypingHub typing certificate test online. 10-minute timed typing exam with standardized speed and accuracy tracking." />
        <meta property="og:url" content="https://typinghub.in/typing-certificate-test" />
        <meta name="twitter:card" content="summary" />
      </Helmet>
      
      <TypingEngine config={config} hideDurationSelector={true} />
      
      {/* Guidelines & Information Section */}
      <div style={{ maxWidth: '1200px', margin: '30px auto 40px auto', padding: '0 20px', boxSizing: 'border-box', width: '100%' }}>
        <div style={{
          background: 'rgba(255, 255, 255, 0.98)',
          border: '1px solid rgba(203, 213, 225, 0.95)',
          borderRadius: '8px',
          padding: '20px clamp(14px, 2.8vw, 22px)',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
          boxSizing: 'border-box',
          width: '100%',
          textAlign: 'left'
        }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#1e293b', marginBottom: '14px', borderBottom: '2px solid #1976d2', paddingBottom: '8px', marginTop: 0, textAlign: 'center' }}>
            Typing Certification Rules &amp; Examination Protocol
          </h2>
          <p style={{ fontSize: '14px', lineHeight: '1.6', color: '#475569', marginBottom: '16px' }}>
            Welcome to the TypingHub Certification Portal. This official 10-minute timed typing test measures your touch typing speed (WPM) and accuracy parameters based on international assessment standards. Successful completion awards a verifiable digital certificate containing a unique QR verification code.
          </p>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: '20px 0 10px 0' }}>Certification Criteria</h3>
          <ul style={{ paddingLeft: '20px', color: '#475569', lineHeight: '1.6', fontSize: '14px', margin: '0 0 16px 0' }}>
            <li style={{ marginBottom: '8px' }}>
              <strong>Duration:</strong> The test runs for exactly 10 minutes (600 seconds) to ensure speed stability is measured accurately over a standard exam duration.
            </li>
            <li style={{ marginBottom: '8px' }}>
              <strong>Minimum Requirements:</strong> To qualify for a certificate, you must achieve a minimum speed of <strong>20 WPM</strong> with an accuracy threshold of at least <strong>75%</strong>.
            </li>
            <li style={{ marginBottom: '8px' }}>
              <strong>Caret Placement &amp; Corrections:</strong> The backspace key is fully enabled, allowing you to edit mistakes. However, correcting errors consumes valuable seconds, which impacts your overall net speed.
            </li>
          </ul>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: '20px 0 10px 0' }}>Verification and Anti-Cheating</h3>
          <p style={{ fontSize: '14px', lineHeight: '1.6', color: '#475569', margin: 0 }}>
            Our system logs keystroke telemetry to prevent copy-paste inputs and automated scripts. Upon qualifying, you must verify your identity. Your certificate can be authenticated by employers or institutes globally via our public verification lookup route using the certificate ID or QR code.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TypingCertificateTest;