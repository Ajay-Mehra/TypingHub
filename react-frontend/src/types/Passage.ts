import {PassageDetails} from '../utils/passagePresentation';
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
  practiceSource?: PassageDetails['practiceSource'];
  source?: PassageDetails['source'];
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
