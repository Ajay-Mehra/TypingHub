import React from 'react';
import AdSlot from './AdSlot';
import { Link, useLocation } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faInfoCircle, 
  faListAlt, 
  faBuilding, 
  faCheckCircle, 
  faDesktop, 
  faClipboardList, 
  faGraduationCap, 
  faCalendarAlt, 
  faWheelchair, 
  faExclamationTriangle, 
  faLightbulb, 
  faQuestionCircle, 
  faExternalLinkAlt,
  faChevronRight,
  faBalanceScale,
  faClock,
  faGaugeHigh,
  faFileLines,
  faBullseye,
  faKeyboard,
  faChartBar,
  faLanguage,
  faUserTie,
  faShieldAlt
} from '@fortawesome/free-solid-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { ExamInfoData, ListCardData, NumberedTipsSectionData } from '../../types/examInfo';
import { relatedGuidesForExamName } from '../../data/examRelatedGuides';
import { examReferences } from '../../data/examReferences';
import { courseForTestPath } from '../../utils/examCourseMap';
import { getCourseRoute } from '../../utils/coursePlans';
import SectionHead from './SectionHead';
import FaqList from './FaqList';
import ExamGuideCommon from './ExamGuideCommon';
import '../../styles/th-system.css';
import './ExamInfoContent.css';

interface ExamInfoContentProps {
  data: ExamInfoData;
}

/* Month the exam pages were last checked against their notices */
const LAST_REVIEWED = 'October 2026';

/* Section icon map — each section gets a unique icon */
const sectionIcons = [
  faInfoCircle,       // 0 Overview
  faListAlt,          // 1 Basic Details
  faBuilding,         // 2 Eligible Posts
  faCheckCircle,      // 3 Qualifying Standards
  faDesktop,          // 4 Test Pattern
  faClipboardList,    // 5 Guidelines
  faGraduationCap,    // 6 Preparation Tips
  faCalendarAlt,      // 7 Test Day Instructions
  faWheelchair,       // 8 PWD Accommodations
  faExclamationTriangle, // 9 Common Mistakes
  faLightbulb,        // 10 Pro Tips
  faBalanceScale,     // 11 Error Evaluation Rules
  faQuestionCircle,   // 12 FAQs
  faExternalLinkAlt,  // 13 Related Tests
  faExclamationTriangle, // 14 Disclaimer
];

/* Basic-detail tiles: the data carries the same keyboard emoji on every card
   (and it renders as an empty box where no emoji font exists), so the icon is
   chosen from the label instead. */
const detailIconRules: Array<[RegExp, IconDefinition]> = [
  [/duration|timer|time|timing|session/i, faClock],
  [/keyboard/i, faKeyboard],
  [/speed|wpm|kdph|key depression|keystroke/i, faGaugeHigh],
  [/accura|error|mistake/i, faBullseye],
  [/language|hindi|english|font|script/i, faLanguage],
  [/passage|text|content|matter/i, faFileLines],
  [/keyboard|layout|setup|software|interface|device/i, faKeyboard],
  [/report|scor|mark|result|evaluat/i, faChartBar],
  [/nature|qualif|status|stage/i, faCheckCircle],
  [/post|court|board|body|organi|recruit|department/i, faBuilding],
  [/notice|rule|instruction|eligib/i, faClipboardList],
];
const detailIcon = (label: string) =>
  (detailIconRules.find(([re]) => re.test(label)) || [null, faInfoCircle])[1];

/* Sections are optional per exam, so a position-based icon drifts (the FAQ
   could end up with the "external link" icon). Pick by title first. */
