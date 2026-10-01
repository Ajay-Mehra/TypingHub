import { DualColSectionData } from '../types/examInfo';

// Describes our shared alignment/report engine, not any recruiting body's marks.
export const practiceErrorEvaluation: DualColSectionData = {
  title: 'Understanding Your TypingHub Practice Report',
  card1: {
    title: 'Characters and words',
    items: [
      { badge: 'i', badgeType: 'info', highlight: 'Character comparison', text: 'Ordinary incorrect, extra or missing characters carry full weight in the practice analysis. A single misspelled word can contain several character errors.' },
      { badge: 'i', badgeType: 'info', highlight: 'Case and punctuation', text: 'Case-only substitutions and punctuation substitutions receive half weight. Added or omitted characters are counted separately.' },
      { badge: 'i', badgeType: 'info', highlight: 'Skipped or extra words', text: 'The report identifies missing and extra words as well as character differences. Read the highlighted passage to understand each mismatch.' }
    ]
  },
  card2: {
    title: 'Using the result',
    items: [
      { badge: 'i', badgeType: 'info', highlight: 'Two accuracy measures', text: 'Character accuracy and word accuracy measure different things. A word counts as correct only when it matches the reference word.' },
      { badge: 'i', badgeType: 'info', highlight: 'Practice targets', text: 'A practice pass or fail is based on this test’s configured targets. It is not a recruiting authority’s qualification decision.' },
      { badge: 'i', badgeType: 'info', highlight: 'Official evaluation', text: 'Check the notice and evaluation instructions for your exact recruitment year, post and category. Do not convert this report into official examination marks.' }
    ]
  }
};
