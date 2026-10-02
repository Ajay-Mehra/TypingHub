import React, { useState } from 'react';
import { isPhoneViewport } from '../../utils/phoneLayout';
import '../../styles/th-faq.css';

export interface FaqListItem {
  topic: string;
  q: string;
  a: React.ReactNode;
}

/**
 * FAQ cards shared by content pages, in the Home FAQ style. Each card is a
 * <details>: open on desktop and in crawler snapshots, collapsed on phones so
 * the section stays short. Answers always stay in the DOM.
 */
const FaqList: React.FC<{ items: FaqListItem[] }> = ({ items }) => {
  const [open] = useState(() => !isPhoneViewport());
  return (
    <div className="th-faq-grid">
      {items.map((faq) => (
        <details className="th-faq-item" key={faq.q} open={open}>
          <summary className="th-faq-summary">
            <span className="th-faq-topic">{faq.topic}</span>
            <h3>{faq.q}</h3>
          </summary>
          <p className="th-faq-answer">{faq.a}</p>
        </details>
      ))}
    </div>
  );
};

export default FaqList;
