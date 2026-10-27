export interface InitialPassage {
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
      .map(p => ({ content: p.content, ...(typeof p.title === 'string' ? { title: p.title } : {}), ...(typeof p.id === 'number' ? { id: p.id } : {}) }));
  } catch {
    return [];
  }
}
