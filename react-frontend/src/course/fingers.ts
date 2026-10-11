/**
 * Which finger presses which key on a US QWERTY keyboard (the keyboard every
 * Indian exam centre uses; Hindi layouts are typed on the same physical keys).
 *
 * Key ids used across the course (stats, heatmaps, drills): the US character
 * the physical key produces, lowercase for letters, plus 'space'. Shifted
 * symbols map to their base key ('!' -> '1', ':' -> ';'), and capitals count
 * on their letter. Hindi tracks record the US key the learner pressed, so the
 * same heatmap works for every track.
 */
export type Finger =
  | 'pinkyL' | 'ringL' | 'midL' | 'indexL'
  | 'indexR' | 'midR' | 'ringR' | 'pinkyR'
  | 'thumb';

export const FINGER_LABEL: Record<Finger, string> = {
  pinkyL: 'Left little finger',
  ringL: 'Left ring finger',
  midL: 'Left middle finger',
  indexL: 'Left index finger',
  indexR: 'Right index finger',
  midR: 'Right middle finger',
  ringR: 'Right ring finger',
  pinkyR: 'Right little finger',
  thumb: 'Thumb',
};

const ROWS: Array<[string, Finger]> = [
  ['`1qaz', 'pinkyL'], ['2wsx', 'ringL'], ['3edc', 'midL'], ['45rtfgvb', 'indexL'],
  ['67yuhjnm', 'indexR'], ['8ik,', 'midR'], ['9ol.', 'ringR'], ["0-=p[]\\;'/", 'pinkyR'],
];

const FINGER_OF: Record<string, Finger> = { space: 'thumb' };
for (const [keys, finger] of ROWS) for (const k of keys) FINGER_OF[k] = finger;

/** Shifted US characters and the key they sit on. */
const SHIFT_BASE: Record<string, string> = {
  '~': '`', '!': '1', '@': '2', '#': '3', $: '4', '%': '5', '^': '6', '&': '7', '*': '8',
  '(': '9', ')': '0', _: '-', '+': '=', '{': '[', '}': ']', '|': '\\', ':': ';', '"': "'",
  '<': ',', '>': '.', '?': '/',
};

/** The key id for a typed US character (see the file comment), or null for keys we do not track. */
export const keyIdForChar = (ch: string): string | null => {
  if (ch === ' ') return 'space';
  if (!ch || ch.length !== 1) return null;
  const lower = ch.toLowerCase();
  if (FINGER_OF[lower]) return lower;
  const base = SHIFT_BASE[ch];
  return base && FINGER_OF[base] ? base : null;
};

/** True when the US character needs Shift (capital letter or upper symbol). */
export const needsShift = (ch: string): boolean =>
  (ch.length === 1 && ch !== ch.toLowerCase()) || Object.prototype.hasOwnProperty.call(SHIFT_BASE, ch);

export const fingerForKeyId = (keyId: string): Finger | null => FINGER_OF[keyId] || null;

/** The Shift key to use: the opposite hand to the key's finger. */
export const shiftSideFor = (keyId: string): 'left' | 'right' | null => {
  const f = FINGER_OF[keyId];
  if (!f || f === 'thumb') return null;
  return f.endsWith('L') ? 'right' : 'left';
};

/** Every tracked key id, in keyboard order (for heatmaps). */
export const ALL_KEY_IDS: string[] = [
  ...'`1234567890-='.split(''), ...'qwertyuiop[]\\'.split(''),
  ...("asdfghjkl;'".split('')), ...'zxcvbnm,./'.split(''), 'space',
];
