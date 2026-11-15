import { analysePassage } from '../typing/passageAnalysis';
import { PassageDetails } from './passagePresentation';

/** Select a post's given-word window without changing the stored source.
 * Preserve the original string and metadata when it already fits. */
export function referencePassage<T extends PassageDetails & { content: string }>(passage: T, wordLimit?: number): T & PassageDetails {
  if (!wordLimit || !Number.isInteger(wordLimit) || wordLimit < 1) return passage;
  const words = Array.from(passage.content.matchAll(/\S+/gu));
  if (words.length <= wordLimit) return passage;
  const last = words[wordLimit - 1];
  const content = passage.content.slice(0, last.index! + last[0].length);
  const analysis = analysePassage(content);
  return { ...passage, content, contentHash: undefined, analysis,
    difficulty: analysis.difficulty as PassageDetails['difficulty'], wordCount: analysis.wordCount,
    source: passage.source ? { ...passage.source,
      note: `${passage.source.note || ''} Practice reference: first ${wordLimit} words of this source.`.trim() } : undefined };
}
