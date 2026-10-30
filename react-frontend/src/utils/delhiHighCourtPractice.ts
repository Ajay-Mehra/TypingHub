// Post-specific practice targets from the separate 2026 recruitment notices.
// These labels do not claim to reproduce the recruiting authority's software.
export const DELHI_HIGH_COURT_TARGETS = [
  { id: 'spa-pa', label: 'SPA / PA · 40 WPM', testName: 'Delhi High Court SPA / PA', minWpm: 40, minAccuracy: 97 },
  { id: 'jja', label: 'JJA / Restorer · 35 WPM', testName: 'Delhi High Court JJA / Restorer', minWpm: 35, minAccuracy: 97 },
];
export const DELHI_HIGH_COURT_EVALUATION = {
  profile: { kind: 'mistakePct' as const, maxPct: 3, source: 'Delhi High Court notice (practice estimate)' },
  fixedWindow: true,
};
