import React, { useEffect, useId, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSearch, faCheckCircle, faGraduationCap, faTrain, faUserTie, faBriefcase,
  faBalanceScale, faHospital, faShieldAlt, faGavel, faFileAlt, faClock,
  faChartLine, faBullseye, faCertificate, faMobileAlt, faBook, faKeyboard,
  faLaptopCode, faExclamationTriangle, faLightbulb, faQuestionCircle, faUsers,
  faClipboardCheck, faHourglassHalf, faAward, faThLarge, faLandmark,
  faBuilding, faMapMarkedAlt, faUser, faChevronDown, faChevronRight, faSignOutAlt
} from '@fortawesome/free-solid-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faWhatsapp, faTelegramPlane, faYoutube } from '@fortawesome/free-brands-svg-icons';
import { useAuth } from '../contexts/AuthContext';
import { useCourse } from '../contexts/CourseContext';
import { useDashboardPath } from '../components/common/DashboardLink';
import UserAuthModal from '../components/Auth/UserAuthModal';
import { relatedGuidesForRoute } from '../data/examRelatedGuides';
import SectionHead from '../components/common/SectionHead';
import FaqList from '../components/common/FaqList';
import ExamCardArt from '../components/common/ExamCardArt';
import { artForTestPath } from '../data/examCardArt';
import { trendRankForTestPath } from '../data/examPopularity';
import { courseForTestPath } from '../utils/examCourseMap';
import { getCourseRoute } from '../utils/coursePlans';
import { coursePassageTotal } from '../utils/coursePassages';

import '../styles/th-system.css';
import AdSlot from '../components/common/AdSlot';
import { CurrentChristmasCourseOffer } from '../components/common/ChristmasCourseOffer';
import '../components/common/CourseStoreHeader.css';
import './ExamWiseTest.css';

// FAQ content — one source for the visible cards and the FAQPage schema.
const examFaqs = [
  {
    topic: 'Choosing',
    q: 'Which exam module should I practise?',
    a: 'Practise the module named in your own notification. Speed, duration and error rules differ between exams, so a score on one does not predict a pass on another.'
  },
  {
    topic: 'Bilingual',
    q: 'Should I practise Hindi or English?',
    a: 'Follow your notification. If it allows either, pick one and stay with it. If your exam tests both, such as several police and court posts, split practice time evenly.'
  },
  {
    topic: 'Speed gain',
    q: 'How long does 10 WPM take to gain?',
    a: 'With focused daily practice of 30 to 45 minutes, most candidates see a 5 to 10 WPM gain in three to four weeks. Accuracy usually improves first, speed follows.'
  },
  {
    topic: 'Realism',
    q: 'Are these mocks the same as the real exam?',
    a: 'No. They are independent, exam-style practice with similar durations, font options and backspace settings. The real test is conducted by the exam authority on its own software.'
  },
  {
    topic: 'Errors',
    q: 'What should I do about mistakes in practice?',
    a: 'Read the post-test breakdown. It separates full mistakes from half mistakes, so you can see whether you are losing marks on whole words or only on spacing and capitals.'
  },
  {
    topic: 'Hardware',
    q: 'Can I practise on a phone or tablet?',
    a: 'Yes, with a physical keyboard connected over USB or OTG. The real test is always on a full-size keyboard, so practise on one whenever you can.'
  }
];

// Store-header category pills (same strip as the Typing Course page).
const CATEGORY_ICONS: Record<string, IconDefinition> = {
  All: faThLarge,
  SSC: faGraduationCap,
  Railway: faTrain,
  Government: faLandmark,
  Court: faGavel,
  Police: faShieldAlt,
  Medical: faHospital,
  Central: faBuilding,
  State: faMapMarkedAlt
};

const TRUST_PERKS = [
  { icon: faKeyboard, text: 'TCS iON Standard Layouts' },
  { icon: faClock, text: 'Timing and Error Rules From Each Notice' },
  { icon: faAward, text: 'Instant Download Certificate' }
];

