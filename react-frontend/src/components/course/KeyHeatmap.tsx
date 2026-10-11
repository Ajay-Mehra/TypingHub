import React, { useMemo } from 'react';
import type { HindiLayout } from '../../typing/hindiKeymaps';
import type { KeyStats } from '../../course/types';
import { errorRate, meanMs, MIN_SAMPLES, weaknessScores } from '../../course/keyStats';
import OnScreenKeyboard from './OnScreenKeyboard';

export interface KeyHeatmapProps {
  stats: KeyStats;
  /** Samples a key needs before it is coloured (lower for one short screen). */
  minSamples?: number;
  hindiLayout?: HindiLayout;
  size?: 'md' | 'sm';
  /** Show the colour legend. */
  legend?: boolean;
  className?: string;
  /** Accessible name; defaults to a summary of the weakest keys. */
  label?: string;
}

const keyName = (id: string) => (id === 'space' ? 'Space' : id.toUpperCase());

/**
 * The keyboard coloured by weakness (keyStats.weaknessScores): green keys are
 * fine, amber to red are slow or often missed, grey keys have too few samples.
 */
const KeyHeatmap: React.FC<KeyHeatmapProps> = ({ stats, minSamples = MIN_SAMPLES, hindiLayout, size = 'md', legend = true, className, label }) => {
  const scores = useMemo(() => weaknessScores(stats || {}, minSamples), [stats, minSamples]);
  const weakest = useMemo(
    () => Object.entries(scores).filter(([, s]) => s >= 0.3).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id]) => keyName(id)),
    [scores]
  );
  const title = (id: string) => {
    const s = stats?.[id];
    if (!s || !s.hits) return `${keyName(id)}: not typed yet`;
    const tail = s.hits < minSamples ? ' (few samples)' : '';
    return `${keyName(id)}: ${Math.round(errorRate(s) * 100)}% missed, ${Math.round(meanMs(s))} ms per press, ${s.hits} presses${tail}`;
  };
  const summary = label || (Object.keys(scores).length
    ? weakest.length ? `Key heatmap. Weakest keys: ${weakest.join(', ')}.` : 'Key heatmap. No weak keys.'
    : 'Key heatmap. Not enough typing yet to colour the keys.');

  return (
    <figure className={`ck-heatmap${className ? ` ${className}` : ''}`}>
      <OnScreenKeyboard heat={scores} heatTitle={title} hindiLayout={hindiLayout} size={size} showZones={false} ariaLabel={summary} />
      {legend && (
        <figcaption className="ck-legend" aria-hidden="true">
          <span><i className="heat-good" />Strong</span>
          <span><i className="heat-fair" />Okay</span>
          <span><i className="heat-weak" />Weak</span>
          <span><i className="heat-poor" />Needs work</span>
          <span><i className="heat-none" />Too few presses</span>
        </figcaption>
      )}
    </figure>
  );
};

export { KeyHeatmap };
export default KeyHeatmap;
