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
  getCourseSlug,
  isSingleExamCourse,
  summarizeExamPlans,
  validityFaqCopy
} from '../../utils/coursePlans';
import { TRACK_LEVEL_COUNTS } from '../../utils/courseProgressSync';

const TOTAL_COURSE_LEVELS = Object.values(TRACK_LEVEL_COUNTS).reduce((sum, count) => sum + count, 0);

/**
 * Course sections shared by the Typing Course page and the user dashboard:
 * why-choose, pricing, plan comparison, FAQ and community. Both pages render
 * these so their prices, claims and copy cannot drift apart. Styles live in
 * pages/TypingCourseLanding.css under `.typing-course-landing`.
 */

/** Live catalog prices and validity for the three plan cards. */
export const usePlanPricing = (courses: any[]) => {
  const catalog = Array.from(new Map(courses
    .filter((course) => course.isActive !== false && getCourseSlug(course))
    .map((course) => [getCourseSlug(course), course])).values());
  const examPlan = summarizeExamPlans(catalog);
  const examCount = catalog.filter(isSingleExamCourse).length;
  const completePlan = catalog.find((course) => getCourseSlug(course) === COMPLETE_COURSE_ID);
  const allAccessPlan = catalog.find((course) => getCourseSlug(course) === ALL_ACCESS_COURSE_ID);
  return {
    examPlan,
    examCount,
    completePlan,
    allAccessPlan,
    completePrice: completePlan ? getCatalogPrice(completePlan) : 0,
    completeOriginal: Number(completePlan?.originalPrice ?? 0),
    completeMonths: Number(completePlan?.validityMonths ?? 0),
    allAccessPrice: allAccessPlan ? getCatalogPrice(allAccessPlan) : 0,
    allAccessOriginal: Number(allAccessPlan?.originalPrice ?? 0),
    allAccessMonths: Number(allAccessPlan?.validityMonths ?? 0)
  };
};

export type PlanPricing = ReturnType<typeof usePlanPricing>;

