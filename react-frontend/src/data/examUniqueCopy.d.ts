import { FaqItem } from '../types/examInfo';

export interface ExamUniqueCopy {
  heading: string;
  pageTitle?: string;
  description: string;
  whatDiffers: string[];
  uniqueFaqs: FaqItem[];
}

export const examUniqueCopy: Record<string, ExamUniqueCopy>;
