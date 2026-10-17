import React from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faShieldAlt, faDesktop, faChartLine, faCertificate, faRocket, faCheck,
  faTasks, faQuestionCircle, faBell
} from '@fortawesome/free-solid-svg-icons';
import SectionHead from './SectionHead';
import FaqList from './FaqList';
import { trackEvent } from '../../utils/analytics';
import {
  ALL_ACCESS_COURSE_ID,
  COMPLETE_COURSE_ID,
  discountPercent,
  formatAccessPeriod,
  formatPeriodRangeSuffix,
  formatPeriodSuffix,
  getCatalogPrice,
  summarizeExamPlans,
  validityFaqCopy
} from '../../utils/coursePlans';

/**
 * Course sections shared by the Typing Course page and the user dashboard:
 * why-choose, pricing, plan comparison, FAQ and community. Both pages render
 * these so their prices, claims and copy cannot drift apart. Styles live in
 * pages/TypingCourseLanding.css under `.typing-course-landing`.
 */

/** Live catalog prices and validity for the three plan cards. */
export const usePlanPricing = (courses: any[]) => {
  const examPlan = summarizeExamPlans(courses);
  const completePlan = courses.find((course) => course.id === COMPLETE_COURSE_ID);
  const allAccessPlan = courses.find((course) => course.id === ALL_ACCESS_COURSE_ID);
  return {
    examPlan,
    completePlan,
    allAccessPlan,
    completePrice: completePlan ? getCatalogPrice(completePlan) : 199,
    completeOriginal: Number(completePlan?.originalPrice || 599),
    completeMonths: Number(completePlan?.validityMonths || 12),
    allAccessPrice: allAccessPlan ? getCatalogPrice(allAccessPlan) : 299,
    allAccessOriginal: Number(allAccessPlan?.originalPrice || 899),
    allAccessMonths: Number(allAccessPlan?.validityMonths || 12)
  };
};

export type PlanPricing = ReturnType<typeof usePlanPricing>;

export const buildCourseFaqs = ({ examPlan, completePlan, allAccessPlan }: PlanPricing) => [
  { topic: 'Validity', q: 'Course validity kitni hai?', a: validityFaqCopy(examPlan, completePlan, allAccessPlan) },
  { topic: 'Mock Tests', q: 'Mock tests kitne hain?', a: 'Har exam course ke apne premium passages hain, us exam ki length aur us exam ki bhasha mein: English test wale exam mein English, Hindi test wale mein Hindi, dono wale mein dono. Har course page par exact ginti likhi hai. Dashboard par jo list hai wahi live set hai.' },
  { topic: 'Mobile', q: 'Kya phone par practice ho sakti hai?', a: 'Alag app nahi hai; TypingHub browser mein chalta hai, phone aur tablet par bhi. Asli exam full-size keyboard par hota hai, isliye USB ya OTG keyboard lagakar practice karein.' },
  { topic: 'Payment', q: 'Payment options kya hain?', a: 'Aap UPI (GPay, PhonePe, Paytm), Credit Card, Debit Card ya Net Banking se secure payment kar sakte hain.' },
  { topic: 'Target Speed', q: 'Speed target kitna hai?', a: 'Speed target aapke notice pe depend karta hai (jaise CHSL 35/30 WPM, CGL DEST 2,000 key depressions / 15 min). Hum guarantee nahi dete — practice aur us exam ke rules matter karte hain.' },
  { topic: 'Certificate', q: 'Certificate kaise milta hai?', a: 'Complete Typing Course mein Level 30 (30 WPM, 95% accuracy, server par score) pass karne par downloadable PDF certificate milta hai, unique verification QR code ke saath. Ye TypingHub certificate hai, government certificate nahi.' },
];

/** Prefix keeps heading ids unique per page (`tcl` on the Typing Course page). */
interface SectionProps { idPrefix: string }

