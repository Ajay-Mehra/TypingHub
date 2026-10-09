import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import '../../styles/th-section-head.css';

interface SectionHeadProps {
  id: string;
  icon: IconDefinition;
  title: string;
  sub?: React.ReactNode;
  badge?: string;
  /** Heading level; the page's main title uses h1. */
  as?: 'h1' | 'h2';
}

/**
 * Section header in the About / Declaration / Home pattern: icon + title and
 * a short line on the left, an optional count badge on the right.
 */
const SectionHead: React.FC<SectionHeadProps> = ({ id, icon, title, sub, badge, as = 'h2' }) => {
  const Heading = as;
  return (
    <div className={`th-section-head${as === 'h1' ? ' is-page-title' : ''}`}>
      <div className="th-section-head-title">
        <Heading id={id}>
          <FontAwesomeIcon icon={icon} className="th-section-head-icon" aria-hidden="true" />
          {title}
        </Heading>
        {sub && <p>{sub}</p>}
      </div>
      {badge && <span className="th-section-head-badge">{badge}</span>}
    </div>
  );
};

export default SectionHead;
