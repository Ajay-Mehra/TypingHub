import { PassageDetails } from './passagePresentation';
export type PassageSortField = 'title' | 'createdAt' | 'wordCount' | 'difficulty';
const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
export function compareManagedPassages(a: PassageDetails & { createdAt?: Date }, b: PassageDetails & { createdAt?: Date }, field: PassageSortField): number {
  if (field === 'title') return collator.compare(a.title || '', b.title || '');
  if (field === 'difficulty') {
    const rank = { easy: 0, medium: 1, hard: 2 };
    return (a.difficulty ? rank[a.difficulty] : 3) - (b.difficulty ? rank[b.difficulty] : 3) || collator.compare(a.title || '', b.title || '');
  }
  if (field === 'wordCount') return (a.wordCount || 0) - (b.wordCount || 0) || collator.compare(a.title || '', b.title || '');
  const time = (value?: Date) => { const n = value ? new Date(value).getTime() : 0; return Number.isFinite(n) ? n : 0; };
  return time(a.createdAt) - time(b.createdAt) || collator.compare(a.title || '', b.title || '');
}
