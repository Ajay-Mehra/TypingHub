import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheckCircle,
  faHeadset,
  faQrcode,
  faShieldAlt,
  faTimesCircle
} from '@fortawesome/free-solid-svg-icons';
import '../styles/th-system.css';
import '../styles/th-doc.css';
import './Support.css';

const Support: React.FC = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div id="support-page" className="th-scope th-doc">
      <Helmet>
        <title>Support TypingHub — Optional UPI contribution | TypingHub</title>
        <meta
          name="description"
          content="Optional Razorpay UPI for TypingHub. Tests stay free. This is not an SSC or RRB exam fee, not course checkout, and not an 80G donation."
        />
        <meta
          name="keywords"
          content="Support TypingHub, optional UPI, Razorpay BHIM, typing test donation, SSC typing practice free"
        />
        <link rel="canonical" href="https://typinghub.in/support" />
        <meta property="og:title" content="Support TypingHub — Optional UPI contribution" />
        <meta
          property="og:description"
          content="Optional support via Razorpay UPI. Tests stay free. This is not an SSC or RRB fee."
        />
        <meta property="og:url" content="https://typinghub.in/support" />
        <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="TypingHub" />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Support TypingHub — Optional UPI contribution" />
        <meta
          name="twitter:description"
          content="Optional support via Razorpay UPI. Tests stay free."
        />
      </Helmet>

      <section className="doc-section" aria-labelledby="support-title">
        <h1 id="support-title">Support TypingHub</h1>
        <div className="doc-body">
          <p>
            TypingHub.in is an independent typing practice site for SSC CGL DEST, SSC CHSL,
            RRB NTPC CBTST, police and court papers. This URL is only for people who want to
            send an optional UPI amount to the site. It is not a login wall, not a result page,
            and not a government payment portal.
          </p>
          <p>
            Tests stay free. You can open an{' '}
            <Link to="/exam-wise-test">exam-pattern mock</Link>, finish a{' '}
            <Link to="/typing-test">practice test</Link>, read the evaluation sheet, or download
            a TypingHub certificate without paying on this page. Skipping the QR does not hide
            any mock or lock a score.
          </p>
          <p>
            The Razorpay BHIM UPI QR on this page is optional. In GPay, PhonePe,
            Paytm or BHIM the payee name should show TypingHub via Razorpay. If the name does not
            match, do not pay — write to{' '}
            <a href="mailto:payments@typinghub.in">payments@typinghub.in</a> instead.
          </p>
        </div>
      </section>

      <section className="doc-section support-pay-section" aria-labelledby="support-qr-heading">
        <div className="support-pay">
          <div className="support-qr-col">
            <div className="support-qr-head">
              <span className="th-icon blue" aria-hidden="true">
                <FontAwesomeIcon icon={faQrcode} />
              </span>
              <h2 id="support-qr-heading">Razorpay UPI QR</h2>
            </div>
            <img
              className="support-qr-image"
              src="/images/support-upi-qr.jpg"
              alt="Razorpay UPI QR code to optionally support TypingHub. Tests stay free."
              width={288}
              height={416}
              decoding="async"
            />
            <p className="support-qr-caption">
              Scan, confirm TypingHub via Razorpay, then enter any amount in the app.
            </p>
          </div>

          <div className="support-pay-col">
            <h3 id="support-payee-heading">Payment details</h3>
            <p className="support-pay-lead">
              Match these lines with the UPI screen before you confirm. There is no amount field
              on TypingHub — the app asks for rupees after it reads the QR.
            </p>
            <div className="doc-info-rows">
              <div className="doc-info-row">
                <span className="doc-info-label">Payee</span>
                <span className="doc-info-value">TypingHub</span>
              </div>
              <div className="doc-info-row">
                <span className="doc-info-label">Collected by</span>
                <span className="doc-info-value">Razorpay · BHIM UPI</span>
              </div>
              <div className="doc-info-row">
                <span className="doc-info-label">Amount</span>
                <span className="doc-info-value">You choose in the app</span>
              </div>
              <div className="doc-info-row">
                <span className="doc-info-label">Payments desk</span>
                <a href="mailto:payments@typinghub.in" className="doc-info-value doc-link">payments@typinghub.in</a>
              </div>
            </div>
            <ul className="doc-list">
              <li>
                <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
                <span>Open GPay, PhonePe, Paytm, BHIM or another UPI app and use Scan.</span>
              </li>
              <li>
                <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
                <span>Confirm the payee is TypingHub and the collector is Razorpay.</span>
              </li>
              <li>
                <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
                <span>Type any amount. Keep the Razorpay payment id if you later email the desk.</span>
              </li>
              <li>
                <FontAwesomeIcon icon={faCheckCircle} className="doc-check" aria-hidden="true" />
                <span>Complete the UPI PIN on your phone. TypingHub does not store that PIN.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="doc-section" aria-labelledby="support-free-heading">
        <h2 className="home-section-heading" id="support-free-heading">
          <FontAwesomeIcon icon={faShieldAlt} className="home-section-icon" aria-hidden="true" />
          What stays free
        </h2>
        <div className="doc-body">
          <p>
            Core practice on TypingHub does not depend on this QR. Exam-wise tests, custom
            passages, live sessions when scheduled, and the free certificate attempt remain
            available if you never send this UPI amount. A contribution does
            not add extra WPM, does not change error rules, and does not replace a hall admit card.
          </p>
          <p>
            Optional <Link to="/typing-course">Typing Course</Link> access is a separate Razorpay
            checkout on the course pages. Keyboards listed on TypeGear are affiliate or store
            purchases, not this UPI QR. Course refunds follow the{' '}
            <Link to="/refund-policy">Refund Policy</Link>. Money sent from this page is a
            voluntary contribution, not a course fee, so that policy does not treat it as a
            course refund.
          </p>
        </div>
      </section>

      <section className="doc-section" aria-labelledby="support-not-heading">
        <h2 className="home-section-heading" id="support-not-heading">
          <FontAwesomeIcon icon={faTimesCircle} className="home-section-icon" aria-hidden="true" />
          What this QR is not
        </h2>
        <div className="doc-body">
          <div className="doc-callout is-amber">
            <div className="doc-callout-head">
              <FontAwesomeIcon icon={faTimesCircle} aria-hidden="true" />
              <h4>Not a government or exam fee</h4>
            </div>
            <p>
              TypingHub is not affiliated with SSC, RRB, a High Court, or any Government of India
              body. Paying here does not register you for an official skill test.
            </p>
          </div>
          <p>
            It is also not an 80G donation and does not produce a tax exemption certificate.
            We are an independent practice site — see <Link to="/about-us">About Us</Link> for
            how the mocks are built. If a charge looks wrong, or you meant to buy a course
            instead, use <Link to="/contact-us">Contact Us</Link> or email{' '}
            <a href="mailto:payments@typinghub.in">payments@typinghub.in</a>. Helpdesk replies
            within one working day.
          </p>
        </div>
      </section>

      <p className="support-help">
        <FontAwesomeIcon icon={faHeadset} aria-hidden="true" />
        <span>
          Payment mix-up:{' '}
          <Link to="/contact-us" className="doc-link">Contact Us</Link>
          {' · '}
          <a href="mailto:payments@typinghub.in" className="doc-link">payments@typinghub.in</a>
        </span>
      </p>
    </div>
  );
};

export default Support;