const ExamWiseTest: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [trustIndex, setTrustIndex] = useState(0);
  const examGridRef = useRef<HTMLDivElement>(null);

  const { user, logout } = useAuth();
  const { purchasedCourses } = useCourse();
  const navigate = useNavigate();
  const dashboardPath = useDashboardPath();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const isAdmin = user?.role === 'super_admin' || user?.role === 'sub_admin';
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'Candidate';

  useEffect(() => {
    if (!accountOpen) return;
    const onDown = (event: PointerEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) setAccountOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAccountOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [accountOpen]);

  useEffect(() => {
    const trustTimer = setInterval(() => {
      setTrustIndex(prev => (prev + 1) % TRUST_PERKS.length);
    }, 3000);
    return () => clearInterval(trustTimer);
  }, []);

  const examCards = [
    {
      id: 'ssc-cgl',
      icon: faGraduationCap,
      title: 'SSC CGL DEST Typing Test',
      description: '2,000 key depressions in 15 minutes computer Data Entry Speed Test for Tax Assistant & Executive posts.',
      link: '/ssc-cgl-test',
      category: 'SSC',
    },
    {
      id: 'ssc-chsl',
      icon: faGraduationCap,
      title: 'SSC CHSL Typing Test',
      description: 'LDC / JSA skill test practice — 35 WPM English or 30 WPM Hindi (10,500 / 9,000 KDPH) in 10 minutes.',
      link: '/ssc-chsl-test',
      category: 'SSC',
    },
    {
      id: 'rrb-ntpc',
      icon: faTrain,
      title: 'RRB NTPC Typing Skill Test',
      description: 'Railway clerk-cum-typist practice based on CEN 06/2024 — 30 WPM English or 25 WPM Hindi (Kruti Dev / Mangal) in 10 minutes.',
      link: '/rrb-ntpc-test',
      category: 'Railway',
    },
    {
      id: 'junior-assistant',
      icon: faBriefcase,
      title: 'Junior Assistant Typing Test',
      description: 'Clerical grade typing skill test for State & Central Government Junior Assistant recruitment.',
      link: '/junior-assistant-test',
      category: 'Government',
    },
    {
      id: 'superintendent',
      icon: faUserTie,
      title: 'Superintendent Typing Test',
      description: 'Demanding 10-minute practice for Superintendent and supervisory clerical posts — check your own advertisement.',
      link: '/superintendent-test',
      category: 'Government',
    },
    {
      id: 'up-police',
      icon: faShieldAlt,
      title: 'UP Police ASI Clerk / Accounts Test',
      description: 'UP Police ASI Clerk, SI Confidential and Hindi Accounts practice — choose the relevant post and confirm your recruitment cycle.',
      link: '/up-police-test',
      category: 'Police',
    },
    {
      id: 'bihar-police',
      icon: faShieldAlt,
      title: 'Bihar Police Typist & Clerk Test',
      description: 'Steno ASI, DEO and clerical typing practice in English and Hindi — check your BPSSC or CSBC notice.',
      link: '/bihar-police-test',
      category: 'Police',
    },
    {
      id: 'aiims-crc',
      icon: faHospital,
      title: 'AIIMS CRE & DEO Typing Test',
      description: 'AIIMS CRE clerical (JAA / LDC) typing practice on medical-office passages — check your AIIMS advertisement.',
      link: '/aiims-crc-test',
      category: 'Medical',
    },
    {
      id: 'allahabad-high-court',
      icon: faBalanceScale,
      title: 'Allahabad High Court Typing Test',
      description: 'AHC RO, ARO & clerical typing practice on English legal text in 20-minute sessions — confirm your post and year.',
      link: '/allahabad-high-court-test',
      category: 'Court',
    },
    {
      id: 'kvs-nvs',
      icon: faGraduationCap,
      title: 'KVS / NVS JSA Typing Test',
      description: 'KVS Junior Secretariat Assistant practice — 35 WPM English or 30 WPM Hindi per Corrigendum-2 (Dec 2025). NVS: check your notice.',
      link: '/kvs-nvs-test',
      category: 'Central',
    },
    {
      id: 'delhi-police-hcm',
      icon: faShieldAlt,
      title: 'Delhi Police HCM Typing Test',
      description: 'Head Constable (Ministerial) practice per the SSC 2025 notice — 30 WPM English or 25 WPM Hindi in 10 minutes, up to 25 marks.',
      link: '/delhi-police-hcm-test',
      category: 'Police',
    },
    {
      id: 'capf-hcm',
      icon: faShieldAlt,
      title: 'CAPF Head Constable (Ministerial) Typing Test',
      description: 'HC (Ministerial) in BSF, CRPF, ITBP, CISF, SSB and Assam Rifles Havildar (Clerk) — 35 WPM English in 10 minutes, up to 5% mistakes.',
      link: '/capf-hcm-test',
      category: 'Police',
    },
    {
      id: 'epfo-ssa',
      icon: faBriefcase,
      title: 'EPFO SSA Skill Test',
      description: 'Social Security Assistant qualifying skill test (2023) — 35 WPM English (10,500 KDPH) or 30 WPM Hindi (9,000 KDPH).',
      link: '/epfo-ssa-test',
      category: 'Central',
    },
    {
      id: 'csir-jsa',
      icon: faBriefcase,
      title: 'CSIR Junior Secretariat Assistant Typing Test',
      description: 'CSIR lab JSA practice — 35 WPM English or 30 WPM Hindi in 10 minutes, with 5% (or 7%) of mistakes ignored.',
      link: '/csir-jsa-test',
      category: 'Central',
    },
    {
      id: 'emrs-jsa',
      icon: faGraduationCap,
      title: 'EMRS Junior Secretariat Assistant Typing Test',
      description: 'EMRS (NESTS) JSA practice per the ESSE-2025 bulletin — 35 WPM English or 30 WPM Hindi on computer; qualifying.',
      link: '/emrs-jsa-test',
      category: 'Central',
    },
    {
      id: 'rsmssb-ldc',
      icon: faFileAlt,
      title: 'RSMSSB / RSSB LDC Typing Test',
      description: 'Rajasthan LDC & Junior Assistant typing practice — Hindi and English speed sessions; check your RSSB notice.',
      link: '/rsmssb-ldc-test',
      category: 'State',
    },
    {
      id: 'upsssc-ja',
      icon: faFileAlt,
      title: 'UPSSSC Junior Assistant Typing Test',
      description: 'UPSSSC Junior Assistant practice — 30 WPM English & 25 WPM Hindi, 5 minutes each (per coverage of Advt 12-Exam/2024).',
      link: '/upsssc-junior-assistant-test',
      category: 'State',
    },
    {
      id: 'mp-cpct',
      icon: faLaptopCode,
      title: 'MP CPCT Typing Test',
      description: 'Madhya Pradesh CPCT practice — 30 WPM English / 20 WPM Hindi, 15 minutes each, Hindi on Remington (GAIL) or Inscript.',
      link: '/mp-cpct-test',
      category: 'State',
    },
    {
      id: 'psssb-clerk',
      icon: faFileAlt,
      title: 'PSSSB Clerk Typing Test',
      description: 'PSSSB Clerk practice — 30 WPM English and 30 WPM Punjabi (Raavi, Inscript), 10 minutes each.',
      link: '/psssb-clerk-test',
      category: 'State',
    },
    {
      id: 'dsssb-ldc',
      icon: faFileAlt,
      title: 'DSSSB LDC / Junior Assistant Typing Test',
      description: 'Delhi LDC, Junior Assistant & Grade-IV practice per Advt 05/2023 — 35 WPM English or 30 WPM Hindi, 10 minutes, screen-to-screen.',
      link: '/dsssb-ldc-test',
      category: 'State',
    },
    {
      id: 'hprca-clerk',
      icon: faFileAlt,
      title: 'HPRCA JOA (IT) and Clerk Typing Test',
      description: 'Himachal JOA (IT) and Clerk practice — 30 WPM English or 25 WPM Hindi on computer (Advt 01/2026, 13/2026); qualifying.',
      link: '/hprca-clerk-test',
      category: 'State',
    },
    {
      id: 'wbpsc-clerkship',
      icon: faFileAlt,
      title: 'WBPSC Clerkship Typing Test',
      description: 'West Bengal Clerkship practice per Advt 12/2024 — computer typing at 20 WPM English or 10 WPM Bengali; must be qualified.',
      link: '/wbpsc-clerkship-test',
      category: 'State',
    },
    {
      id: 'bssc-inter-level',
      icon: faFileAlt,
      title: 'BSSC Inter Level Typing Test',
      description: 'Bihar BSSC 2nd Inter Level LDC / clerk practice — reported 30 WPM Hindi or 40 WPM English in Unicode; BSSC has not published the rules yet.',
      link: '/bssc-inter-level-test',
      category: 'State',
    },
    {
      id: 'uksssc-ja',
      icon: faFileAlt,
      title: 'UKSSSC Junior Assistant Typing Test',
      description: 'Uttarakhand Junior Assistant practice — Hindi in Kruti Dev 010, 10 minutes, minimum 4,000 KDPH (about 13 WPM); qualifying.',
      link: '/uksssc-junior-assistant-test',
      category: 'State',
    },
    {
      id: 'mp-police-asi',
      icon: faShieldAlt,
      title: 'MP Police ASI (Ministerial) Typing Test',
      description: 'MPESB 2026 ASI practice — reported two 600-word Hindi paragraphs, 30 minutes each; CPCT Hindi reported as needed to apply.',
      link: '/mp-police-asi-test',
      category: 'Police',
    },
    {
      id: 'agniveer-clerk',
      icon: faShieldAlt,
      title: 'Agniveer Clerk / SKT Typing Test',
      description: 'Indian Army Agniveer Clerk / Store Keeper Technical practice — 30 WPM English, held during the online CEE; needed for Phase-II.',
      link: '/agniveer-clerk-test',
      category: 'Central',
    },
    {
      id: 'district-court',
      icon: faGavel,
      title: 'District & Sessions Court Typing Test',
      description: 'Subordinate judiciary clerk and copyist recruitment typing practice with legal passage vocabulary.',
      link: '/district-court-test',
      category: 'Court',
    },
    {
      id: 'supreme-court-jca',
      icon: faGavel,
      title: 'Supreme Court JCA Typing Test',
      description: 'Supreme Court JCA practice per the 30 Sep 2026 notice — English typing at 35 WPM in 10 minutes for 50 marks, mistakes up to 3%.',
      link: '/supreme-court-jca-test',
      category: 'Court',
    },
    {
      id: 'delhi-high-court',
      icon: faBalanceScale,
      title: 'Delhi High Court SPA & JJA Typing Test',
      description: 'JJA / Restorer (35 WPM) and SPA / PA (40 WPM) practice per the 2026 notices — 10-minute English test, up to 3% mistakes.',
      link: '/delhi-high-court-test',
      category: 'Court',
    },
    {
      id: 'patna-high-court',
      icon: faGavel,
      title: 'Patna High Court Assistant Typing Test',
      description: 'Legal passage and judgment typing practice for Patna High Court Assistant & Computer Operator posts.',
      link: '/patna-high-court-test',
      category: 'Court',
    },
    {
      id: 'rajasthan-high-court',
      icon: faBalanceScale,
      title: 'Rajasthan High Court Clerk & JJA Test',
      description: 'RHC Junior Judicial Assistant / Clerk Grade-II practice in short legal-text sessions — confirm components in your notice.',
      link: '/rajasthan-high-court-test',
      category: 'Court',
    },
    {
      id: 'punjab-haryana-high-court',
      icon: faGavel,
      title: 'Punjab & Haryana High Court Clerk Test',
      description: 'High Court and subordinate court clerk practice on English legal text — check the recruiting body in your advertisement.',
      link: '/punjab-haryana-high-court-test',
      category: 'Court',
    },
    {
      id: 'mp-high-court',
      icon: faBalanceScale,
      title: 'MP High Court AG-III & Steno Typist Test',
      description: 'Assistant Grade-3 & Steno-Typist practice on legal text — confirm language, Hindi layout and marking in your notice.',
      link: '/mp-high-court-test',
      category: 'Court',
    },
    {
      id: 'bombay-high-court',
      icon: faGavel,
      title: 'Bombay High Court Clerk Typing Test',
      description: 'High-accuracy legal passage typing practice for Bombay High Court Clerk and Stenographer aspirants.',
      link: '/bombay-high-court-test',
      category: 'Court',
    },
    {
      id: 'dsssb-jja',
      icon: faGavel,
      title: 'DSSSB Delhi District Courts JJA Typing Test',
      description: 'Delhi District Courts Junior Judicial Assistant (Advt 04/2026) — qualifying English typing test at 40 WPM on computer.',
      link: '/dsssb-jja-test',
      category: 'Court',
    },
    {
      id: 'hp-court-clerk',
      icon: faBalanceScale,
      title: 'HP District Court Clerk Typing Test',
      description: 'HP District Judiciary Clerk practice — 30 WPM English and 25 WPM Hindi (Kruti Dev 10), 10 minutes each, 10% mistakes.',
      link: '/hp-court-clerk-test',
      category: 'Court',
    },
    {
      id: 'telangana-court-typist',
      icon: faGavel,
      title: 'Telangana District Court Typist Test',
      description: 'Telangana District Judiciary Typist practice per Notification 3/2026 — English, 10 minutes at 45 WPM, for 100 marks.',
      link: '/telangana-court-typist-test',
      category: 'Court',
    },
    {
      id: 'ap-court-typist',
      icon: faBalanceScale,
      title: 'AP District Court Typist / Copyist Test',
      description: 'AP District Judiciary Typist / Copyist practice — 10-minute English test with Backspace disabled and a 450-word cap; 50 marks.',
      link: '/ap-court-typist-test',
      category: 'Court',
    },
  ];

  // All unique categories
  const categories = ['All', ...Array.from(new Set(examCards.map(e => e.category)))];

  // Structured data for SEO
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Government Exam Typing Tests — SSC, RRB NTPC, High Court & Police",
    "description": "Free, independent exam-style typing practice for SSC CGL, SSC CHSL, RRB NTPC, Supreme Court JCA, High Court and Police exams.",
    "provider": { "@type": "Organization", "name": "TypingHub", "url": "https://typinghub.in" },
    "offers": examCards.map(exam => ({
      "@type": "Offer",
      "name": exam.title,
      "description": exam.description,
      "category": exam.category,
      "url": `https://typinghub.in${exam.link}`,
      "price": "0",
      "priceCurrency": "INR"
    }))
  };

  // Most-searched exams first (data/examPopularity.ts); the category pills
  // above keep the original grouping order.
  const trendingExams = [...examCards].sort((a, b) => trendRankForTestPath(a.link) - trendRankForTestPath(b.link));

  const filteredExams = trendingExams.filter(exam => {
    const matchesSearch =
      exam.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exam.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exam.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === 'All' || exam.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  // Key Features Section Component
  const KeyFeaturesSection = () => (
    <section className="ewt-section" aria-labelledby="ewt-features-heading">
      <SectionHead id="ewt-features-heading" icon={faKeyboard} title={"What Every Mock Includes"} sub={"Each exam module is set up from that exam’s notice where one is published, not a generic typing drill."} badge={'6 Features'} />

      <div className="th-grid ewt-features-grid">
        <div className="th-card th-feature-card blue">
          <div className="th-icon blue"><FontAwesomeIcon icon={faFileAlt} aria-hidden="true" /></div>
          <span className="th-pill">Passages</span>
          <h3>Exam-Specific Passages</h3>
          <p>Exam-style content with government vocabulary, numerals and formatting.</p>
        </div>
        <div className="th-card th-feature-card green">
          <div className="th-icon green"><FontAwesomeIcon icon={faClock} aria-hidden="true" /></div>
          <span className="th-pill">Timer</span>
          <h3>Timed Practice Mode</h3>
          <p>10 and 15-minute clocks set to the durations in recent SSC, RRB and court notices.</p>
        </div>
        <div className="th-card th-feature-card orange">
          <div className="th-icon orange"><FontAwesomeIcon icon={faChartLine} aria-hidden="true" /></div>
          <span className="th-pill">Analytics</span>
          <h3>Performance Analytics</h3>
          <p>Gross and Net WPM, accuracy %, key depressions and a full error breakdown after every attempt.</p>
        </div>
        <div className="th-card th-feature-card purple">
          <div className="th-icon purple"><FontAwesomeIcon icon={faClipboardCheck} aria-hidden="true" /></div>
          <span className="th-pill">Targets</span>
          <h3>Notice-Based Targets</h3>
          <p>Speed and error settings drawn from each exam&rsquo;s notice where published, and practice targets elsewhere.</p>
        </div>
        <div className="th-card th-feature-card blue">
          <div className="th-icon blue"><FontAwesomeIcon icon={faCertificate} aria-hidden="true" /></div>
          <span className="th-pill">Certificate</span>
          <h3>Verified Certificate</h3>
          <p>Clear three qualifying stages to earn a verified PDF certificate with QR verification.</p>
        </div>
        <div className="th-card th-feature-card green">
          <div className="th-icon green"><FontAwesomeIcon icon={faMobileAlt} aria-hidden="true" /></div>
          <span className="th-pill">Devices</span>
          <h3>Mobile &amp; OTG Support</h3>
          <p>Connect a physical keyboard over USB or OTG and practise on mobile, tablet or desktop.</p>
        </div>
      </div>
    </section>
  );

  const WhyExamSpecificSection = () => (
    <section className="ewt-section" aria-labelledby="ewt-why-heading">
      <SectionHead id="ewt-why-heading" icon={faLightbulb} title={"Why Exam-Specific Practice Matters"} sub={"Generic typing practice does not prepare you for the rules your own exam applies."} badge={'3 Exam Rules'} />

      <div className="th-grid ewt-why-grid">
        <div className="th-card th-feature-card blue">
          <div className="th-icon blue"><FontAwesomeIcon icon={faBullseye} aria-hidden="true" /></div>
          <span className="th-pill">Requirement 01</span>
          <h3>Speed &amp; key depressions</h3>
          <p>
            SSC CGL states 2,000 key depressions in 15 minutes; RRB NTPC states 30 WPM English over 10.
            The same typing speed passes one and fails the other.
          </p>
        </div>
        <div className="th-card th-feature-card green">
          <div className="th-icon green"><FontAwesomeIcon icon={faFileAlt} aria-hidden="true" /></div>
          <span className="th-pill">Requirement 02</span>
          <h3>Passage display format</h3>
          <p>
            Font, line spacing and how the passage scrolls differ between the NIC and TCS
            interfaces. Reading rhythm is built on the layout you practise in.
          </p>
        </div>
        <div className="th-card th-feature-card orange">
          <div className="th-icon orange"><FontAwesomeIcon icon={faExclamationTriangle} aria-hidden="true" /></div>
          <span className="th-pill">Requirement 03</span>
          <h3>Backspace &amp; error handling</h3>
          <p>
            Some exams lock correction mid-passage and weight full and half mistakes differently.
            Practising under the wrong rule builds the wrong habit.
          </p>
        </div>
      </div>
    </section>
  );

  const PreparationTipsSection = () => (
    <section className="ewt-section" aria-labelledby="ewt-tips-heading">
      <SectionHead id="ewt-tips-heading" icon={faGraduationCap} title={"Preparation Guidelines"} sub={"Four habits that move Net WPM faster than raw speed drills."} badge={'4 Habits'} />

      <div className="th-grid ewt-tips-grid">
        <div className="th-card th-feature-card blue">
          <div className="th-icon blue"><FontAwesomeIcon icon={faBullseye} aria-hidden="true" /></div>
          <span className="th-pill">Step 01</span>
          <h3>Accuracy before speed</h3>
          <p>Type without looking at the keyboard. Speed follows once finger positioning is automatic.</p>
        </div>
        <div className="th-card th-feature-card green">
          <div className="th-icon green"><FontAwesomeIcon icon={faClock} aria-hidden="true" /></div>
          <span className="th-pill">Step 02</span>
          <h3>Practise daily, not in bursts</h3>
          <p>30&ndash;45 minutes every day beats a long weekend session for building muscle memory.</p>
        </div>
        <div className="th-card th-feature-card orange">
          <div className="th-icon orange"><FontAwesomeIcon icon={faHourglassHalf} aria-hidden="true" /></div>
          <span className="th-pill">Step 03</span>
          <h3>Sit the full duration</h3>
          <p>Practise the complete 10 or 15 minutes. Stamina, not peak speed, is what fades on exam day.</p>
        </div>
        <div className="th-card th-feature-card purple">
          <div className="th-icon purple"><FontAwesomeIcon icon={faChartLine} aria-hidden="true" /></div>
          <span className="th-pill">Step 04</span>
          <h3>Re-drill your own errors</h3>
          <p>Read the error breakdown after each attempt and repeat the specific keys and words in it.</p>
        </div>
      </div>
    </section>
  );

  const FAQSection = () => (
    <section className="ewt-section" aria-labelledby="ewt-faq-heading">
      <SectionHead id="ewt-faq-heading" icon={faQuestionCircle} title={"Exam Practice Questions"} sub={"What aspirants ask most when choosing which module to practise."} badge={`${examFaqs.length} Questions`} />

      <FaqList items={examFaqs} />
    </section>
  );

  const StudyGroupsSection = () => (
    <section className="ewt-section ewt-support-strip" aria-labelledby="ewt-community-heading">
      <div className="ewt-support-icon" aria-hidden="true">
        <FontAwesomeIcon icon={faUsers} />
      </div>
      <div className="ewt-support-copy">
        <span className="ewt-support-eyebrow">Community</span>
        <h2 id="ewt-community-heading">Exam alerts and daily passages</h2>
        <p>Notification updates, passage schedule PDFs and result announcements on the channel you already use.</p>
      </div>
      <div className="ewt-support-actions">
        <a
          href="https://t.me/TypingHubOfficial"
          target="_blank"
          rel="noopener noreferrer"
          className="th-btn th-btn--sm th-btn--secondary"
        >
          <FontAwesomeIcon icon={faTelegramPlane} aria-hidden="true" /> Telegram
        </a>
        <a
          href="https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V/?hl=en"
          target="_blank"
          rel="noopener noreferrer"
          className="th-btn th-btn--sm th-btn--secondary"
        >
          <FontAwesomeIcon icon={faWhatsapp} aria-hidden="true" /> WhatsApp
        </a>
        <a
          href="https://www.youtube.com/@TypingHub-TypingPracticeforSSC/videos"
          target="_blank"
          rel="noopener noreferrer"
          className="th-btn th-btn--sm th-btn--secondary"
        >
          <FontAwesomeIcon icon={faYoutube} aria-hidden="true" /> YouTube
        </a>
      </div>
    </section>
  );

  return (
    <div id="exam-wise-test-page" className="exam-wise-test-page th-scope">
      <Helmet>
        <title>Government Exam Typing Tests — SSC, RRB NTPC, High Court & Police | TypingHub</title>
        <meta name="description" content="Free, independent typing practice for SSC CGL DEST, SSC CHSL, RRB NTPC, Supreme Court JCA, High Court and Police exams, with Hindi and English passages." />
        <meta name="keywords" content="SSC CGL typing test, SSC CHSL typing test, RRB NTPC typing skill test, Supreme Court JCA typing test, Allahabad High Court typing test, UP Police typing test, government exam typing practice, Hindi Mangal Krutidev typing test, English typing speed test" />
        <link rel="canonical" href="https://typinghub.in/exam-wise-test" />
        <meta property="og:title" content="Government Exam Typing Tests — SSC, RRB NTPC, High Court & Police" />
        <meta property="og:description" content="Exam-style typing practice for SSC CGL, SSC CHSL, RRB NTPC, Supreme Court JCA, High Courts and Police exams. Independent and free to use." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://typinghub.in/exam-wise-test" />
        <meta property="og:image" content="https://typinghub.in/images/og/exam-wise-test.jpg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Government Exam Typing Tests — SSC, RRB NTPC, High Court & Police" />
        <meta name="twitter:description" content="Exam-style typing practice for SSC CGL, SSC CHSL, RRB NTPC, Supreme Court JCA, High Courts and Police exams. Independent and free to use." />
        <meta name="twitter:image" content="https://typinghub.in/images/og/exam-wise-test.jpg" />
        <meta name="robots" content="index, follow" />
        <meta name="author" content="TypingHub" />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: examFaqs.map(f => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a }
            }))
          })}
        </script>
      </Helmet>

      <UserAuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        modalType="login"
        redirectOnSuccess={true}
      />

      {/* Store header — with candidate account box */}
      <div className="ewt-store-header-wrap">
        <div className="ewt-top-bar">
          <div className="ewt-top-bar-inner">
            <div className="ewt-location-box">
              <FontAwesomeIcon icon={faAward} className="ewt-location-icon" aria-hidden="true" />
              <div className="ewt-location-text">
                <span className="ewt-subtext">Government Exam Standards</span>
                <strong className="ewt-maintext">Exam Skills Preparation</strong>
              </div>
            </div>

            <form
              className="ewt-search-container"
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                examGridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              <select
                className="ewt-category-dropdown"
                value={activeCategory}
                onChange={(e) => setActiveCategory(e.target.value)}
                aria-label="Select exam category"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat === 'All' ? 'All Exams' : cat}</option>
                ))}
              </select>

              <input
                type="text"
                id="examSearchInput"
                placeholder="Search exams — SSC CGL, High Court, Delhi Police, DSSSB..."
                aria-label="Search exam typing tests"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="ewt-search-input"
              />

              {searchTerm && (
                <>
                  <span className="ewt-search-count" aria-live="polite">{filteredExams.length} found</span>
                  <button type="button" className="ewt-clear-search" onClick={() => setSearchTerm('')} aria-label="Clear search">×</button>
                </>
              )}

              <button type="submit" className="ewt-search-submit-btn" title="Search exams" aria-label="Search exams">
                <FontAwesomeIcon icon={faSearch} aria-hidden="true" />
              </button>
            </form>

            {/* Right: Account Widget */}
            <div
              className="csh-account ewt-account"
              ref={accountRef}
              onBlur={event => {
                if (!event.currentTarget.contains(event.relatedTarget as Node)) setAccountOpen(false);
              }}
            >
              <button
                ref={triggerRef}
                type="button"
                className={`csh-account-trigger${user ? ' is-logged-in' : ''}`}
                aria-expanded={user ? accountOpen : undefined}
                aria-controls={user && accountOpen ? panelId : undefined}
                onClick={() => (user ? setAccountOpen(!accountOpen) : setIsAuthOpen(true))}
                title={user ? 'My Profile Options & Progress' : 'Sign In / Candidate Account'}
              >
                <span className={`csh-avatar${user ? ' is-signed-in' : ''}`} aria-hidden="true">
                  {user ? firstName.charAt(0).toUpperCase() : <FontAwesomeIcon icon={faUser} />}
                </span>
                <span className="csh-account-copy">
                  <span className="csh-subtext">{user ? `Hello, ${firstName}` : 'Hello, Sign In'}</span>
                  <strong className="csh-maintext">
                    {user ? 'My Account' : 'Account & Courses'}
                    {user && <FontAwesomeIcon icon={faChevronDown} aria-hidden="true" style={{ fontSize: 9, marginLeft: 4 }} />}
                  </strong>
                </span>
              </button>

              {/* Account Dropdown Drawer */}
              {user && accountOpen && (
                <div className="csh-account-panel" id={panelId}>
                  {/* User Identity Header Card */}
                  <div className="csh-profile-summary">
                    <div className="csh-avatar-wrap">
                      <span className="csh-avatar-large" aria-hidden="true">
                        {firstName.charAt(0).toUpperCase()}
                      </span>
                      <span className="csh-verified-badge" title="Verified Candidate">
                        <FontAwesomeIcon icon={faShieldAlt} />
                      </span>
                    </div>
                    <div className="csh-profile-meta">
                      <strong className="csh-user-name">{user.name || 'Candidate'}</strong>
                      <span className="csh-user-email">{user.email || user.mobile}</span>
                      <span className="csh-student-pill">
                        <FontAwesomeIcon icon={faAward} style={{ marginRight: 4 }} />
                        {isAdmin ? 'Administrator' : purchasedCourses?.length ? 'Enrolled Student' : 'Candidate Account'}
                      </span>
                    </div>
                  </div>

                  <div className="csh-dropdown-label">ACCOUNT OPTIONS</div>

                  <div className="csh-account-actions">
                    <button
                      type="button"
                      className="csh-action-btn"
                      onClick={() => {
                        setAccountOpen(false);
                        navigate(dashboardPath || '/user/dashboard');
                      }}
                    >
                      <span className="csh-action-icon-tile csh-icon-blue" aria-hidden="true">
                        <FontAwesomeIcon icon={faGraduationCap} />
                      </span>
                      <span className="csh-action-text">
                        <strong>{isAdmin ? 'Admin Dashboard' : 'Candidate Dashboard'}</strong>
                        <small>{isAdmin ? 'Manage platform' : 'Courses, validity & certificates'}</small>
                      </span>
                      <FontAwesomeIcon icon={faChevronRight} className="csh-action-arrow" aria-hidden="true" />
                    </button>

                    <div className="csh-divider" />

                    <button
                      type="button"
                      className="csh-action-btn csh-logout-btn"
                      onClick={() => {
                        setAccountOpen(false);
                        logout();
                      }}
                    >
                      <span className="csh-action-icon-tile csh-icon-red" aria-hidden="true">
                        <FontAwesomeIcon icon={faSignOutAlt} />
                      </span>
                      <span className="csh-action-text">
                        <strong>Sign Out</strong>
                        <small>End session</small>
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="ewt-subbar-nav">
          <div className="ewt-subbar-inner">
            <div className="ewt-category-pill-list">
              {categories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  className={`ewt-subbar-pill${activeCategory === cat ? ' active' : ''}`}
                  aria-pressed={activeCategory === cat}
                  onClick={() => setActiveCategory(cat)}
                >
                  <FontAwesomeIcon icon={CATEGORY_ICONS[cat] || faFileAlt} className="ewt-subbar-icon" aria-hidden="true" />
                  <span>{cat}</span>
                  <span className="ewt-pill-count">
                    {cat === 'All' ? examCards.length : examCards.filter(e => e.category === cat).length}
                  </span>
                </button>
              ))}
            </div>

            <div className="ewt-subbar-trust-tag">
              <FontAwesomeIcon icon={TRUST_PERKS[trustIndex].icon} className="ewt-trust-tag-icon" aria-hidden="true" />
              <span key={trustIndex} className="ewt-trust-tag-text">{TRUST_PERKS[trustIndex].text}</span>
            </div>
          </div>
        </div>
      </div>

      <section className="panel">
        {/* Page heading */}
        <div className="page-heading">
          <div className="page-heading-text">
            <h1>Government Exam Typing Tests</h1>
            <p>Pick your exam and practise on an exam-style mock set up from its notice: timing, language and error rules.</p>
          </div>
          <CurrentChristmasCourseOffer />
        </div>

        {/* Exams Grid */}
        <div className="exams-section" ref={examGridRef}>
          <section className="panel-container">
            {filteredExams.length > 0 ? (
              filteredExams.map(exam => {
                const courseId = courseForTestPath(exam.link);
                const courseRoute = courseId ? getCourseRoute(courseId) : null;
                const passageCount = courseId ? coursePassageTotal(courseId) : null;
                return (
                  <div
                    key={exam.id}
                    className="th-card exam-card has-exam-art google-anno-skip"
                    data-exam={exam.id}
                  >
                    {courseRoute && (
                      <Link
                        to={courseRoute}
                        className="ewt-card-course-ribbon"
                        aria-label={`View paid course for ${exam.title} with ${passageCount || '200+'} passages`}
                      >
                        <span>View Paid Course</span>
                        <span aria-hidden="true">↗</span>
                      </Link>
                    )}
                    <ExamCardArt scene={artForTestPath(exam.link)} />
                    <h3 className="exam-title">{exam.title}</h3>
                    <p className="exam-desc">{exam.description}</p>
                    <div className="ewt-card-actions">
                      {courseRoute && (
                        <span className="ewt-card-passage-count">{passageCount || '200+'} passages in the paid course</span>
                      )}
                      <Link to={exam.link} className="exam-start" aria-label={`Start free typing test for ${exam.title}`}>
                        Start Free Typing Test
                      </Link>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="no-results">
                <FontAwesomeIcon icon={faSearch} />
                <h3>No exams found</h3>
                <p>Try adjusting your search or category filter</p>
              </div>
            )}
          </section>
        </div>
      </section>

      {/* Internal links out to the rest of the site — the exam grid above only
          links to the 35 exam pages. */}
      {/* Fixed ad slots: after the exam list and before the FAQ, never among cards (AdSlot). */}
      <AdSlot kind="display" />

      <section className="ewt-section ewt-links" aria-labelledby="ewt-links-heading">
        <SectionHead id="ewt-links-heading" icon={faBook} title={"Where to Go Next"} sub={"Build speed first, then come back and sit the mock for your exam."} badge={'Next Steps'} />

        <div className="th-grid ewt-links-grid">
          <Link to="/typing-test" className="ewt-link-card">
            <span className="th-icon blue ewt-link-icon"><FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /></span>
            <span className="ewt-link-text">
              <span className="ewt-link-title">Free Typing Test</span>
              <span className="ewt-link-note">Unlimited practice on the same engine</span>
            </span>
          </Link>
          <Link to="/create-test" className="ewt-link-card">
            <span className="th-icon green ewt-link-icon"><FontAwesomeIcon icon={faFileAlt} aria-hidden="true" /></span>
            <span className="ewt-link-text">
              <span className="ewt-link-title">Custom Test Creator</span>
              <span className="ewt-link-note">Your own passage, timer and rules</span>
            </span>
          </Link>
          <Link to="/typing-certificate-test" className="ewt-link-card">
            <span className="th-icon orange ewt-link-icon"><FontAwesomeIcon icon={faCertificate} aria-hidden="true" /></span>
            <span className="ewt-link-text">
              <span className="ewt-link-title">Typing Certificate</span>
              <span className="ewt-link-note">Clear 3 stages for a verified PDF</span>
            </span>
          </Link>
          <Link to="/live-typing-test" className="ewt-link-card">
            <span className="th-icon purple ewt-link-icon"><FontAwesomeIcon icon={faClock} aria-hidden="true" /></span>
            <span className="ewt-link-text">
              <span className="ewt-link-title">Live Typing Test</span>
              <span className="ewt-link-note">Scheduled, same passage for all</span>
            </span>
          </Link>
          <Link to="/typing-course" className="ewt-link-card">
            <span className="th-icon blue ewt-link-icon"><FontAwesomeIcon icon={faGraduationCap} aria-hidden="true" /></span>
            <span className="ewt-link-text">
              <span className="ewt-link-title">Typing Course</span>
              <span className="ewt-link-note">Structured lessons to exam speed</span>
            </span>
          </Link>
          <Link to="/blog" className="ewt-link-card">
            <span className="th-icon green ewt-link-icon"><FontAwesomeIcon icon={faBook} aria-hidden="true" /></span>
            <span className="ewt-link-text">
              <span className="ewt-link-title">Typing Guides</span>
              <span className="ewt-link-note">Exam patterns explained in detail</span>
            </span>
          </Link>
          {relatedGuidesForRoute('exam-wise-test').map((guide) => (
            <Link key={guide.path} to={guide.path} className="ewt-link-card">
              <span className="th-icon orange ewt-link-icon"><FontAwesomeIcon icon={faFileAlt} aria-hidden="true" /></span>
              <span className="ewt-link-text">
                <span className="ewt-link-title">{guide.title}</span>
                <span className="ewt-link-note">{guide.sub}</span>
              </span>
            </Link>
          ))}
          <Link to="/faq" className="ewt-link-card">
            <span className="th-icon purple ewt-link-icon"><FontAwesomeIcon icon={faQuestionCircle} aria-hidden="true" /></span>
            <span className="ewt-link-text">
              <span className="ewt-link-title">All FAQs</span>
              <span className="ewt-link-note">Speed, accuracy and certificates</span>
            </span>
          </Link>
          <Link to="/certificate" className="ewt-link-card">
            <span className="th-icon blue ewt-link-icon"><FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /></span>
            <span className="ewt-link-text">
              <span className="ewt-link-title">Verify a Certificate</span>
              <span className="ewt-link-note">Check any TypingHub QR code</span>
            </span>
          </Link>
        </div>
      </section>

      <KeyFeaturesSection />
      <AdSlot kind="in-article" />
      <WhyExamSpecificSection />
      <PreparationTipsSection />
      <AdSlot kind="display" />
      <FAQSection />
      <AdSlot kind="multiplex" />
      <StudyGroupsSection />
    </div>
  );
};

export default ExamWiseTest;
