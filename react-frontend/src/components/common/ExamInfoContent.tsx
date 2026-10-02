import React from 'react';
import { Link } from 'react-router-dom';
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
  faBalanceScale
} from '@fortawesome/free-solid-svg-icons';
import { ExamInfoData, ListCardData, NumberedTipsSectionData } from '../../types/examInfo';
import { relatedGuidesForExamName } from '../../data/examRelatedGuides';
import { isPhoneViewport } from '../../utils/phoneLayout';
import './ExamInfoContent.css';

interface ExamInfoContentProps {
  data: ExamInfoData;
}

/* Accent color cycle for section heading icon badges */
const accentCycle = ['accent-blue', 'accent-green', 'accent-orange', 'accent-purple'] as const;
const getAccent = (idx: number) => accentCycle[idx % accentCycle.length];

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

/* Reusable Section Heading with icon badge. First overview title is the page h1. */
const SectionHeading: React.FC<{ title: string; sectionIdx: number; as?: 'h1' | 'h2' }> = ({
  title,
  sectionIdx,
  as: Tag = 'h2'
}) => (
  <div className="section-heading">
    <div className={`heading-icon-badge ${getAccent(sectionIdx)}`}>
      <FontAwesomeIcon icon={sectionIcons[sectionIdx] || faInfoCircle} />
    </div>
    <Tag>{title}</Tag>
  </div>
);

