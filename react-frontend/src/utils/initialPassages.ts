import { PassageDetails } from './passagePresentation';

export interface InitialPassage extends PassageDetails {
  id?: number;
  title?: string;
  content: string;
}

/** Read only the anonymous public list bundled with this exact route's HTML.
 * The normal API request still revalidates it, including its access decision.
 * This is not a cache of signed-in or paid course responses.
 */
export function readInitialPassages(category: string): InitialPassage[] {
  if (typeof document === 'undefined' || typeof window === 'undefined') return [];
  const route = window.location.pathname.replace(/\/+$/, '') || '/';
  if (route.startsWith('/courses/') || route === '/custom-typing-test') return [];
  const json = document.getElementById('th-initial-passages')?.textContent;
  if (!json || json.length > 1000000) return [];
  try {
    const snapshot = JSON.parse(json);
    if (snapshot.route !== route || !Array.isArray(snapshot.categories)) return [];
    const list = snapshot.categories.find((entry: { category?: string }) => entry?.category === category)?.passages;
    if (!Array.isArray(list) || list.length > 100) return [];
    return list.filter((p): p is InitialPassage => p && typeof p.content === 'string' && p.content.trim().length > 0)
      .map(p => ({ content: p.content, ...(typeof p.title === 'string' ? { title: p.title } : {}), ...(typeof p.id === 'number' ? { id: p.id } : {}),
        ...(['easy', 'medium', 'hard'].includes(p.difficulty || '') ? { difficulty: p.difficulty } : {}),
        ...(p.language === 'english' || p.language === 'hindi' ? { language: p.language } : {}),
        ...(typeof p.contentHash === 'string' && /^[a-f0-9]{64}$/.test(p.contentHash) ? { contentHash: p.contentHash } : {}),
        ...(['general-practice-v1','normal-practice-v1'].includes(p.practiceBank||'') ? { practiceBank: p.practiceBank } : {}),
        ...(typeof p.practiceRoute==='string' ? {practiceRoute:p.practiceRoute}:{}),
        ...(p.legacyGeneralPractice === true ? { legacyGeneralPractice: true } : {}),
        ...(p.legacyNormalPractice === true ? { legacyNormalPractice: true } : {}),
        ...(['original-practice','original-fictional','licensed-excerpt'].includes(p.practiceSource||'') ? { practiceSource: p.practiceSource } : {}),
        ...(p.practiceSource==='licensed-excerpt'&&p.source?.license==='CC-BY-SA-4.0'&&Array.isArray(p.source.attributions)&&p.source.attributions.length<=16 ? {source:p.source}:{}),
      }));
  } catch {
    return [];
  }
}