export const WhyChooseSection: React.FC<SectionProps> = ({ idPrefix }) => (
  <section className="why-typinghub-section th-scope" style={{ marginTop: '16px' }}>
    <SectionHead id={`${idPrefix}-why-heading`} icon={faShieldAlt} title="Why Choose Our Courses?" sub="What each paid course adds on top of the free mocks on the site." badge="4 Reasons" />

    <div className="why-grid-container">
      <div className="th-card th-feature-card why-feature-pill-card blue">
        <div className="th-icon blue"><FontAwesomeIcon icon={faDesktop} aria-hidden="true" /></div>
        <span className="th-pill">Exam Software</span>
        <h3>Real Exam Interface</h3>
        <p>Practise timed typing with exam-specific settings for SSC, RRB, court, police and state government recruitment.</p>
      </div>
      <div className="th-card th-feature-card why-feature-pill-card green">
        <div className="th-icon green"><FontAwesomeIcon icon={faChartLine} aria-hidden="true" /></div>
        <span className="th-pill">Analytics</span>
        <h3>Progress Tracking</h3>
        <p>Gross and Net WPM and accuracy after every attempt; the Complete Typing Course also shows your weakest keys on a heatmap, so you know what to drill next.</p>
      </div>
      <div className="th-card th-feature-card why-feature-pill-card orange">
        <div className="th-icon orange"><FontAwesomeIcon icon={faCertificate} aria-hidden="true" /></div>
        <span className="th-pill">Certificate</span>
        <h3>Verified Certificate</h3>
        <p>Record your TypingHub results on a certificate with a verification QR code. This is not a government-issued credential.</p>
      </div>
      <div className="th-card th-feature-card why-feature-pill-card purple">
        <div className="th-icon purple"><FontAwesomeIcon icon={faShieldAlt} aria-hidden="true" /></div>
        <span className="th-pill">7-Day Window</span>
        <h3>7-Day Money Back</h3>
        <p>Eligible course purchases can get a full refund within 7 days. Read the refund policy for conditions and exclusions.</p>
      </div>
    </div>
  </section>
);

