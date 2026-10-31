import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import PlatformMetrics from '../PlatformMetrics';

it('renders trust metrics with prominent numbers and clean labels', () => {
  const { container } = render(<PlatformMetrics />);
  expect(screen.getByText('Active Aspirants')).toBeInTheDocument();
  expect(screen.getByText('Mock Test Passages')).toBeInTheDocument();
  expect(screen.getByText('Government Exams')).toBeInTheDocument();
  expect(screen.getByText('Structured Course')).toBeInTheDocument();
  expect(screen.getByText('20,000+')).toBeInTheDocument();
  expect(screen.getByText('10,000+')).toBeInTheDocument();
  expect(container.textContent).not.toMatch(/GA4|October|checked|submissions include/i);
});
