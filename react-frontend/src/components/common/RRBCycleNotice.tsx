import React from 'react';
import './RRBCycleNotice.css';

export default function RRBCycleNotice() {
  return <aside className="rrb-cycle-notice" aria-label="RRB recruitment cycle update">
    <strong>Check your CEN:</strong>{' '}
    This practice follows earlier CBTST notices. For the specified NTPC typist posts under CENs notified in 2026, the pre-joining typing test was removed.{' '}
    <a href="https://rb.indianrailways.gov.in/uploads/directorate/establishment/ENG-II/2026/typing%20test_English%20and%20Hindi%20version_07_10_2026.pdf" target="_blank" rel="noopener noreferrer">Official Railway Board notice</a>
  </aside>;
}
