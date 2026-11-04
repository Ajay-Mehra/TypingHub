export interface PassageDetails {
  contentHash?: string;
  practiceBank?: string;
  practiceRoute?: string;
  legacyGeneralPractice?: boolean;
  legacyNormalPractice?: boolean;
  title?: string;
  content?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  wordCount?: number;
  language?: 'english' | 'hindi';
  contentCreatedAt?: string;
  contentUpdatedAt?: string;
  practiceSource?: 'original-fictional' | 'original-practice' | 'official-judgment' | 'previous-year-typing' | 'licensed-excerpt';
  source?: { url: string; title: string; pages?: string; exam?: string; testDate?: string; note?: string;license?:string;attributions?:Array<{url:string;title:string;attribution?:string;revision?:string}> };
}

export const DIFFICULTY_LABELS = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
export const SOURCE_LABELS = { 'original-fictional': 'Original mock', 'original-practice': 'Original practice', 'official-judgment': 'Judgment extract', 'previous-year-typing': 'Previous-year matter', 'licensed-excerpt':'Licensed reading excerpt' };
export function passageChoiceOrder(a: { passage: PassageDetails; index: number }, b: { passage: PassageDetails; index: number }): number {
  const rank = { easy: 0, medium: 1, hard: 2 };
  return (a.passage.difficulty ? rank[a.passage.difficulty] : 3) - (b.passage.difficulty ? rank[b.passage.difficulty] : 3) || a.index - b.index;
}

export function orderedPassageChoices(passages: readonly PassageDetails[]) {
  return passages.map((passage, index) => ({ passage, index }))
    .sort(passageChoiceOrder)
    .map((choice, position) => ({ ...choice, position }));
}

export function passageDisplayTitle(passage: PassageDetails): string {
  return (passage.title || '').replace(/^\d+\.\s*/, '')
    .replace(/^free[ -]+(?:sample|practice)\s*[-–—:]\s*/i, '').trim() || 'Passage';
}
const FRESH_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;

export function passageFreshness(passage: PassageDetails, now = Date.now()): 'NEW' | 'UPDATED' | null {
  const recent = (value?: string) => {
    const time = value ? Date.parse(value) : NaN;
    return Number.isFinite(time) && time <= now && now - time < FRESH_WINDOW_MS;
  };
  if (recent(passage.contentUpdatedAt)) return 'UPDATED';
  if (recent(passage.contentCreatedAt)) return 'NEW';
  // updatedAt includes title/category edits, so it cannot prove fresh content.
  return null;
}

export function passageOptionLabel(passage: PassageDetails, position: number, now = Date.now()): string {
  const difficulty = passage.difficulty ? `[${DIFFICULTY_LABELS[passage.difficulty]}] ` : '';
  const fresh = passageFreshness(passage, now);
  return `${position + 1}. ${difficulty}${passageDisplayTitle(passage)}${fresh ? ` · ${fresh}` : ''}`;
}
