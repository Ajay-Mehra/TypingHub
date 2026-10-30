const PRACTICE_SOURCES = ['original-fictional', 'official-judgment', 'previous-year-typing'];

// Only allow court-hosted source links, never javascript URLs or arbitrary
// user-controlled hosts. A source label records admin attribution; it is not
// an automatic authenticity judgement by this endpoint.
function passageSourceFields(item) {
  if (!item.practiceSource) return {};
  if (!PRACTICE_SOURCES.includes(item.practiceSource)) throw new Error('Unknown passage source type.');
  if (item.practiceSource === 'original-fictional') return { practiceSource: item.practiceSource };
  const source = item.source;
  if (!source || typeof source.url !== 'string') throw new Error('An attributed passage needs an official source link.');
  let url;
  try { url = new URL(source.url); } catch { throw new Error('Invalid passage source URL.'); }
  if (url.protocol !== 'https:' || !['delhihighcourt.nic.in', 'www.delhihighcourt.nic.in'].includes(url.hostname) || url.username || url.password || url.port || !/\.pdf(?:\/|$)/i.test(url.pathname)) {
    throw new Error('Use the HTTPS Delhi High Court PDF source URL.');
  }
  const clean = {};
  for (const [key, max] of Object.entries({ title: 300, pages: 40, exam: 150, testDate: 80, note: 600 })) {
    if (source[key] !== undefined) {
      if (typeof source[key] !== 'string' || source[key].length > max || /[<>\x00-\x1f]/.test(source[key])) throw new Error(`Invalid source ${key}.`);
      clean[key] = source[key].trim();
    }
  }
  if (!clean.title || !/^\d+(?:-\d+)?$/.test(clean.pages || '')) throw new Error('Source title and PDF page range are required.');
  if (item.practiceSource === 'previous-year-typing' && (!clean.exam || !clean.testDate)) throw new Error('Previous-year attribution needs the exam and actual test date.');
  return { practiceSource: item.practiceSource, source: { url: url.href, ...clean } };
}
module.exports = { PRACTICE_SOURCES, passageSourceFields };
