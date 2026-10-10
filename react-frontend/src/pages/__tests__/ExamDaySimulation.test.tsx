/// <reference types="jest" />
import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import ExamDaySimulation from '../ExamDaySimulation';

jest.mock('../../contexts/AuthContext', () => ({
  useAuth: () => ({ user: { name: 'Asha Verma' } }),
}));

const PASSAGE = 'alpha beta gamma delta';

const renderPage = () =>
  render(
    <HelmetProvider>
      <MemoryRouter initialEntries={['/exam-day-simulation']}>
        <ExamDaySimulation />
      </MemoryRouter>
    </HelmetProvider>
  );

const flush = async () => {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
};

const button = (name: string | RegExp) => screen.getByRole('button', { name }) as HTMLButtonElement;
const typingArea = () => screen.getByRole('textbox', { name: /Typing area/ }) as HTMLTextAreaElement;
const startCard = (title: string) => {
  const card = screen.getByRole('heading', { level: 3, name: title }).closest('.eds-preset') as HTMLElement;
  fireEvent.click(card.querySelector('button') as HTMLButtonElement);
};

describe('Exam-Day Simulation screens', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    window.requestAnimationFrame = (cb: FrameRequestCallback) => { cb(0); return 0; };
    global.fetch = jest.fn(async () => ({
      ok: true,
      json: async () => [{ id: 7, title: 'Free passage', content: PASSAGE }],
    })) as unknown as typeof fetch;
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('the page lists the five presets with crawler-visible provenance and FAQ', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1, name: /Exam-Day Typing Simulation/ })).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'Start simulation' })).toHaveLength(5);
    expect(screen.getAllByText(/Based on the official CPCT mock \(2017 build\)/).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: /Exam-Day Simulation FAQ/ })).toBeTruthy();
  });

  test('SSC CHSL: login, confirm, instructions, mock, test, auto-submit, self-verification, report', async () => {
    renderPage();
    startCard('SSC CHSL Typing (TCS-era)');
    await flush();
    expect(screen.getByText(/System Name/).textContent).toMatch(/C0\d\d/);
    expect(screen.getAllByText('Asha Verma').length).toBeGreaterThan(0);

    fireEvent.click(button('Sign In'));
    expect(screen.getByRole('heading', { name: 'Confirm your details' })).toBeTruthy();
    fireEvent.click(button('I Confirm'));

    const ready = button('I am ready to begin');
    expect(ready.disabled).toBe(true);
    fireEvent.click(screen.getByRole('checkbox'));
    expect(ready.disabled).toBe(false);
    fireEvent.click(ready);

    // Mock: same window, its own countdown, not scored.
    expect(screen.getByText('Mock passage — not scored')).toBeTruthy();
    expect(screen.getByRole('timer').textContent).toContain('10:00');
    expect(screen.getByText('Keyboard Layout :').textContent).toContain('English (US)');
    fireEvent.click(button('Start now'));
    await flush();

    // Actual test: the system starts the clock; no live speed anywhere.
    expect(screen.queryByText('Mock passage — not scored')).toBeNull();
    expect(screen.getByText(PASSAGE)).toBeTruthy();
    expect(within(document.querySelector('.eds-stage') as HTMLElement).queryByText(/WPM/)).toBeNull();
    fireEvent.change(typingArea(), { target: { value: 'alpha beta' } });
    expect(typingArea().value).toBe('alpha beta');

    await act(async () => { jest.advanceTimersByTime(601 * 1000); });
    expect(screen.getByRole('heading', { name: 'Your test has been submitted' })).toBeTruthy();
    fireEvent.click(button('Proceed to Self Verification'));
    expect(screen.getByText(/Reconstructed: SSC has not published/)).toBeTruthy();
    const submit = button('Submit');
    expect(submit.disabled).toBe(true);
    fireEvent.click(screen.getByRole('radio', { name: /Yes/ }));
    fireEvent.click(submit);

    fireEvent.click(button('View practice report'));
    expect(screen.getByText(/TypingHub Candidate Evaluation Sheet/)).toBeTruthy();
  });

  test('MP CPCT: two instruction pages, counters, Submit only after the whole passage, two-step confirm, summary', async () => {
    renderPage();
    startCard('MP CPCT');
    await flush();
    fireEvent.click(button('Sign In'));
    expect(screen.queryByRole('heading', { name: 'Confirm your details' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Instructions' })).toBeTruthy();
    fireEvent.click(button('Next'));
    expect(screen.getByRole('heading', { name: 'Other Important Instructions' })).toBeTruthy();
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(button('I am ready to begin'));

    // Break: CPCT's Exam Summary of the mock, then the next group.
    await act(async () => { jest.advanceTimersByTime(301 * 1000); });
    expect(screen.getByText(/Break Time Left/)).toBeTruthy();
    fireEvent.click(button('Proceed to Next Group'));
    await flush();

    expect(screen.getByText('Keystrokes Count')).toBeTruthy();
    const submit = button('Submit');
    expect(submit.disabled).toBe(true);
    fireEvent.change(typingArea(), { target: { value: 'alpha beta gamma' } });
    expect(button('Submit').disabled).toBe(true);
    fireEvent.change(typingArea(), { target: { value: 'alpha beta gamma delta' } });
    expect(button('Submit').disabled).toBe(false);

    fireEvent.click(button('Submit'));
    fireEvent.click(button('Yes'));
    expect(screen.getByText(/Submit the group "English Typing Test"/)).toBeTruthy();
    fireEvent.click(button('Yes'));
    expect(screen.getByRole('heading', { name: 'Exam Summary' })).toBeTruthy();
    expect(screen.getByRole('columnheader', { name: 'NWPM' })).toBeTruthy();
    expect(button('View practice report').disabled).toBe(false);
  });

  test('RRB NTPC: Backspace is locked during the test', async () => {
    renderPage();
    startCard('RRB NTPC CBTST');
    await flush();
    fireEvent.click(button('Sign In'));
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(button('I am ready to begin'));
    // The 1-minute warm-up runs out; Start now on the break opens the test.
    await act(async () => { jest.advanceTimersByTime(61 * 1000); });
    expect(screen.getByRole('heading', { name: 'Break' })).toBeTruthy();
    fireEvent.click(button('Start now'));
    await flush();
    fireEvent.change(typingArea(), { target: { value: 'alpha bx' } });
    fireEvent.change(typingArea(), { target: { value: 'alpha b' } });
    expect(typingArea().value).toBe('alpha bx');
    expect(screen.queryByRole('button', { name: 'Submit' })).toBeNull();
  });
});