const sectionIconRules: Array<[RegExp, IconDefinition]> = [
  [/overview/i, faInfoCircle],
  [/question|faq/i, faQuestionCircle],
  [/disclaimer|official notification/i, faExclamationTriangle],
  [/guide/i, faLightbulb],
  [/other|related|popular/i, faExternalLinkAlt],
  [/mistake/i, faExclamationTriangle],
  [/tip|strategy|practise|practice/i, faGraduationCap],
  [/accommodat|pwd/i, faWheelchair],
  [/test day|before your|exam day/i, faCalendarAlt],
  [/error|report|analysis/i, faBalanceScale],
  [/standard|qualif|eligib/i, faCheckCircle],
  [/pattern|software|setting/i, faDesktop],
  [/post|preference/i, faBuilding],
  [/detail/i, faListAlt],
];
const sectionIconFor = (title: string, idx: number) =>
  (sectionIconRules.find(([re]) => re.test(title)) || [null, sectionIcons[idx] || faInfoCircle])[1];

/* Section heading in the shared SectionHead pattern used by Home, the typing
   test and the trust pages. The first overview title is the page h1. */
const SectionHeading: React.FC<{ title: string; sectionIdx: number; as?: 'h1' | 'h2'; badge?: string }> = ({
  title,
  sectionIdx,
  as = 'h2',
  badge
}) => (
  <SectionHead
    id={`exam-info-${sectionIdx}`}
    as={as}
    icon={sectionIconFor(title, sectionIdx)}
    title={title}
    badge={badge}
  />
);

