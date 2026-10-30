export interface Passage {
  _id: string;
  title: string;
  content: string;
  category?: string;
  createdAt: Date;
  updatedAt?: Date;
  contentCreatedAt?: string;
  contentUpdatedAt?: string;
  contentHash?: string;
  practiceSource?: 'original-fictional' | 'original-practice' | 'official-judgment' | 'previous-year-typing';
  source?: { url: string; title: string; pages: string; exam?: string; testDate?: string; note?: string };
  assignedTo?: string[];
  testType?: string;
  testTypes?: string[];
  difficulty?: 'easy' | 'medium' | 'hard';
  language?: 'english' | 'hindi';
  wordCount?: number;
  isActive?: boolean;
}

export interface CharacterHighlight {
  char: string;
  status: 'correct' | 'wrong';
}
