/**
 * PLACEHOLDER so the course overview compiles before the lesson-runner task
 * lands. The real KeyHeatmap (same path, same props) replaces this file; keep
 * the props `{ stats: KeyStats; size?: 'sm' | 'md' }`.
 */
import React from 'react';
import type { KeyStats } from '../../course/types';
import { weaknessScores } from '../../course/keyStats';

interface KeyHeatmapProps {
  stats: KeyStats;
  size?: 'sm' | 'md';
}

const ROWS = ['1234567890', 'qwertyuiop', "asdfghjkl;", 'zxcvbnm,./'];

const shade = (score: number | undefined): string => {
  if (score === undefined) return '#f1f5f9';
  if (score < 0.08) return '#dcfce7';
  if (score < 0.25) return '#fef9c3';
  if (score < 0.5) return '#fed7aa';
  return '#fecaca';
};

const KeyHeatmap: React.FC<KeyHeatmapProps> = ({ stats, size = 'md' }) => {
  const scores = weaknessScores(stats || {});
  const cap = size === 'sm' ? 22 : 30;
  return (
    <div role="img" aria-label="Key heatmap: red keys need the most practice, green keys are fine, grey keys have too few samples">
      {ROWS.map((row, r) => (
        <div key={row} style={{ display: 'flex', gap: 3, marginBottom: 3, paddingLeft: r * (cap / 3) }}>
          {row.split('').map((k) => (
            <span
              key={k}
              style={{
                width: cap,
                height: cap,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 5,
                border: '1px solid #e2e8f0',
                background: shade(scores[k]),
                fontSize: size === 'sm' ? 10.5 : 12,
                fontWeight: 700,
                color: '#334155',
              }}
            >
              {k.toUpperCase()}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
};

export { KeyHeatmap };
export default KeyHeatmap;