interface PricingSectionProps extends SectionProps {
  pricing: PlanPricing;
  isCoursePurchased: (courseId: string) => boolean;
  /** 'individual-exam', COMPLETE_COURSE_ID or ALL_ACCESS_COURSE_ID. */
  onPlanPurchase: (planId: string) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ idPrefix, pricing, isCoursePurchased, onPlanPurchase }) => {
  const {
    examPlan, completePrice, completeOriginal, completeMonths,
    allAccessPrice, allAccessOriginal, allAccessMonths
  } = pricing;
  const sectionRef = React.useRef<HTMLElement>(null);
  const viewedRef = React.useRef(false);
  // view_item for the three plans once the cards are actually on screen and
  // the live catalog has loaded (never the fallback prices).
  const catalogReady = !!(pricing.completePlan && pricing.allAccessPlan);
  const completeName = String(pricing.completePlan?.title || 'Complete Typing Course');
  const allAccessName = String(pricing.allAccessPlan?.title || 'All Courses Access');
  React.useEffect(() => {
    const node = sectionRef.current;
    if (!node || !catalogReady || viewedRef.current) return undefined;
    const send = () => {
      if (viewedRef.current) return;
      viewedRef.current = true;
      trackEvent('view_item', {
        currency: 'INR',
        value: examPlan.minPrice,
        item_list_name: 'Pricing plans',
        items: [
          { item_id: 'individual-exam', item_name: 'Individual Exam Plan', price: examPlan.minPrice, quantity: 1 },
          { item_id: COMPLETE_COURSE_ID, item_name: completeName, price: completePrice, quantity: 1 },
          { item_id: ALL_ACCESS_COURSE_ID, item_name: allAccessName, price: allAccessPrice, quantity: 1 }
        ]
      });
    };
    if (typeof IntersectionObserver !== 'function') { send(); return undefined; }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        send();
      }
    }, { threshold: 0.3 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [catalogReady, examPlan.minPrice, completePrice, allAccessPrice, completeName, allAccessName]);
  return (
    <section ref={sectionRef} className="resources-section-clean" style={{ marginTop: '16px' }}>
      <SectionHead id={`${idPrefix}-pricing-heading`} icon={faRocket} title="Simple Pricing / मूल्य" sub="Pick one exam, the Complete Typing Course, or everything together." badge="3 Plans" />

      <div className="tcl-pricing-cards" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', width: '100%' }}>
        {/* Plan 1: Individual Exam Mock Course */}
        <div className="tcl-pricing-card">
          {examPlan.samePrice && examPlan.minOriginal > examPlan.minPrice && (
            <span className="tcl-pricing-discount-badge">Save {discountPercent(examPlan.minOriginal, examPlan.minPrice)}%</span>
          )}
          <div className="tcl-plan-header">
            <span className="faq-pill" style={{ marginBottom: '6px' }}>SINGLE EXAM</span>
            <h3>Individual Exam Plan</h3>
            <p className="tcl-plan-desc">Targeted practice for one selected government exam course</p>
          </div>
          <div className="tcl-price-display">
            {/* Always one M.R.P. line, so the feature lists of all three cards start level. */}
            <span className="tcl-mrp">M.R.P. {examPlan.sameOriginal ? '' : 'from '}<span>₹{examPlan.minOriginal}</span></span>
            <div className="tcl-price-row">
              {!examPlan.samePrice && <span className="tcl-period" style={{ marginRight: '6px' }}>from</span>}
              <span className="tcl-currency">₹</span>
              <span className="tcl-amount">{examPlan.minPrice}</span>
              <span className="tcl-period">{formatPeriodRangeSuffix(examPlan.minMonths, examPlan.maxMonths)}</span>
            </div>
            <span className="tcl-savings">
              {examPlan.samePrice
                ? `You Save ₹${examPlan.minOriginal - examPlan.minPrice}!`
                : 'Prices vary by exam'}
            </span>
          </div>
          <ul className="tcl-plan-features">
            <li><FontAwesomeIcon icon={faCheck} /> 1 Specific Exam Course (SSC / RRB / Court / Police)</li>
            <li><FontAwesomeIcon icon={faCheck} /> Exam-length premium passages in the exam's own language (count on each course page)</li>
            <li><FontAwesomeIcon icon={faCheck} /> Detailed Speed &amp; Accuracy Diagnostic Reports</li>
            <li><FontAwesomeIcon icon={faCheck} /> {examPlan.sameMonths
              ? `${formatAccessPeriod(examPlan.minMonths)} access to chosen course`
              : `${examPlan.minMonths}–${examPlan.maxMonths} months access, depending on exam`}</li>
          </ul>
          <button type="button" className="tcl-btn btn-outline" onClick={() => onPlanPurchase('individual-exam')}>
            Enroll Now
          </button>
        </div>

        {/* Plan 2: Complete Typing Course - Popular */}
        <div className="tcl-pricing-card tcl-popular">
          <div className="tcl-popular-badge">⭐ BEST VALUE</div>
          {completeOriginal > completePrice && (
            <span className="tcl-pricing-discount-badge bg-orange">Save {discountPercent(completeOriginal, completePrice)}%</span>
          )}
          <div className="tcl-plan-header">
            <span className="faq-pill" style={{ marginBottom: '6px' }}>TYPING COURSE</span>
            <h3>Complete Typing Course</h3>
            <p className="tcl-plan-desc">Full access to the 30-level interactive typing lessons, plus two Hindi tracks</p>
          </div>
          <div className="tcl-price-display">
            <span className="tcl-mrp">M.R.P. <span>₹{completeOriginal}</span></span>
            <div className="tcl-price-row">
              <span className="tcl-currency">₹</span>
              <span className="tcl-amount">{completePrice}</span>
              <span className="tcl-period">{formatPeriodSuffix(completeMonths)}</span>
            </div>
            {completeOriginal > completePrice && (
              <span className="tcl-savings">You Save ₹{completeOriginal - completePrice}!</span>
            )}
          </div>
          <ul className="tcl-plan-features">
            <li><FontAwesomeIcon icon={faCheck} /> 30 English levels, home row to a full exam mock</li>
            <li><FontAwesomeIcon icon={faCheck} /> Hindi tracks: Remington GAIL / Kruti Dev and Inscript</li>
            <li><FontAwesomeIcon icon={faCheck} /> Accuracy-first stars and weak-key practice</li>
            <li><FontAwesomeIcon icon={faCheck} /> TypingHub certificate with QR verification</li>
            <li><FontAwesomeIcon icon={faCheck} /> {formatAccessPeriod(completeMonths)} unlimited access to course</li>
          </ul>
          {/* Checkout opens only at the live catalog price, never the fallback above. */}
          <button type="button" className="tcl-btn btn-primary" onClick={() => onPlanPurchase(COMPLETE_COURSE_ID)} disabled={!pricing.completePlan}>
            {isCoursePurchased(COMPLETE_COURSE_ID) ? 'Go to Course' : 'Start Learning Now'}
          </button>
        </div>

        {/* Plan 3: All Courses Access Pass */}
        <div className="tcl-pricing-card" style={{ border: '2px solid #8e24aa' }}>
          {allAccessOriginal > allAccessPrice && (
            <span className="tcl-pricing-discount-badge" style={{ backgroundColor: '#8e24aa' }}>Save {discountPercent(allAccessOriginal, allAccessPrice)}%</span>
          )}
          <div className="tcl-plan-header">
            <span className="faq-pill" style={{ marginBottom: '6px', backgroundColor: '#faf5ff', color: '#8e24aa', border: '1px solid #e9d5ff' }}>ULTIMATE PASS</span>
            <h3>All Courses Access Pass</h3>
            <p className="tcl-plan-desc">Ultimate premium pass to access everything on TypingHub</p>
          </div>
          <div className="tcl-price-display">
            <span className="tcl-mrp">M.R.P. <span>₹{allAccessOriginal}</span></span>
            <div className="tcl-price-row">
              <span className="tcl-currency">₹</span>
              <span className="tcl-amount">{allAccessPrice}</span>
              <span className="tcl-period">{formatPeriodSuffix(allAccessMonths)}</span>
            </div>
            {allAccessOriginal > allAccessPrice && (
              <span className="tcl-savings" style={{ color: '#8e24aa' }}>You Save ₹{allAccessOriginal - allAccessPrice}!</span>
            )}
          </div>
          <ul className="tcl-plan-features">
            <li><FontAwesomeIcon icon={faCheck} /> Access to ALL 20+ Govt Exam Mock Test Courses</li>
            <li><FontAwesomeIcon icon={faCheck} /> Complete Typing Course (English + Hindi tracks)</li>
            <li><FontAwesomeIcon icon={faCheck} /> Advanced Speed &amp; Error Diagnostic Engine</li>
            <li><FontAwesomeIcon icon={faCheck} /> TypingHub certificate with QR verification</li>
            <li><FontAwesomeIcon icon={faCheck} /> {formatAccessPeriod(allAccessMonths)} full unlimited access &amp; support</li>
          </ul>
          <button type="button" className="tcl-btn btn-outline" style={{ borderColor: '#8e24aa', color: '#8e24aa' }} onClick={() => onPlanPurchase(ALL_ACCESS_COURSE_ID)} disabled={!pricing.allAccessPlan}>
            {isCoursePurchased(ALL_ACCESS_COURSE_ID) ? 'Go to Courses' : 'Get All Access'}
          </button>
        </div>
      </div>
    </section>
  );
};