export const buildCourseFaqs = ({ examPlan, examCount, completePlan, allAccessPlan }: PlanPricing) => [
  { topic: 'Validity', q: 'Course validity kitni hai?', a: examCount > 0 ? validityFaqCopy(examPlan, completePlan, allAccessPlan) : 'Current price aur validity course page aur checkout par payment se pehle dikhte hain. Catalog load hone par yahan bhi wahi details aati hain.' },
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
        <p>Pass the Complete Typing Course's English Level 30 assessment to earn a TypingHub certificate with a verification QR code. This is not a government-issued credential.</p>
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
    examPlan, examCount, completePrice, completeOriginal, completeMonths,
    allAccessPrice, allAccessOriginal, allAccessMonths
  } = pricing;
  const sectionRef = React.useRef<HTMLElement>(null);
  const viewedRef = React.useRef(false);
  // view_item for the three plans once the cards are actually on screen and
  // the live catalog has loaded; missing plans never produce guessed prices.
  const catalogReady = !!(examCount && pricing.completePlan && pricing.allAccessPlan);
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
      <SectionHead id={`${idPrefix}-pricing-heading`} icon={faRocket} title="Simple Pricing / मूल्य" sub="Choose one exam course, guided typing lessons, or both with All Access." badge="3 Plans" />
      <p className="tcl-pricing-note">Prices below are before coupon discounts. Apply an eligible coupon in checkout before payment.</p>

      <div className="tcl-pricing-cards">
        {/* Plan 1: Individual Exam Mock Course */}
        <div className="tcl-pricing-card tcl-card-single">
          <div className="tcl-plan-header">
            <h3>Individual Exam Plan</h3>
            <p className="tcl-plan-desc">{examCount > 0 ? `Choose one of ${examCount} exam courses for focused typing practice` : 'Focused typing practice for one selected government exam'}</p>
          </div>
          <div className="tcl-price-display">
            {examCount > 0 ? <>
            <div className="tcl-mrp-row">
              <span className="tcl-mrp">M.R.P. {examPlan.sameOriginal ? '' : 'from '}<span>₹{examPlan.minOriginal}</span></span>
              {examPlan.samePrice && examPlan.minOriginal > examPlan.minPrice && (
                <span className="tcl-discount-chip">Save {discountPercent(examPlan.minOriginal, examPlan.minPrice)}%</span>
              )}
            </div>
            <div className="tcl-price-row">
              <span className="tcl-price-main">
                {!examPlan.samePrice && <span className="tcl-price-prefix">from </span>}
                <span className="tcl-currency">₹</span>
                <span className="tcl-amount">{examPlan.minPrice}</span>
              </span>
              <span className="tcl-period">{formatPeriodRangeSuffix(examPlan.minMonths, examPlan.maxMonths)}</span>
            </div>
            <span className="tcl-savings">
              {examPlan.samePrice
                ? (examPlan.minOriginal > examPlan.minPrice ? `You Save ₹${examPlan.minOriginal - examPlan.minPrice}!` : 'Current catalog price')
                : 'Prices vary by exam'}
            </span>
            </> : <span className="tcl-price-unavailable">See current price &amp; validity on the course page</span>}
          </div>
          <ul className="tcl-plan-features">
            <li><FontAwesomeIcon icon={faCheck} /> 1 Specific Exam Course (SSC / RRB / Court / Police)</li>
            <li><FontAwesomeIcon icon={faCheck} /> Exam-length premium passages in the exam's own language (count on each course page)</li>
            <li><FontAwesomeIcon icon={faCheck} /> Exam-specific speed, accuracy &amp; mistake breakdowns</li>
            <li><FontAwesomeIcon icon={faCheck} /> {examCount === 0 ? 'Access period shown on the selected course page' : examPlan.sameMonths
              ? `${formatAccessPeriod(examPlan.minMonths)} access to chosen course`
              : `${examPlan.minMonths}–${examPlan.maxMonths} months access, depending on exam`}</li>
          </ul>
          <button type="button" className="tcl-btn btn-outline" onClick={() => onPlanPurchase('individual-exam')} disabled={examCount === 0}>
            Choose Your Exam
          </button>
        </div>

        {/* Plan 2: Complete Typing Course - Popular */}
        <div className="tcl-pricing-card tcl-popular">
          <div className="tcl-popular-badge">⭐ MOST POPULAR</div>
          <div className="tcl-plan-header">
            <h3>Complete Typing Course</h3>
            <p className="tcl-plan-desc">{TOTAL_COURSE_LEVELS} guided levels · 30-level interactive typing lessons across English &amp; two Hindi tracks</p>
          </div>
          <div className="tcl-price-display">
            {pricing.completePlan ? <>
            <div className="tcl-mrp-row">
              <span className="tcl-mrp">M.R.P. <span>₹{completeOriginal}</span></span>
              {completeOriginal > completePrice && (
                <span className="tcl-discount-chip tcl-chip-orange">Save {discountPercent(completeOriginal, completePrice)}%</span>
              )}
            </div>
            <div className="tcl-price-row">
              <span className="tcl-price-main">
                <span className="tcl-currency">₹</span>
                <span className="tcl-amount">{completePrice}</span>
              </span>
              <span className="tcl-period">{formatPeriodSuffix(completeMonths)}</span>
            </div>
            {completeOriginal > completePrice && (
              <span className="tcl-savings">You Save ₹{completeOriginal - completePrice}!</span>
            )}
            </> : <span className="tcl-price-unavailable">See current price &amp; validity on the course page</span>}
          </div>
          <ul className="tcl-plan-features">
            <li><FontAwesomeIcon icon={faCheck} /> {TRACK_LEVEL_COUNTS.english} English levels, home row to a full exam mock</li>
            <li><FontAwesomeIcon icon={faCheck} /> {TRACK_LEVEL_COUNTS['hindi-remington']} Hindi Remington / Kruti Dev levels + {TRACK_LEVEL_COUNTS['hindi-inscript']} Hindi Inscript levels</li>
            <li><FontAwesomeIcon icon={faCheck} /> Accuracy-first stars and weak-key practice</li>
            <li><FontAwesomeIcon icon={faCheck} /> QR-verifiable TypingHub certificate after passing English Level 30</li>
            <li><FontAwesomeIcon icon={faCheck} /> {pricing.completePlan ? `${formatAccessPeriod(completeMonths)} access to all three tracks` : 'Access period shown on the course page'}</li>
          </ul>
          {/* Checkout opens only when the live catalog contains this plan. */}
          <button type="button" className="tcl-btn btn-primary" onClick={() => onPlanPurchase(COMPLETE_COURSE_ID)} disabled={!pricing.completePlan}>
            {isCoursePurchased(COMPLETE_COURSE_ID) ? 'Go to Course' : 'Start Learning Now'}
          </button>
        </div>

        {/* Plan 3: All Courses Access Pass */}
        <div className="tcl-pricing-card tcl-all-access">
          <div className="tcl-all-access-badge">👑 ALL-IN-ONE PASS</div>
          <div className="tcl-plan-header">
            <h3>All Courses Access Pass</h3>
            <p className="tcl-plan-desc">{examCount > 0 ? `All ${examCount} exam courses plus the Complete Typing Course in one pass` : 'Every available exam course plus the Complete Typing Course in one pass'}</p>
          </div>
          <div className="tcl-price-display">
            {pricing.allAccessPlan ? <>
            <div className="tcl-mrp-row">
              <span className="tcl-mrp">M.R.P. <span>₹{allAccessOriginal}</span></span>
              {allAccessOriginal > allAccessPrice && (
                <span className="tcl-discount-chip tcl-chip-purple">Save {discountPercent(allAccessOriginal, allAccessPrice)}%</span>
              )}
            </div>
            <div className="tcl-price-row">
              <span className="tcl-price-main">
                <span className="tcl-currency">₹</span>
                <span className="tcl-amount">{allAccessPrice}</span>
              </span>
              <span className="tcl-period">{formatPeriodSuffix(allAccessMonths)}</span>
            </div>
            {allAccessOriginal > allAccessPrice && (
              <span className="tcl-savings tcl-savings-purple">You Save ₹{allAccessOriginal - allAccessPrice}!</span>
            )}
            </> : <span className="tcl-price-unavailable">See current price &amp; validity in the catalog</span>}
          </div>
          <ul className="tcl-plan-features">
            <li><FontAwesomeIcon icon={faCheck} /> {examCount > 0 ? `All ${examCount} government exam mock courses` : 'All available government exam mock courses'}</li>
            <li><FontAwesomeIcon icon={faCheck} /> Complete Typing Course: all {TOTAL_COURSE_LEVELS} English &amp; Hindi levels</li>
            <li><FontAwesomeIcon icon={faCheck} /> Exam mistake reports + guided-course weak-key practice</li>
            <li><FontAwesomeIcon icon={faCheck} /> QR-verifiable TypingHub certificate after passing English Level 30</li>
            <li><FontAwesomeIcon icon={faCheck} /> {pricing.allAccessPlan ? `${formatAccessPeriod(allAccessMonths)} course access, with course & payment support` : 'Access period shown in the catalog before payment'}</li>
          </ul>
          <button type="button" className="tcl-btn btn-purple" onClick={() => onPlanPurchase(ALL_ACCESS_COURSE_ID)} disabled={!pricing.allAccessPlan}>
            {isCoursePurchased(ALL_ACCESS_COURSE_ID) ? 'Go to Courses' : 'Get All Access'}
          </button>
        </div>
      </div>
    </section>
  );
};

