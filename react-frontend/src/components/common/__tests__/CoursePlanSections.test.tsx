/// <reference types="jest" />
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { PricingSection, PlanComparisonSection, usePlanPricing } from '../CoursePlanSections';

const catalog = [
  { courseId: 'ssc-cgl', discountedPrice: 149, originalPrice: 299, validityMonths: 6 },
  { courseId: 'rrb-ntpc', discountedPrice: 99, originalPrice: 199, validityMonths: 6 },
  { courseId: 'complete-typing-course', discountedPrice: 199, originalPrice: 399, validityMonths: 6 },
  { courseId: 'all-courses-access', discountedPrice: 349, originalPrice: 799, validityMonths: 12 },
];
const choose = jest.fn();
const Harness = ({ courses = catalog }: { courses?: any[] }) => {
  const pricing = usePlanPricing(courses);
  return <>
    <PricingSection idPrefix="test" pricing={pricing} isCoursePurchased={() => false} onPlanPurchase={choose} />
    <PlanComparisonSection idPrefix="test" pricing={pricing} />
  </>;
};

test('prices and availability wait for the catalog, then both sections use current terms', () => {
  const { container, rerender } = render(<Harness courses={[]} />);
  expect(container.textContent).not.toContain('₹');
  expect((screen.getByRole('button', { name: 'Start Learning Now' }) as HTMLButtonElement).disabled).toBe(true);
  rerender(<Harness />);
  expect(container.textContent).toContain('All 2 exam courses');
  expect(screen.getByRole('columnheader', { name: 'Complete Course (₹199)' })).toBeTruthy();
  expect(screen.getByRole('columnheader', { name: 'All Access Pass (₹349)' })).toBeTruthy();
  expect(container.querySelectorAll('.tcl-period')[0].textContent).toBe('/ 6 months');
  expect(container.querySelectorAll('.tcl-period')[1].textContent).toBe('/ 6 months');
  expect(container.querySelectorAll('.tcl-period')[2].textContent).toBe('/ 1 year');
  expect(container.textContent).toContain('66 guided levels');
  expect(container.textContent).toContain('20 Hindi Remington / Kruti Dev levels + 16 Hindi Inscript levels');
  fireEvent.click(screen.getByRole('button', { name: 'Start Learning Now' }));
  expect(choose).toHaveBeenCalledWith('complete-typing-course');
  rerender(<Harness courses={catalog.map(c => c.courseId === 'complete-typing-course' ? { ...c, discountedPrice: 229, validityMonths: 12 } : c)} />);
  expect(screen.getByRole('columnheader', { name: 'Complete Course (₹229)' })).toBeTruthy();
  expect(container.querySelectorAll('.tcl-period')[1].textContent).toBe('/ 1 year');
});

test('inactive courses and duplicate catalog ids cannot inflate the bundle count or change the minimum', () => {
  const { container } = render(<Harness courses={[
    ...catalog,
    catalog[0],
    { courseId: 'old-exam', isActive: false, discountedPrice: 1, originalPrice: 99, validityMonths: 1 },
  ]} />);
  expect(container.textContent).toContain('All 2 government exam mock courses');
  expect(screen.getByRole('columnheader', { name: 'Single Exam Plan (₹99+)' })).toBeTruthy();
  expect(container.textContent).not.toContain('All 3');
});
