import { analysePassage } from '../typing/passageAnalysis';
import { PassageDetails } from './passagePresentation';

/** Select a post's given-word window without changing the stored source.
 * Preserve the original string and metadata when it already fits. */
export function referencePassage<T extends PassageDetails & { content: string }>(passage: T, wordLimit?: number, singleParagraph = false): T & PassageDetails {
  let content = singleParagraph ? passage.content.replace(/\s+/gu, ' ').trim() : passage.content;
  let excerpt = false;
  if (wordLimit && Number.isInteger(wordLimit) && wordLimit > 0) {
    const words = Array.from(content.matchAll(/\S+/gu));
    if (words.length > wordLimit) {
      const last = words[wordLimit - 1];
      content = content.slice(0, last.index! + last[0].length);
      excerpt = true;
    }
  }
  if (content === passage.content) return passage;
  const analysis = analysePassage(content);
  return { ...passage, content, contentHash: undefined, analysis,
    difficulty: analysis.difficulty as PassageDetails['difficulty'], wordCount: analysis.wordCount,
    source: excerpt && passage.source ? { ...passage.source,
      note: `${passage.source.note || ''} Practice reference: first ${wordLimit} words of this source.`.trim() } : passage.source };
}
