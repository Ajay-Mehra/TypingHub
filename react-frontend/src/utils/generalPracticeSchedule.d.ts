export const GENERAL_PRACTICE_CATEGORY: string;
export const GENERAL_PRACTICE_BANK: string;
export const LEVELS: Array<'easy' | 'medium' | 'hard'>;
export function practiceDay(now?: number): string;
export function dayNumber(day: string): number;
export function millisecondsToNextDay(now?: number): number;
export function dailyPassages<T extends { difficulty?: string; contentHash?: string; title?: string }>(passages: T[], day?: string): T[];