const ExamInfoContent: React.FC<ExamInfoContentProps> = ({ data }) => {
  const relatedGuides = relatedGuidesForExamName(data.examName);
  // Free exam page -> its own paid course (course pages render this too; no match there)
  const examCourseId = courseForTestPath(useLocation().pathname);
  const coursePath = examCourseId ? getCourseRoute(examCourseId) : undefined;
  const reference = examReferences[data.examName];
  const guideId = `exam-guide-${data.examName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const sectionId = (name: string) => `${guideId}-${name}`;
  /* A list group as a Home-style feature card: tinted icon tile and pill in
     the group's colour, the title, then the points. */
  const groupLook: Record<string, { color: string; icon: IconDefinition; pill: string }> = {
    'card-ok': { color: 'green', icon: faCheckCircle, pill: 'Do' },
    'card-warn': { color: 'orange', icon: faExclamationTriangle, pill: 'Avoid' },
    'card-info': { color: 'blue', icon: faInfoCircle, pill: 'Note' },
    'card-amber': { color: 'purple', icon: faLightbulb, pill: 'Tip' },
    'card-neutral': { color: 'blue', icon: faClipboardList, pill: 'Check' },
  };
  const renderListCard = (card: ListCardData, themeClass?: string) => {
    // The points themselves decide when they all agree (all ✗ = "Avoid")
    const allWarn = card.items.length > 0 && card.items.every((i) => i.badgeType === 'warn');
    const allOk = card.items.length > 0 && card.items.every((i) => i.badgeType === 'ok');
    const theme = allWarn ? 'card-warn' : allOk ? 'card-ok' : themeClass || 'card-neutral';
    const look = groupLook[theme] || groupLook['card-neutral'];
    return (
    <div className={`th-card th-feature-card exam-group-card ${look.color}`}>
      <div className={`th-icon ${look.color}`}><FontAwesomeIcon icon={look.icon} aria-hidden="true" /></div>
      <h3>{card.title}</h3>
      <ul className="checklist">
        {card.items.map((item, idx) => {
          const badgeType = item.badgeType || 'info';
          return (
            <li key={idx}>
              {item.badge ? (
                <span className={`check ${badgeType}`}>{item.badge}</span>
              ) : (
                <span className={`check ${badgeType}`}>
                  {badgeType === 'ok' ? '✓' : badgeType === 'warn' ? '✗' : 'i'}
                </span>
              )}
              <span>
                {item.highlight && <strong>{item.highlight}: </strong>}
                {item.text}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
    );
  };

  /* Detect card theme from title or badge types */
  const detectCardTheme = (card: ListCardData): string => {
    const titleLower = card.title.toLowerCase();
    if (titleLower.includes('allowed') && !titleLower.includes('not')) return 'card-ok';
    if (titleLower.includes('not allowed') || titleLower.includes('not ')) return 'card-warn';
    if (titleLower.includes('full mistake') || titleLower.includes('full error')) return 'card-warn';
    if (titleLower.includes('half mistake') || titleLower.includes('half error')) return 'card-info';
    if (titleLower.includes('step') || titleLower.includes('process')) return 'card-info';
    if (titleLower.includes('strategy') || titleLower.includes('tips') || titleLower.includes('content')) return 'card-amber';
    if (titleLower.includes('before')) return 'card-ok';
    if (titleLower.includes('during')) return 'card-info';
    if (titleLower.includes('practice') && card.items.every(i => i.badgeType === 'warn')) return 'card-warn';
    if (titleLower.includes('mindset')) return 'card-amber';
    if (titleLower.includes('during test') && card.items.every(i => i.badgeType === 'warn')) return 'card-warn';
    
    /* Fallback: detect by majority badge type */
    const types = card.items.map(i => i.badgeType || 'info');
    const okCount = types.filter(t => t === 'ok').length;
    const warnCount = types.filter(t => t === 'warn').length;
    if (warnCount > okCount && warnCount > types.length / 2) return 'card-warn';
    if (okCount > warnCount && okCount > types.length / 2) return 'card-ok';
    return 'card-neutral';
  };

  /* Columns that divide the tips evenly, so no row ends with a gap */
  const tipCols = (n: number) => (n <= 2 ? n : n % 4 === 0 ? 4 : n % 3 === 0 ? 3 : n === 5 ? 5 : 4);
  const tipColors = ['blue', 'green', 'orange', 'purple'];
  const renderTipsList = (tipsData: NumberedTipsSectionData) => (
    <div
      className="th-grid exam-tip-grid"
      style={{ '--cols': tipCols(tipsData.tips.length) } as React.CSSProperties}
    >
      {tipsData.tips.map((tip, idx) => {
        const c = tipColors[idx % tipColors.length];
        return (
          <div key={idx} className={`th-card th-feature-card exam-tip-card ${c}`}>
            <div className={`th-icon ${c} exam-tip-num`}>{tip.num}</div>
            {tip.title && <h3>{tip.title}</h3>}
            <p>{tip.text}</p>
          </div>
        );
      })}
    </div>
  );

  const faqs = [...(data.uniqueFaqs || []), ...(data.faqs || [])];
  const hiddenShared = new Set(data.sharedSectionsHidden || []);
  const shows = (key: 'guidelines' | 'testDayInstructions' | 'pwdAccommodations' | 'commonMistakes') => !hiddenShared.has(key);
  const shortcuts = [
    { key: 'overview', label: 'Overview', show: !!data.overview?.length },
    { key: 'details', label: 'Key details', show: !!data.basicDetails?.length },
    { key: 'standards', label: 'Standards', show: !!data.qualifyingStandards },
    { key: 'pattern', label: 'Test pattern', show: !!data.testPattern },
    { key: 'practice', label: 'Preparation', show: true },
    { key: 'faq', label: 'FAQs', show: faqs.length > 0 },
    { key: 'sources', label: 'Official references', show: !!reference || !!data.disclaimer },
  ].filter((item) => item.show);
  let sectionCounter = 0;

  return (
    <>
    {/* Desktop-only ad below the typing test, clear of its buttons (AdSlot). */}
    <AdSlot kind="below-test" />
    <div className="exam-info-container th-scope">
      <div className="exam-info-panel">
        <div className="exam-guide-masthead">
          <span><FontAwesomeIcon icon={faFileLines} aria-hidden="true" /> Candidate information guide</span>
          <span className="exam-guide-masthead-pill"><FontAwesomeIcon icon={faShieldAlt} aria-hidden="true" /> TypingHub · Independent practice platform</span>
        </div>
        <nav className="exam-guide-nav" aria-label={`${data.examName} guide sections`}>
          {shortcuts.map((item) => <a key={item.key} href={`#${sectionId(item.key)}`}>{item.label}</a>)}
        </nav>
        {/* 1. Exam Overview: lead paragraph, middle text, and the last paragraph as
               a highlighted note (the typing-test page's info-note pattern) */}
        {data.overview && data.overview.length > 0 && (
          <div className="info-subsection exam-overview" id={sectionId('overview')}>
            <SectionHeading as="h1" title={`${data.examName} — Exam Overview`} sectionIdx={sectionCounter++} badge="Exam & practice guide" />
            <div className="exam-overview-layout">
            <div className="exam-overview-copy">
            <p className="exam-lead" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(data.overview[0]) }} />
            {data.overview.slice(1, -1).map((para, idx) => (
              <p key={idx} className="intro-text" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(para) }} />
            ))}
            {data.overview.length > 1 && (
              <div className="exam-note">
                <FontAwesomeIcon icon={faLightbulb} className="exam-note-icon" aria-hidden="true" />
                <p dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(data.overview[data.overview.length - 1]) }} />
              </div>
            )}
            </div>
            {reference && <aside className="exam-reference-summary" aria-label="Recruitment reference scope">
              <span className="exam-reference-label"><FontAwesomeIcon icon={faBuilding} aria-hidden="true" /> Reference scope</span>
              <strong>{reference.scope}</strong>
              <p>{reference.summary}</p>
              <a href={`#${sectionId('sources')}`}>Read sources &amp; instructions <FontAwesomeIcon icon={faChevronRight} aria-hidden="true" /></a>
            </aside>}
            </div>
          </div>
        )}

        {/* How this exam differs: numbered point cards */}
        {data.whatDiffers && data.whatDiffers.length > 0 && (
          <div className="info-subsection">
            <SectionHeading title="How this exam differs" sectionIdx={sectionCounter++} badge={`${data.whatDiffers.length} Points`} />
            <div className="exam-point-grid" style={{ '--cols': Math.min(data.whatDiffers.length, 3) } as React.CSSProperties}>
              {data.whatDiffers.map((para, idx) => (
                <div key={idx} className="exam-point-card">
                  <span className="exam-point-num">{idx + 1}</span>
                  <p>{para}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. Basic Details: one clean table, like the typing-test requirements table */}
        {data.basicDetails && data.basicDetails.length > 0 && (
          <div className="info-subsection" id={sectionId('details')}>
            <SectionHeading title={data.basicDetailsTitle || 'Basic Details'} sectionIdx={sectionCounter++} badge={`${data.basicDetails.length} Key Facts`} />
            <div className="exam-table-wrap">
              <table className="exam-table exam-facts-table" aria-label={`${data.examName} key details`}>
                <thead>
                  <tr>
                    <th scope="col">Detail</th>
                    <th scope="col">Value</th>
                    <th scope="col">Note</th>
                  </tr>
                </thead>
                <tbody>
                  {data.basicDetails.map((item, idx) => (
                    <tr key={idx}>
                      <th scope="row">
                        <FontAwesomeIcon icon={detailIcon(item.label)} className="exam-table-icon" aria-hidden="true" />
                        {item.label}
                      </th>
                      <td className="exam-table-value">{item.value}</td>
                      <td className="exam-table-note">{item.sub}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <AdSlot kind="in-article" />

        {/* 3. Eligible Posts: one list box */}
        {data.eligiblePosts && (
          <div className="info-subsection">
            <SectionHeading title={data.eligiblePosts.title || 'Posts Requiring Skill Test'} sectionIdx={sectionCounter++} badge={`${data.eligiblePosts.posts.length} ${data.eligiblePosts.posts.length === 1 ? 'Post' : 'Posts'}`} />
            <ul className={`exam-list-box${data.eligiblePosts.posts.length > 1 ? ' is-two-col' : ''}`}>
              {data.eligiblePosts.posts.map((post, idx) => (
                <li key={idx}>
                  <FontAwesomeIcon icon={faUserTie} className="exam-list-icon is-post" aria-hidden="true" />
                  <span>{post}</span>
                </li>
              ))}
            </ul>
            {data.eligiblePosts.footerNote && (
              <div className="exam-note">
                <FontAwesomeIcon icon={faInfoCircle} className="exam-note-icon" aria-hidden="true" />
                <p>{data.eligiblePosts.footerNote}</p>
              </div>
            )}
          </div>
        )}

        {/* 4. Qualifying Standards: full-width table, caution note, then the notes */}
        {data.qualifyingStandards && (
          <div className="info-subsection" id={sectionId('standards')}>
            <SectionHeading title={data.qualifyingStandards.title || 'Eligibility & Qualifying Standards'} sectionIdx={sectionCounter++} />
            {data.qualifyingStandards.tableRows && (
              <div className="exam-table-wrap">
                <table className="exam-table exam-standards-table" aria-label={data.qualifyingStandards.title || 'Qualifying standards'}>
                  <thead>
                    <tr>
                      {(data.qualifyingStandards.tableHeaders || ['Category', 'Requirement', 'Status']).map((th, idx) => (
                        <th key={idx} scope="col">{th}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.qualifyingStandards.tableRows.map((row, idx) => (
                      <tr key={idx}>
                        <th scope="row">{row.category}</th>
                        <td data-label={data.qualifyingStandards?.tableHeaders?.[1] || 'Requirement'}>{row.requirement}</td>
                        <td data-label={data.qualifyingStandards?.tableHeaders?.[2] || 'Status'}>
                          <span className={`exam-status is-${row.statusBadge.type}`}>{row.statusBadge.text}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {data.qualifyingStandards.tableFooter && (
              <div className="exam-note is-caution">
                <FontAwesomeIcon icon={faExclamationTriangle} className="exam-note-icon" aria-hidden="true" />
                <p>{data.qualifyingStandards.tableFooter}</p>
              </div>
            )}
            {data.qualifyingStandards.notes && data.qualifyingStandards.notes.length > 0 && (
              <>
                {data.qualifyingStandards.tableRows && <h3 className="exam-subhead">Important qualifying notes</h3>}
                <ul className={`exam-list-box${data.qualifyingStandards.notes.length > 1 ? ' is-two-col' : ''}`}>
                  {data.qualifyingStandards.notes.map((note, idx) => (
                    <li key={idx}>
                      <FontAwesomeIcon
                        icon={note.isWarning ? faExclamationTriangle : faCheckCircle}
                        className={`exam-list-icon ${note.isWarning ? 'is-caution' : 'is-ok'}`}
                        aria-hidden="true"
                      />
                      <span>{note.text}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}

        {/* 5. Test Pattern */}
        {data.testPattern && (
          <div className="info-subsection" id={sectionId('pattern')}>
            <SectionHeading title={data.testPattern.title || 'Test Pattern & Software'} sectionIdx={sectionCounter++} />
            <div className="two-col exam-group-grid">
              {renderListCard(data.testPattern.card1, detectCardTheme(data.testPattern.card1))}
              {renderListCard(data.testPattern.card2, detectCardTheme(data.testPattern.card2))}
            </div>
          </div>
        )}

        {/* 6. Guidelines */}
        {data.guidelines && shows('guidelines') && (
          <div className="info-subsection">
            <SectionHeading title={data.guidelines.title || 'Important Guidelines'} sectionIdx={sectionCounter++} />
            <div className="two-col exam-group-grid">
              {renderListCard(data.guidelines.card1, detectCardTheme(data.guidelines.card1))}
              {renderListCard(data.guidelines.card2, detectCardTheme(data.guidelines.card2))}
            </div>
          </div>
        )}

        <AdSlot kind="in-article" />

        {/* 7. Preparation Tips */}
        {data.preparationTips && (
          <div className="info-subsection">
            <SectionHeading title={data.preparationTips.title || 'Preparation Tips & Strategy'} sectionIdx={sectionCounter++} />
            {'col1Tips' in data.preparationTips ? (
              <div className="exam-tip-groups">
                {data.preparationTips.col1Title && <h3 className="exam-subhead">{data.preparationTips.col1Title}</h3>}
                {renderTipsList({ tips: data.preparationTips.col1Tips })}
                {data.preparationTips.col2Title && <h3 className="exam-subhead">{data.preparationTips.col2Title}</h3>}
                {renderTipsList({ tips: data.preparationTips.col2Tips })}
              </div>
            ) : (
              renderTipsList(data.preparationTips)
            )}
          </div>
        )}

        {/* 8. Test Day Instructions */}
        {data.testDayInstructions && shows('testDayInstructions') && (
          <div className="info-subsection">
            <SectionHeading title={data.testDayInstructions.title || 'Test Day Instructions'} sectionIdx={sectionCounter++} />
            <div className="two-col exam-group-grid">
              {renderListCard(data.testDayInstructions.card1, detectCardTheme(data.testDayInstructions.card1))}
              {renderListCard(data.testDayInstructions.card2, detectCardTheme(data.testDayInstructions.card2))}
            </div>
          </div>
        )}

        {/* 9. PWD Accommodations */}
        {data.pwdAccommodations && shows('pwdAccommodations') && (
          <div className="info-subsection">
            <SectionHeading title={data.pwdAccommodations.title || 'PWD & Special Accommodations'} sectionIdx={sectionCounter++} />
            <div className="two-col exam-group-grid">
              {renderListCard(data.pwdAccommodations.card1, detectCardTheme(data.pwdAccommodations.card1))}
              {renderListCard(data.pwdAccommodations.card2, detectCardTheme(data.pwdAccommodations.card2))}
            </div>
          </div>
        )}

        {/* 10. Common Mistakes */}
        {hiddenShared.size > 0 && (
          <div className="info-subsection">
            <SectionHeading title="Exam-Day Rules, Accommodations & Common Mistakes" sectionIdx={sectionCounter++} />
            <div className="inner-card card-info">
              <h3>{`Check the official ${data.examName} notice`}</h3>
              <ul className="checklist">
                <li>
                  <span className="check info">i</span>
                  <span>Reporting time, identity documents, the keyboard and software provided, scribe or compensatory-time provisions, and how mistakes are counted are set by the recruiting body. The current notification and your admit card override any general advice.</span>
                </li>
                <li>
                  <span className="check info">i</span>
                  <span><strong>General questions: </strong>Backspace rules, keyboard layouts and Hindi fonts are answered in the <Link to="/faq">typing exam FAQ</Link>.</span>
                </li>
                <li>
                  <span className="check info">i</span>
                  <span><strong>Routines and drills: </strong>scoring rules, accuracy drills and test-day routines are in our <Link to="/blog">exam guides</Link>.</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {data.commonMistakes && shows('commonMistakes') && (
          <div className="info-subsection">
            <SectionHeading title={data.commonMistakes.title || 'Common Mistakes to Avoid'} sectionIdx={sectionCounter++} />
            <div className="three-col exam-group-grid">
              {renderListCard(data.commonMistakes.card1, detectCardTheme(data.commonMistakes.card1))}
              {renderListCard(data.commonMistakes.card2, detectCardTheme(data.commonMistakes.card2))}
              {renderListCard(data.commonMistakes.card3, detectCardTheme(data.commonMistakes.card3))}
            </div>
          </div>
        )}

        {/* 11. Pro Tips */}
        {data.proTips && (
          <div className="info-subsection">
            <SectionHeading title={data.proTips.title || 'Pro Tips for Success'} sectionIdx={sectionCounter++} />
            {renderTipsList(data.proTips)}
          </div>
        )}

        {/* 12. Error Evaluation Rules */}
        {data.errorEvaluationRules && (
          <div className="info-subsection">
            <SectionHeading title={data.errorEvaluationRules.title || 'TypingHub Practice Error Analysis'} sectionIdx={sectionCounter++} />
            <div className="two-col exam-group-grid">
              {renderListCard(data.errorEvaluationRules.card1, 'card-warn')}
              {renderListCard(data.errorEvaluationRules.card2, 'card-info')}
            </div>
          </div>
        )}

        {/* 12b. Shared guide: scoring, 4-week plan, how to use the mock */}
        <div className="exam-shared-guide" id={sectionId('practice')}>
          <ExamGuideCommon examName={data.examName} coursePath={coursePath} />
        </div>

        {/* 13. FAQs — the shared Home-style FAQ cards */}
        {faqs.length > 0 && (
          <div className="info-subsection" id={sectionId('faq')}>
            <SectionHeading title={`Frequently Asked Questions (${data.examName})`} sectionIdx={sectionCounter++} badge={`${faqs.length} Questions`} />
            <div className="th-scope exam-info-faq">
              <FaqList items={faqs.map((faq, idx) => ({ topic: faq.tag || `FAQ ${idx + 1}`, q: faq.q, a: faq.a }))} />
            </div>
          </div>
        )}

        <AdSlot kind="multiplex" />

        {/* 14. Related guides — send test traffic to unique articles */}
        {relatedGuides.length > 0 && (
          <div className="info-subsection">
            <SectionHeading title={`Exam guides for ${data.examName}`} sectionIdx={sectionCounter++} badge={`${relatedGuides.length} Guides`} />
            <p className="intro-text">Read the scoring rules before the next attempt. These pages match this exam, not a generic typing blog.</p>
            <div className="related-tests-grid">
              {relatedGuides.map((guide) => (
                <Link key={guide.path} to={guide.path} className="related-test-chip">
                  <span className="th-icon blue chip-icon"><FontAwesomeIcon icon={faLightbulb} aria-hidden="true" /></span>
                  <div className="chip-content">
                    <span className="chip-title">{guide.title}</span>
                    <span className="chip-sub">{guide.sub}</span>
                  </div>
                  <span className="chip-arrow">
                    <FontAwesomeIcon icon={faChevronRight} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* 15. Related Tests */}
        {data.relatedTests && data.relatedTests.length > 0 && (
          <div className="info-subsection">
            <SectionHeading title="Practice Other Popular Government Typing Tests" sectionIdx={sectionCounter++} badge={`${data.relatedTests.length} Tests`} />
            <p className="intro-text">Enhance your typing speed across all major Central &amp; State Level skill tests:</p>
            <div className="related-tests-grid">
              {data.relatedTests.map((chip, idx) => (
                <Link key={idx} to={chip.path} className="related-test-chip">
                  <span className="th-icon green chip-icon"><FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /></span>
                  <div className="chip-content">
                    <span className="chip-title">{chip.title}</span>
                    <span className="chip-sub">{chip.sub}</span>
                  </div>
                  <span className="chip-arrow">
                    <FontAwesomeIcon icon={faChevronRight} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* 16. Disclaimer */}
        {(reference || data.disclaimer) && (
          <div className="info-subsection" id={sectionId('sources')}>
            <SectionHeading title="Official References & Recruitment Instructions" sectionIdx={sectionCounter++} badge={reference?.scope} />
            {reference && <>
              <p className="intro-text">{reference.summary}</p>
              <ul className="exam-source-list">
                {reference.sources.map((source) => <li key={source.url}>
                  <FontAwesomeIcon icon={faFileLines} aria-hidden="true" />
                  <div><a href={source.url} target="_blank" rel="noopener noreferrer">{source.title} <FontAwesomeIcon icon={faExternalLinkAlt} aria-hidden="true" /><span className="exam-sr-only"> (opens in a new tab)</span></a><p>{source.note}</p></div>
                </li>)}
              </ul>
            </>}
            <div className="exam-notice">
              <div className="exam-notice-head">
                <FontAwesomeIcon icon={faExclamationTriangle} aria-hidden="true" />
                <strong>Always verify with the latest official notification before your exam.</strong>
              </div>
              <p className="exam-notice-body">{data.disclaimer?.text || 'TypingHub is an independent practice platform. Your recruitment notice and subsequent instructions determine the examination rules.'}</p>
              {!reference && data.disclaimer?.officialUrl && <div className="exam-notice-foot">
                  <a className="exam-notice-link" href={data.disclaimer.officialUrl} target="_blank" rel="noopener noreferrer">
                    {data.disclaimer.officialLabel || 'Official recruitment website'}
                    <FontAwesomeIcon icon={faExternalLinkAlt} aria-hidden="true" />
                  </a>
              </div>}
            </div>
          </div>
        )}

        {/* Review line, as at the foot of About Us */}
        <p className="exam-guide-reviewed">Last reviewed {LAST_REVIEWED} · TypingHub, New Delhi</p>
      </div>
    </div>
    </>
  );
};

export default ExamInfoContent;
