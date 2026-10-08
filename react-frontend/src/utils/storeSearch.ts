import { Product } from '../types/Product';

/**
 * Store search that understands how students actually type queries:
 * "best keyboard for ssc cgl typing test", "mouse under 300",
 * "wireless keyboard below 1000", "laptop for typing", "sasta keyboard".
 *
 * The query is read for a category, a price limit, exam intent and the
 * remaining words; products are scored on title, brand, tags, features,
 * specs and description. Filler words ("best", "for", "konsa") are ignored.
 */

const STOP_WORDS = new Set([
  'best', 'good', 'top', 'buy', 'which', 'what', 'is', 'the', 'a', 'an', 'for', 'of', 'to', 'in', 'on', 'and',
  'with', 'me', 'my', 'online', 'india', 'price', 'prices', 'rs', 'inr', 'rupees', 'rupee', 'recommended', 'suggest',
  'konsa', 'kaunsa', 'sabse', 'accha', 'achha', 'acha', 'chahiye', 'ke', 'ki', 'ka', 'liye', 'lie', 'wala', 'wali',
  'practice', 'used', 'use', 'student', 'students', 'new', 'latest', 'model', 'models', 'study', 'class', 'classes',
  'home', 'office', 'work', 'daily', 'long', 'hours'
]);

// Words that point at a store category.
const CATEGORY_WORDS: Record<string, string> = {
  keyboard: 'keyboard', keyboards: 'keyboard', kb: 'keyboard', combo: 'keyboard',
  mouse: 'mouse', mice: 'mouse', mousepad: 'mouse', pad: 'mouse', mat: 'mouse',
  laptop: 'laptop', laptops: 'laptop', notebook: 'laptop',
  wrist: 'wrist-rest', 'wrist-rest': 'wrist-rest',
  lamp: 'lighting', light: 'lighting', lighting: 'lighting',
  chair: 'furniture', chairs: 'furniture', table: 'furniture', desk: 'furniture', furniture: 'furniture',
  headphone: 'audio', headphones: 'audio', headset: 'audio', earphone: 'audio', earphones: 'audio', audio: 'audio',
  book: 'books', books: 'books', guide: 'books',
  stand: 'accessories'
};

const KEEP_AS_TERM = new Set(['chair', 'chairs', 'table', 'desk', 'pad', 'mousepad', 'mat', 'stand', 'combo',
  'headset', 'earphone', 'earphones']);

// Exam words: they do not filter, they favour full-size wired keyboards.
const EXAM_WORDS = new Set(['ssc', 'cgl', 'chsl', 'ntpc', 'rrb', 'dest', 'exam', 'exams', 'typing', 'test', 'tests',
  'govt', 'government', 'court', 'police', 'clerk', 'ldc', 'deo', 'skill', 'speed', 'data', 'entry']);

const BUDGET_WORDS = new Set(['cheap', 'cheapest', 'budget', 'sasta', 'saste', 'sasti', 'affordable', 'low']);

export interface StoreQuery {
  terms: string[];
  category: string | null;
  maxPrice: number | null;
  minPrice: number | null;
  examIntent: boolean;
  budget: boolean;
}

const singular = (w: string) => (w.length > 4 && w.endsWith('es') && !w.endsWith('ses') ? w.slice(0, -2)
  : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);

