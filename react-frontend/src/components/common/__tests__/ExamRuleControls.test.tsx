import React from 'react';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TypingEngine from '../TypingEngine';
import { CSIR_JSA_PRACTICE_TARGETS, CSIR_JSA_EVALUATION } from '../../../utils/csirJsaPractice';

jest.mock('../../../contexts/AuthContext', () => ({ useAuth: () => ({ user: null }) }));
jest.mock('../AdSlot', () => () => null);
jest.mock('../TypingReportModal', () => () => null);
jest.mock('../../Auth/UserAuthModal', () => () => null);

const originalFetch = global.fetch;
beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200,
    json: async () => [{ title: '1. Input controls fixture', content: 'A short fictional reference for local control verification. '.repeat(30), difficulty: 'easy' }] });
});
afterEach(() => { cleanup(); global.fetch = originalFetch; });

test('Start stays disabled while a strict own-category reference is unavailable', async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => [] });
  render(<MemoryRouter><TypingEngine config={{ passageCategory: 'CSIR JSA', testName: 'Empty bank', timeLimit: 600,
    qualificationCriteria: { minWpm: 35, minAccuracy: 95 } }} /></MemoryRouter>);
  await waitFor(() => expect((screen.getByRole('button', { name: /^Start$/i }) as HTMLButtonElement).disabled).toBe(true));
});

test.each(['CSIR JSA', 'CSIR JSA Course'])('%s switches and freezes the actual lab-specific controls', async passageCategory => {
  const { container } = render(<MemoryRouter><TypingEngine config={{ passageCategory, testName: 'CSIR practice', timeLimit: 600,
    hindiMinWpm: 30, qualificationCriteria: { minWpm: 35, minAccuracy: 95 }, evaluation: CSIR_JSA_EVALUATION,
    practiceTargets: CSIR_JSA_PRACTICE_TARGETS, practiceTargetLabel: 'Practice scheme' }} hideDurationSelector /></MemoryRouter>);
  await waitFor(() => expect(container.querySelector('.sample-text')?.textContent).toContain('fictional reference'));
  fireEvent.click(screen.getByRole('button', { name: 'Open passage library' }));
  const scheme = screen.getByLabelText(/Practice scheme/) as HTMLSelectElement;
  fireEvent.change(scheme, { target: { value: 'cdri-2025-7' } });
  expect((container.querySelector('#backspace-setting') as HTMLSelectElement).disabled).toBe(true);
  expect(container.querySelector('#backspace-setting')?.textContent).toContain('Not allowed');
  expect((container.querySelector('#exam-mode') as HTMLSelectElement).value).toBe('Paper Typing');
  fireEvent.click(screen.getByRole('button', { name: 'Open passage library' }));
  fireEvent.change(screen.getByLabelText(/Practice scheme/), { target: { value: 'nal-2025-5' } });
  expect(container.querySelector('#backspace-setting')?.textContent).toContain('Allowed');
  expect((container.querySelector('#exam-mode') as HTMLSelectElement).value).toBe('Screen Typing');
  await waitFor(() => expect(screen.getByRole('button', { name: /Start Test|^Start$/i }).hasAttribute('disabled')).toBe(false));
  fireEvent.click(screen.getByRole('button', { name: /Start Test|^Start$/i }));
  await waitFor(() => expect((screen.getByRole('button', { name: 'Open passage library' }) as HTMLButtonElement).disabled).toBe(true));
});
