import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle, faAward, faCheck } from '@fortawesome/free-solid-svg-icons';
import { CandidateSelection, VERIFIED_SELECTIONS, getSelectionsForExam } from '../../data/verifiedSelections';
import './VerifiedSelections.css';

interface VerifiedSelectionsProps {
  id?: string;
  examFilter?: string;
  title?: string;
  sub?: string;
  badge?: string;
  limit?: number;
  as?: 'div' | 'section';
}

export const VerifiedSelections: React.FC<VerifiedSelectionsProps> = ({
  id = 'verified-selections',
  examFilter,
  title = 'Meet Our Achievers',
  sub = 'Proud to celebrate our students who cleared their official government typing skill tests.',
  badge = 'Verified Selections',
  limit,
  as: ContainerTag = 'div'
}) => {
  const selections: CandidateSelection[] = examFilter
    ? getSelectionsForExam(examFilter)
    : VERIFIED_SELECTIONS;

  const approved = selections.filter(item => item.publicationConsent && !!item.resultVerifiedOn);
  const displayList = typeof limit === 'number' ? approved.slice(0, Math.max(0, limit)) : approved;

  if (displayList.length === 0) {
    return null;
  }

  return (
    <ContainerTag className="verified-selections-block" aria-labelledby={`${id}-heading`} suppressHydrationWarning>
      <div className="vs-header-wrap">
        <div className="vs-title-group">
          <h3 id={`${id}-heading`}>
            <FontAwesomeIcon icon={faAward} className="vs-head-icon" aria-hidden="true" />
            <span>{title}</span>
          </h3>
          <p>{sub}</p>
        </div>
        <span className="vs-badge-pill" suppressHydrationWarning>
          <FontAwesomeIcon icon={faCheck} className="vs-badge-check-icon" aria-hidden="true" />
          <span>{badge}</span>
        </span>
      </div>

      <div className="vs-cards-grid">
        {displayList.map((item) => (
          <article key={item.id} className="vs-candidate-card" aria-labelledby={`${id}-${item.id}`} suppressHydrationWarning>
            <div className="vs-photo-box">
              <img
                src={item.image}
                alt={`${item.name} - ${item.post}`}
                className="vs-photo-img"
                loading="lazy"
                decoding="async"
                width={140}
                height={175}
                style={{ objectPosition: item.imagePosition }}
              />
              <span className="vs-photo-verified-tag" title="Verified Qualification" suppressHydrationWarning>
                <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
                <span>Qualified</span>
              </span>
            </div>

            <div className="vs-details" suppressHydrationWarning>
              <div className="vs-badge-row">
                <span className="vs-qualification-pill" suppressHydrationWarning>{`🏆 ${item.exam} Qualified`}</span>
              </div>
              <h4 className="vs-name" id={`${id}-${item.id}`}>{item.name}</h4>
              <span className="vs-post-line">{item.post}</span>
              <span className="vs-dept-line">CSIR — Council of Scientific and Industrial Research</span>

              <div className="vs-quote-box">
                Cleared typing exam with TypingHub exam mocks
              </div>
            </div>
          </article>
        ))}
      </div>
    </ContainerTag>
  );
};

export default VerifiedSelections;