export const PlanComparisonSection: React.FC<SectionProps & { pricing: PlanPricing }> = ({ idPrefix, pricing }) => {
  const { examPlan, completePrice, completeMonths, allAccessPrice, allAccessMonths } = pricing;
  return (
    <section className="resources-section-clean" style={{ marginTop: '16px' }}>
      <SectionHead id={`${idPrefix}-compare-heading`} icon={faTasks} title="Plan Comparison Details" sub="What each plan includes, side by side." badge="Compare" />

      <div className="tcl-pricing-comparison-table-wrap" style={{ border: 'none', boxShadow: 'none', padding: 0, marginTop: 0 }}>
        <table className="tcl-pricing-comparison-table">
          <thead>
            <tr>
                <th>Feature Details</th>
                <th>Single Exam Plan (₹{examPlan.samePrice ? examPlan.minPrice : `${examPlan.minPrice}+`})</th>
                <th>Complete Course (₹{completePrice})</th>
                <th>All Access Pass (₹{allAccessPrice})</th>
            </tr>
          </thead>
          <tbody>
            <tr>
                <td>Validity Period</td>
                <td><span className="tcl-cell-yes">{examPlan.sameMonths ? `${formatAccessPeriod(examPlan.minMonths)} access` : `${examPlan.minMonths}–${examPlan.maxMonths} months`}</span></td>
                <td><span className="tcl-cell-yes">{formatAccessPeriod(completeMonths)} access</span></td>
                <td><span className="tcl-cell-yes-premium">{formatAccessPeriod(allAccessMonths)} access</span></td>
            </tr>
            <tr>
              <td>Targeted Exam Mock Tests</td>
              <td><span className="tcl-cell-yes">1 Selected Exam</span></td>
              <td><span className="tcl-cell-no">—</span></td>
              <td><span className="tcl-cell-yes-premium"><FontAwesomeIcon icon={faCheck} /> All 20+ Exams</span></td>
            </tr>
            <tr>
              <td>Complete Typing Course</td>
              <td><span className="tcl-cell-no">—</span></td>
              <td><span className="tcl-cell-yes"><FontAwesomeIcon icon={faCheck} /> English + Hindi tracks</span></td>
              <td><span className="tcl-cell-yes-premium"><FontAwesomeIcon icon={faCheck} /> English + Hindi tracks</span></td>
            </tr>
            <tr>
              <td>Accuracy Diagnostics</td>
              <td><span className="tcl-cell-yes">Basic Stats Report</span></td>
              <td><span className="tcl-cell-yes"><FontAwesomeIcon icon={faCheck} /> Weak-key heatmap</span></td>
              <td><span className="tcl-cell-yes-premium"><FontAwesomeIcon icon={faCheck} /> Full Diagnostic Suite</span></td>
            </tr>
            <tr>
              <td>Verified Certificate PDF</td>
              <td><span className="tcl-cell-no">—</span></td>
              <td><span className="tcl-cell-yes"><FontAwesomeIcon icon={faCheck} /> QR Certificate</span></td>
              <td><span className="tcl-cell-yes-premium"><FontAwesomeIcon icon={faCheck} /> QR Certificate</span></td>
            </tr>
            <tr>
              <td>Priority Mentor Support</td>
              <td><span className="tcl-cell-yes">Standard Support</span></td>
              <td><span className="tcl-cell-yes">Standard Support</span></td>
              <td><span className="tcl-cell-yes-premium"><FontAwesomeIcon icon={faCheck} /> Priority support (1 working day)</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
};

export const CourseFaqSection: React.FC<SectionProps & { pricing: PlanPricing }> = ({ idPrefix, pricing }) => {
  const courseFaqs = buildCourseFaqs(pricing);
  return (
    <section className="faq-section-clean th-scope" style={{ marginTop: '16px' }}>
      <SectionHead id={`${idPrefix}-faq-heading`} icon={faQuestionCircle} title="Frequently Asked Questions" sub="Quick answers on course access, validity and features." badge={`${courseFaqs.length} Questions`} />
      <FaqList items={courseFaqs} />
      <p className="tcl-faq-request">Can&apos;t find the course you need? <Link to="/request-a-course">Request a course</Link>.</p>
    </section>
  );
};

export const CommunitySection: React.FC<SectionProps> = ({ idPrefix }) => (
  <section className="achievements-section-clean" style={{ marginTop: '16px' }}>
    <SectionHead id={`${idPrefix}-community-heading`} icon={faBell} title="Join Government Exam Typing Aspirants" sub="Telegram and WhatsApp channels for passages and exam-pattern practice notes." badge="Community" />

    <div className="lt-groups-grid-clean" style={{ marginTop: '16px' }}>
      <div className="lt-group-card-clean telegram">
        <div className="lt-group-icon-clean telegram">
          <FontAwesomeIcon icon={faRocket} />
        </div>
        <div className="lt-group-text-clean">
          <h3>Telegram Official Channel</h3>
          <p>Daily passage PDFs, exam updates, speed tips &amp; aspirant group support.</p>
        </div>
        <a href="https://t.me/TypingHubOfficial" target="_blank" rel="noopener noreferrer" className="lt-clean-join-btn telegram">
          Join Telegram
        </a>
      </div>

      <div className="lt-group-card-clean whatsapp">
        <div className="lt-group-icon-clean whatsapp">
          <FontAwesomeIcon icon={faShieldAlt} />
        </div>
        <div className="lt-group-text-clean">
          <h3>WhatsApp Official Channel</h3>
          <p>Daily practice reminders, result notifications &amp; quick resolution support.</p>
        </div>
        <a href="https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V/?hl=en" target="_blank" rel="noopener noreferrer" className="lt-clean-join-btn whatsapp">
          Join WhatsApp
        </a>
      </div>
    </div>
  </section>
);
