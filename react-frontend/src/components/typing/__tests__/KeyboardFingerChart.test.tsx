/// <reference types="jest" />
import React from 'react';
import { render } from '@testing-library/react';
import KeyboardFingerChart, { chartKeyFor } from '../KeyboardFingerChart';

const active = () => Array.from(document.querySelectorAll('.chart-key.active')).map((el) => el.getAttribute('data-key'));

describe('KeyboardFingerChart', () => {
  it('maps course key ids, typed characters and key names to its keys', () => {
    expect(chartKeyFor(';')).toBe(';');
    expect(chartKeyFor(':')).toBe(';');
    expect(chartKeyFor('Semicolon')).toBe(';');
    expect(chartKeyFor('semicolon')).toBe(';');
    expect(chartKeyFor("'")).toBe("'");
    expect(chartKeyFor('"')).toBe("'");
    expect(chartKeyFor('A')).toBe('a');
    expect(chartKeyFor('KeyA')).toBe('a');
    expect(chartKeyFor('space')).toBe(' ');
    expect(chartKeyFor(' ')).toBe(' ');
    expect(chartKeyFor('bracket-left')).toBe('[');
    expect(chartKeyFor('BracketLeft')).toBe('[');
    expect(chartKeyFor('?')).toBe('/');
    expect(chartKeyFor(null)).toBeNull();
  });

  it('lights the ; key and the Shift to hold', () => {
    const { rerender } = render(<KeyboardFingerChart highlightedKey=";" />);
    expect(active()).toEqual([';']);
    rerender(<KeyboardFingerChart highlightedKey="p" shiftSide="left" />);
    expect(active().sort()).toEqual(['Shift', 'p']);
    rerender(<KeyboardFingerChart highlightedKey="space" />);
    expect(active()).toEqual(['space']);
    rerender(<KeyboardFingerChart highlightedKey="f" quiet />);
    expect(active()).toEqual([]);
  });

  it('shows Devanagari caps for a Hindi layout', () => {
    render(<KeyboardFingerChart hindiLayout="inscript" />);
    // Inscript: k is क, Shift+K is ख.
    const k = document.querySelector('[data-key="k"]');
    expect(k?.querySelector('.key-hi-base')?.textContent).toBe('क');
    expect(k?.querySelector('.key-hi-shift')?.textContent).toBe('ख');
    expect(k?.querySelector('.key-us')?.textContent).toBe('K');
  });
});
