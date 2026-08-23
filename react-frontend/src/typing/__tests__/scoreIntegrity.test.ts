/// <reference types="jest" />
import { alignTexts } from '../alignText';
import { alignmentToTypingStats } from '../buildForensicReport';

/**
 * Regression tests for the whitespace-padding scoring exploit.
 *
 * alignTexts() collapses runs of whitespace before comparing, so padding spaces
 * are never aligned and never produce an error op. The scoring used to measure
 * the RAW typed string length, which meant every held-down space counted both
 * as a keystroke (inflating WPM) and as a correct character (inflating
 * accuracy). Holding the spacebar was therefore enough to pass the certificate
 * qualification gate without typing the passage.
 */

const PASSAGE =
  'The quick brown fox jumps over the lazy dog while the sun sets slowly behind the distant hills.';

const statsFor = (typed: string, seconds = 600) =>
  alignmentToTypingStats(alignTexts(PASSAGE, typed), seconds, 0, 0, 20, 75);

describe('whitespace padding cannot inflate a score', () => {
  it('scores an attempt of nothing but spaces as zero', () => {
    const stats = statsFor(' '.repeat(9000));
    expect(stats.grossSpeed).toBe(0);
    expect(stats.netSpeed).toBe(0);
    expect(stats.accuracy).toBe(0);
    expect(stats.isQualified).toBe(false);
  });

  it('ignores trailing padding appended to a short real attempt', () => {
    const real = 'The quick brown ';
    const padded = statsFor(real + ' '.repeat(5000));
    const unpadded = statsFor(real);

    expect(padded.grossSpeed).toBe(unpadded.grossSpeed);
    expect(padded.netSpeed).toBe(unpadded.netSpeed);
    expect(padded.accuracy).toBe(unpadded.accuracy);
  });

  it('does not let padding turn a failing attempt into a qualifying one', () => {
    // A deliberately poor attempt: every third word garbled.
    const garbled = PASSAGE.split(' ')
      .map((w, i) => (i % 3 === 0 ? `${w}xq` : w))
      .join(' ');

    const honest = statsFor(garbled, 120);
    const padded = statsFor(`${garbled}${' '.repeat(8000)}`, 120);

    expect(padded.netSpeed).toBeLessThanOrEqual(honest.netSpeed);
    expect(padded.accuracy).toBeLessThanOrEqual(honest.accuracy);
    expect(padded.isQualified).toBe(honest.isQualified);
  });

  it('still gives a perfect transcription full marks', () => {
    const stats = statsFor(PASSAGE, 60);
    expect(stats.accuracy).toBe(100);
    expect(stats.grossSpeed).toBeGreaterThan(0);
    expect(stats.netSpeed).toBe(stats.grossSpeed);
  });

  it('never reports more correct characters than were typed', () => {
    const result = alignTexts(PASSAGE, `${PASSAGE}     `);
    expect(result.correctChars).toBeLessThanOrEqual(result.totalTypedChars);
  });

  it('never produces NaN or Infinity for a zero-length attempt', () => {
    const stats = statsFor('', 0);
    expect(Number.isFinite(stats.grossSpeed)).toBe(true);
    expect(Number.isFinite(stats.netSpeed)).toBe(true);
    expect(Number.isFinite(stats.accuracy)).toBe(true);
  });
});
