/**
 * The content the lesson runner and the practice page use, in one place:
 * Hindi key strokes (src/course/hindiStrokes.ts) and the practice word lists
 * (src/course/wordlists). HindiStroke is the runner's name for a StrokeChunk.
 */
export { strokesForText } from '../../course/hindiStrokes';
export type { StrokeChunk as HindiStroke, StrokeOptions } from '../../course/hindiStrokes';
export { ENGLISH_WORDS } from '../../course/wordlists/english';
export { HINDI_WORDS } from '../../course/wordlists/hindi';
