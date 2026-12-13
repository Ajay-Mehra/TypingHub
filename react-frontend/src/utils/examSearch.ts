// Steno and English Knowing are separate recruitments.
const normalise = (text: string) => text.toLowerCase().replace(/[\s.‐‑–—-]+/g, ' ').trim();

export function matchesExamSearch(id: string, query: string, ...fields: string[]) {
  const term = normalise(query);
  if (fields.some(field => normalise(field).includes(term))) return true;
  if (id !== 'mp-high-court') return false;
  const alias = term
    .replace(/\b(?:m p|mp|madhya pradesh) ?(?:high court|hc|district court)\b/g, 'mphc')
    .replace(/\b(?:assistant grade|ag) ?(?:iii|3)\b/g, 'ag3');
  return ['mphc ag3 hindi typing test', 'mphc hindi typing course', 'mp high court assistant grade 3',
    'madhya pradesh high court', 'मध्य प्रदेश उच्च न्यायालय सहायक ग्रेड 3', 'सहायक ग्रेड ३']
    .some(label => label.includes(alias));
}