const ExamInfoContent: React.FC<ExamInfoContentProps> = ({ data }) => {
  const relatedGuides = relatedGuidesForExamName(data.examName);
  // FAQ answers start collapsed on phones only; desktop and crawlers see them open.
  const [faqOpen] = React.useState(() => !isPhoneViewport());
  /* Render a list card with contextual theme class */
  const renderListCard = (card: ListCardData, themeClass?: string) => (
    <div className={`inner-card ${themeClass || 'card-neutral'}`}>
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

  const renderTipsList = (tipsData: NumberedTipsSectionData) => (
    <ul className="tips-list">
      {tipsData.tips.map((tip, idx) => (
        <li key={idx}>
          <span className="tip-num">{tip.num}</span>
          <span>
            {tip.title && <strong>{tip.title}: </strong>}
            {tip.text}
          </span>
        </li>
      ))}
    </ul>
  );

  const faqs = [...(data.uniqueFaqs || []), ...(data.faqs || [])];
  const hiddenShared = new Set(data.sharedSectionsHidden || []);
  const shows = (key: 'guidelines' | 'testDayInstructions' | 'pwdAccommodations' | 'commonMistakes') => !hiddenShared.has(key);
  let sectionCounter = 0;

  return (
    <div className="exam-info-container">
      <div className="exam-info-panel">
        {/* 1. Exam Overview */}
        {data.overview && data.overview.length > 0 && (
          <div className="info-subsection">
            <SectionHeading as="h1" title={`${data.examName} — Exam Overview`} sectionIdx={sectionCounter++} />
            {data.overview.map((para, idx) => (
              <p key={idx} className="intro-text" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(para) }} />
            ))}
          </div>
        )}

        {data.whatDiffers && data.whatDiffers.length > 0 && (
          <div className="info-subsection">
            <SectionHeading title="How this exam differs" sectionIdx={sectionCounter++} />
            {data.whatDiffers.map((para, idx) => (
              <p key={idx} className="intro-text">{para}</p>
            ))}
          </div>
        )}

        {/* 2. Basic Details */}
        {data.basicDetails && data.basicDetails.length > 0 && (
          <div className="info-subsection">
            <SectionHeading title={data.basicDetailsTitle || 'Basic Details'} sectionIdx={sectionCounter++} />
            <div className="details-grid">
              {data.basicDetails.map((item, idx) => (
                <div key={idx} className="detail-card">
                  <div className="detail-card-icon">{item.icon}</div>
                  <div className="detail-card-label">{item.label}</div>
                  <div className="detail-card-value">{item.value}</div>
                  {item.sub && <div className="detail-card-sub">{item.sub}</div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Eligible Posts */}
        {data.eligiblePosts && (
          <div className="info-subsection">
            <SectionHeading title={data.eligiblePosts.title || 'Posts Requiring Skill Test'} sectionIdx={sectionCounter++} />
            <div className="posts-list">
              {data.eligiblePosts.posts.map((post, idx) => (
                <span key={idx} className="post-pill">{post}</span>
              ))}
            </div>
            {data.eligiblePosts.footerNote && (
              <p className="footer-note">
                <span>ℹ️</span>
                <span>{data.eligiblePosts.footerNote}</span>
              </p>
            )}
          </div>
        )}

        {/* 4. Qualifying Standards */}
        {data.qualifyingStandards && (
          <div className="info-subsection">
            <SectionHeading title={data.qualifyingStandards.title || 'Eligibility & Qualifying Standards'} sectionIdx={sectionCounter++} />
            <div className="two-col">
              {data.qualifyingStandards.tableRows && (
                <div className="inner-card card-info table-card">
                  <h3>Category-wise Standards</h3>
                  <div className="table-responsive-wrapper">
                    <table className="standards-table">
                      <thead>
                        <tr>
                          {(data.qualifyingStandards.tableHeaders || ['Category', 'Requirement', 'Status']).map((th, idx) => (
                            <th key={idx}>{th}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {data.qualifyingStandards.tableRows.map((row, idx) => (
                          <tr key={idx}>
                            <td><span className="category-tag">{row.category}</span></td>
                            <td>{row.requirement}</td>
                            <td>
                              <span className={`badge badge-${row.statusBadge.type}`}>
                                {row.statusBadge.text}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {data.qualifyingStandards.tableFooter && (
                    <div className="table-footer-note">
                      <FontAwesomeIcon icon={faExclamationTriangle} className="footer-icon" />
                      <span>{data.qualifyingStandards.tableFooter}</span>
                    </div>
                  )}
                </div>
              )}
              {data.qualifyingStandards.notes && (
                <div className="inner-card card-amber">
                  <h3>Important Qualifying Notes</h3>
                  <ul className="checklist">
                    {data.qualifyingStandards.notes.map((note, idx) => (
                      <li key={idx}>
                        <span className={`check ${note.isWarning ? 'warn' : 'ok'}`}>
                          {note.isWarning ? '✗' : '✓'}
                        </span>
                        <span>{note.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 5. Test Pattern */}
        {data.testPattern && (
          <div className="info-subsection">
            <SectionHeading title={data.testPattern.title || 'Test Pattern & Software'} sectionIdx={sectionCounter++} />
            <div className="two-col">
              {renderListCard(data.testPattern.card1, detectCardTheme(data.testPattern.card1))}
              {renderListCard(data.testPattern.card2, detectCardTheme(data.testPattern.card2))}
            </div>
          </div>
        )}

        {/* 6. Guidelines */}
        {data.guidelines && shows('guidelines') && (
          <div className="info-subsection">
            <SectionHeading title={data.guidelines.title || 'Important Guidelines'} sectionIdx={sectionCounter++} />
            <div className="two-col">
              {renderListCard(data.guidelines.card1, detectCardTheme(data.guidelines.card1))}
              {renderListCard(data.guidelines.card2, detectCardTheme(data.guidelines.card2))}
            </div>
          </div>
        )}

        {/* 7. Preparation Tips */}
        {data.preparationTips && (
          <div className="info-subsection">
            <SectionHeading title={data.preparationTips.title || 'Preparation Tips & Strategy'} sectionIdx={sectionCounter++} />
            {'col1Tips' in data.preparationTips ? (
              <div className="two-col">
                <div className="inner-card card-amber">
                  {data.preparationTips.col1Title && <h3>{data.preparationTips.col1Title}</h3>}
                  {renderTipsList({ tips: data.preparationTips.col1Tips })}
                </div>
                <div className="inner-card card-info">
                  {data.preparationTips.col2Title && <h3>{data.preparationTips.col2Title}</h3>}
                  {renderTipsList({ tips: data.preparationTips.col2Tips })}
                </div>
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
            <div className="two-col">
              {renderListCard(data.testDayInstructions.card1, detectCardTheme(data.testDayInstructions.card1))}
              {renderListCard(data.testDayInstructions.card2, detectCardTheme(data.testDayInstructions.card2))}
            </div>
          </div>
        )}

        {/* 9. PWD Accommodations */}
        {data.pwdAccommodations && shows('pwdAccommodations') && (
          <div className="info-subsection">
            <SectionHeading title={data.pwdAccommodations.title || 'PWD & Special Accommodations'} sectionIdx={sectionCounter++} />
            <div className="two-col">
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
            <div className="three-col">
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
            <div className="two-col">
              {renderListCard(data.errorEvaluationRules.card1, 'card-warn')}
              {renderListCard(data.errorEvaluationRules.card2, 'card-info')}
            </div>
          </div>
        )}

        {/* 13. FAQs — Matches Home Page .faq-grid-clean & .faq-card-clean */}
        {faqs.length > 0 && (
          <div className="info-subsection">
            <SectionHeading title={`Frequently Asked Questions (${data.examName})`} sectionIdx={sectionCounter++} />
            <div className="faq-grid-clean">
              {faqs.map((faq, idx) => (
                <details key={idx} className="faq-card-clean" open={faqOpen}>
                  <summary className="faq-card-header">
                    <span className="faq-pill">{faq.tag || `FAQ ${idx + 1}`}</span>
                    <h3>{faq.q}</h3>
                  </summary>
                  <p className="faq-answer-clean">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        )}

        {/* 14. Related guides — send test traffic to unique articles */}
        {relatedGuides.length > 0 && (
          <div className="info-subsection">
            <SectionHeading title={`Exam guides for ${data.examName}`} sectionIdx={sectionCounter++} />
            <p className="intro-text">Read the scoring rules before the next attempt. These pages match this exam, not a generic typing blog.</p>
            <div className="related-tests-grid">
              {relatedGuides.map((guide) => (
                <Link key={guide.path} to={guide.path} className="related-test-chip">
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
            <SectionHeading title="Practice Other Popular Government Typing Tests" sectionIdx={sectionCounter++} />
            <p className="intro-text">Enhance your typing speed across all major Central &amp; State Level skill tests:</p>
            <div className="related-tests-grid">
              {data.relatedTests.map((chip, idx) => (
                <Link key={idx} to={chip.path} className="related-test-chip">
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
        {data.disclaimer && (
          <div className="info-subsection">
            <SectionHeading title="Disclaimer & Official Notification" sectionIdx={sectionCounter++} />
            <div className="disclaimer-box">
              <div className="disclaimer-icon-badge">
                <FontAwesomeIcon icon={faExclamationTriangle} />
              </div>
              <div>
                <strong>Always verify with the latest official notification before your exam.</strong>{' '}
                {data.disclaimer.text}{' '}
                {data.disclaimer.officialUrl && (
                  <>
                    Refer to official website at{' '}
                    <a href={data.disclaimer.officialUrl} target="_blank" rel="noopener noreferrer">
                      {data.disclaimer.officialLabel || data.disclaimer.officialUrl}
                    </a>{' '}
                    for updates.
                  </>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default ExamInfoContent;