export const parseStoreQuery = (raw: string): StoreQuery => {
  let text = ` ${String(raw || '').toLowerCase().replace(/₹/g, ' ').replace(/[,]/g, '')} `;
  let maxPrice: number | null = null;
  let minPrice: number | null = null;

  // "under 500", "below ₹1000", "less than 2k", "within 700", "<500", "500 se kam", "upto 800"
  const under = text.match(/(?:under|below|less than|within|upto|up to|max|<)\s*(\d+(?:\.\d+)?)\s*(k)?\b/) || text.match(/(\d+(?:\.\d+)?)\s*(k)?\s*(?:se kam|tak|ke andar|or less|and below)\b/);
  if (under) {
    maxPrice = Number(under[1]) * (under[2] ? 1000 : 1);
    text = text.replace(under[0], ' ');
  }
  const over = text.match(/(?:above|over|more than|>)\s*(\d+(?:\.\d+)?)\s*(k)?\b/) || text.match(/(\d+(?:\.\d+)?)\s*(k)?\s*(?:se zyada|se upar|or more|and above)\b/);
  if (over) {
    minPrice = Number(over[1]) * (over[2] ? 1000 : 1);
    text = text.replace(over[0], ' ');
  }
  // Two-word product names that would otherwise be read as the wrong category.
  text = text.replace(/\bdesk\s+(mat|pad)s?\b/g, ' mat ').replace(/\blaptop\s+stands?\b/g, ' stand ')
    .replace(/\blaptop\s+(table|desk)s?\b/g, ' table ').replace(/\bmouse\s*pads?\b/g, ' mousepad ');
  text = text.replace(/full[\s-]+size/g, ' fullsize ').replace(/number\s+pad|num\s*pad|numeric\s+keypad/g, ' numpad ');

  const words = text.split(/[^a-z0-9+-]+/).filter(Boolean);
  let category: string | null = null;
  let examIntent = false;
  let budget = false;
  const terms: string[] = [];
  for (const w of words) {
    // Words that name a kind of product inside a category ("chair" vs table,
    // "pad" vs mouse) set the category and still have to match.
    if (CATEGORY_WORDS[w] && KEEP_AS_TERM.has(w)) {
      if (!category) category = CATEGORY_WORDS[w];
      terms.push(singular(w === 'mousepad' ? 'pad' : w));
      continue;
    }
    if (CATEGORY_WORDS[w] && !category) { category = CATEGORY_WORDS[w]; continue; }
    if (CATEGORY_WORDS[w]) continue;
    if (EXAM_WORDS.has(w)) { examIntent = true; continue; }
    if (BUDGET_WORDS.has(w)) { budget = true; continue; }
    if (STOP_WORDS.has(w) || /^\d+$/.test(w)) continue;
    terms.push(singular(w));
  }
  return { terms, category, maxPrice, minPrice, examIntent, budget };
};

const haystack = (p: Product) => {
  const specs = Object.entries(p.specs || {}).map(([k, v]) => `${k} ${v}`).join(' ');
  return {
    title: `${p.title} ${(p as any).brand || ''}`.toLowerCase(),
    strong: [...(p.tags || []), ...(p.features || []), specs].join(' ').toLowerCase()
      .replace(/full[\s-]+size/g, 'fullsize').replace(/number\s+pad|num\s*pad|numeric\s+keypad/g, 'numpad'),
    body: `${p.description || ''} ${p.category} ${p.vendor || ''}`.toLowerCase()
  };
};

/** True when a product looks like an exam-style keyboard: wired, full-size, number pad. */
const examStyleBoost = (p: Product, h: ReturnType<typeof haystack>) => {
  if (p.category !== 'keyboard') return 0;
  let boost = 0;
  if (/fullsize|104|numpad/.test(h.strong + h.title)) boost += 3;
  if (/wired/.test(h.strong + h.title) && !/wireless/.test(h.title)) boost += 2;
  if (/mechanical|tkl|tenkeyless/.test(h.title)) boost -= 2;
  return boost;
};

/**
 * Filters and ranks products for a free-text query. Returns null when the
 * query is empty (caller keeps its own order); otherwise ranked products.
 */
export const searchStoreProducts = (products: Product[], raw: string): Product[] | null => {
  if (!String(raw || '').trim()) return null;
  const q = parseStoreQuery(raw);

  const scored = products.map((p) => {
    if (q.category && p.category !== q.category) return null;
    if (q.maxPrice != null && p.discountedPrice > q.maxPrice) return null;
    if (q.minPrice != null && p.discountedPrice < q.minPrice) return null;
    const h = haystack(p);
    let score = 0;
    let matched = 0;
    for (const t of q.terms) {
      const re = new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);
      if (re.test(h.title)) { score += 4; matched++; }
      else if (re.test(h.strong)) { score += 2; matched++; }
      else if (re.test(h.body)) { score += 1; matched++; }
    }
    // Every remaining word must match somewhere ("wireless keyboard" should
    // not return wired ones); with no words left, the category/price decide.
    if (q.terms.length && matched < q.terms.length) return { p, score, matched, partial: true };
    if (q.examIntent) score += examStyleBoost(p, h);
    return { p, score, matched, partial: false };
  }).filter(Boolean) as { p: Product; score: number; matched: number; partial: boolean }[];

  let pool = scored.filter((s) => !s.partial);
  // Nothing matched every word: fall back to products that match some of them.
  if (!pool.length) pool = scored.filter((s) => s.matched > 0);
  // Exam words alone ("ssc typing test") with no category: lead with keyboards.
  if (!q.category && !q.terms.length && q.examIntent) {
    pool = pool.filter((s) => s.p.category === 'keyboard' || s.p.category === 'mouse' || s.p.category === 'books');
  }

  return pool
    .sort((a, b) => b.score - a.score
      || (q.budget ? a.p.discountedPrice - b.p.discountedPrice : 0)
      || (a.p.priority || 100) - (b.p.priority || 100)
      || a.p.discountedPrice - b.p.discountedPrice)
    .map((s) => s.p);
};
