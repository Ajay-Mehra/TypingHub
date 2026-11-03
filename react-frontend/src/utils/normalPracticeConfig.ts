import type { TypingEngineConfig } from '../components/common/TypingEngine';
const { normalPracticeBySlug } = require('../data/normalPracticeProfiles') as typeof import('../data/normalPracticeProfiles');

export function normalPracticeConfig(slug: string, base: TypingEngineConfig): TypingEngineConfig {
  const profile = normalPracticeBySlug[slug];
  if (!profile) return base;
  return { ...base, passageCategory: profile.category, normalPractice: slug,
    practiceLanguages: profile.languages, showPassageLibrary: true,
    defaultLanguage: profile.defaultLanguage || 'english',
    ...(profile.languages.includes('hindi') ? { hindiMinWpm: base.hindiMinWpm ?? 25 } : { hindiMinWpm: undefined }),
    ...(profile.hindiLayout ? { hindiLayout: profile.hindiLayout } : {}),
  };
}