export const PlanComparisonSection: React.FC<SectionProps & { pricing: PlanPricing }> = ({ idPrefix, pricing }) => {
  const { examPlan, examCount, completePrice, completeMonths, allAccessPrice, allAccessMonths } = pricing;
  return (
    <section className="resources-section-clean" style={{ marginTop: '16px' }}>
      <SectionHead id={`${idPrefix}-compare-heading`} icon={faTasks} title="Plan Comparison Details" sub="What each plan includes, side by side." badge="Compare" />

      <div className="tcl-pricing-comparison-table-wrap" style={{ border: 'none', boxShadow: 'none', padding: 0, marginTop: 0 }}>
        <table className="tcl-pricing-comparison-table">
          <thead>
            <tr>
                <th>Feature Details</th>
                <th>Single Exam Plan{examCount > 0 ? ` (₹${examPlan.samePrice ? examPlan.minPrice : `${examPlan.minPrice}+`})` : ''}</th>
                <th>Complete Course{pricing.completePlan ? ` (₹${completePrice})` : ''}</th>
                <th>All Access Pass{pricing.allAccessPlan ? ` (₹${allAccessPrice})` : ''}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
                <td>Validity Period</td>
                <td><span className="tcl-cell-yes">{examCount === 0 ? 'See course page' : examPlan.sameMonths ? `${formatAccessPeriod(examPlan.minMonths)} access` : `${examPlan.minMonths}–${examPlan.maxMonths} months`}</span></td>
                <td><span className="tcl-cell-yes">{pricing.completePlan ? `${formatAccessPeriod(completeMonths)} access` : 'See course page'}</span></td>
                <td><span className="tcl-cell-yes-premium">{pricing.allAccessPlan ? `${formatAccessPeriod(allAccessMonths)} access` : 'See current catalog'}</span></td>
            </tr>
            <tr>
              <td>Targeted Exam Mock Tests</td>
              <td><span className="tcl-cell-yes">1 Selected Exam</span></td>
              <td><span className="tcl-cell-no">—</span></td>
              <td><span className="tcl-cell-yes-premium"><FontAwesomeIcon icon={faCheck} /> {examCount > 0 ? `All ${examCount} exam courses` : 'All available exam courses'}</span></td>
            </tr>
            <tr>
              <td>Complete Typing Course</td>
              <td><span className="tcl-cell-no">—</span></td>
              <td><span className="tcl-cell-yes"><FontAwesomeIcon icon={faCheck} /> {TOTAL_COURSE_LEVELS} levels · English + Hindi tracks</span></td>
              <td><span className="tcl-cell-yes-premium"><FontAwesomeIcon icon={faCheck} /> {TOTAL_COURSE_LEVELS} levels · English + Hindi tracks</span></td>
            </tr>
            <tr>
              <td>Accuracy Diagnostics</td>
              <td><span className="tcl-cell-yes">Speed, accuracy &amp; mistake report</span></td>
              <td><span className="tcl-cell-yes"><FontAwesomeIcon icon={faCheck} /> Weak-key heatmap</span></td>
              <td><span className="tcl-cell-yes-premium"><FontAwesomeIcon icon={faCheck} /> Exam reports + weak-key heatmap</span></td>
            </tr>
            <tr>
              <td>Course Certificate PDF (after English Level 30 pass)</td>
              <td><span className="tcl-cell-no">—</span></td>
              <td><span className="tcl-cell-yes"><FontAwesomeIcon icon={faCheck} /> QR Certificate</span></td>
              <td><span className="tcl-cell-yes-premium"><FontAwesomeIcon icon={faCheck} /> QR Certificate</span></td>
            </tr>
            <tr>
              <td>Course &amp; Payment Support</td>
              <td><span className="tcl-cell-yes">Email / contact form</span></td>
              <td><span className="tcl-cell-yes">Email / contact form</span></td>
              <td><span className="tcl-cell-yes-premium"><FontAwesomeIcon icon={faCheck} /> Email / contact form</span></td>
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
