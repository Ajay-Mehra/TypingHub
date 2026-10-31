import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import VerifiedSelections from '../VerifiedSelections';
import { getSelectionsForExam, VERIFIED_SELECTIONS } from '../../../data/verifiedSelections';

describe('VerifiedSelections Component', () => {
  it('renders all verified candidates by default', () => {
    render(<VerifiedSelections />);

    expect(screen.getByText('Meet Our Achievers')).toBeInTheDocument();
    expect(screen.getByText('Neeraj Mehra')).toBeInTheDocument();
    expect(screen.getByText('Jitendra')).toBeInTheDocument();
    expect(screen.getAllByText(/CSIR/i).length).toBeGreaterThan(0);
  });

  it('filters candidates correctly when examFilter is provided', () => {
    render(<VerifiedSelections examFilter="CSIR JSA" title="CSIR Selections" />);

    expect(screen.getByText('CSIR Selections')).toBeInTheDocument();
    expect(screen.getByText('Neeraj Mehra')).toBeInTheDocument();
    expect(screen.getByText('Jitendra')).toBeInTheDocument();
  });

  it('returns null when filter matches no candidates', () => {
    const { container } = render(<VerifiedSelections examFilter="non-existent-exam" />);
    expect(container.firstChild).toBeNull();
  });

  it('finds the CSIR course slug without matching other or empty exam names', () => {
    expect(getSelectionsForExam('csir-jsa')).toHaveLength(2);
    expect(getSelectionsForExam('SSC CGL')).toHaveLength(0);
    expect(getSelectionsForExam('')).toHaveLength(0);
  });

  it('does not publish a candidate when consent is withdrawn', () => {
    const original = VERIFIED_SELECTIONS[0].publicationConsent;
    try {
      VERIFIED_SELECTIONS[0].publicationConsent = false;
      render(<VerifiedSelections />);
      expect(screen.queryByText('Neeraj Mehra')).not.toBeInTheDocument();
      expect(screen.getByText('Jitendra')).toBeInTheDocument();
    } finally { VERIFIED_SELECTIONS[0].publicationConsent = original; }
  });

  it('uses caller-provided stable heading IDs and does not invent testimonials', () => {
    const { container } = render(<><VerifiedSelections id="home-achievers" /><VerifiedSelections id="course-achievers" /></>);
    const ids = Array.from(container.querySelectorAll('[id]')).map(node => node.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(container.querySelectorAll('blockquote')).toHaveLength(0);
    screen.getAllByRole('img').forEach(photo => {
      expect(photo).toHaveAttribute('width', '140');
      expect(photo).toHaveAttribute('height', '175');
    });
  });
});
