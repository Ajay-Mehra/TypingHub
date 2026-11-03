const PRACTICE_SOURCES = ['original-fictional', 'original-practice', 'official-judgment', 'previous-year-typing', 'licensed-excerpt'];

// Only allow authority-hosted source links, never javascript URLs or arbitrary
// user-controlled hosts. A source label records admin attribution; it is not
// an automatic authenticity judgement by this endpoint.
function passageSourceFields(item) {
  if (!item.practiceSource) return {};
  if (!PRACTICE_SOURCES.includes(item.practiceSource)) throw new Error('Unknown passage source type.');
  if (['original-fictional', 'original-practice'].includes(item.practiceSource)) return { practiceSource: item.practiceSource };
  if(item.practiceSource==='licensed-excerpt'){
    const s=item.source;
    if(!s||s.license!=='CC-BY-SA-4.0'||!Array.isArray(s.attributions)||!s.attributions.length||s.attributions.length>16)throw new Error('Licensed excerpts require CC BY-SA attribution for each source.');
    const attributions=s.attributions.map(a=>{
      let u;try{u=new URL(a.url);}catch{throw new Error('Invalid excerpt source URL.');}
      if(u.protocol!=='https:'||!['en.wikipedia.org','simple.wikipedia.org','hi.wikipedia.org'].includes(u.hostname)||u.username||u.password||u.port||u.pathname!=='/w/index.php'||!/^\d+$/.test(u.searchParams.get('oldid')||'')||[...u.searchParams.keys()].some(k=>k!=='oldid'))throw new Error('Use a permanent HTTPS Wikipedia revision link.');
      if(typeof a.title!=='string'||!a.title.trim()||a.title.length>300||/[<>\x00-\x1f]/.test(a.title))throw new Error('Invalid excerpt title.');
      return {url:u.href,title:a.title.trim(),attribution:'Wikipedia contributors',revision:u.searchParams.get('oldid')};
    });
    return {practiceSource:'licensed-excerpt',source:{url:attributions[0].url,title:attributions.map(a=>a.title).join(' / ').slice(0,300),license:'CC-BY-SA-4.0',note:'Reading excerpts adapted and normalised for keyboard practice. Not an examination paper. Original wording is available at the source revision.',attributions}};
  }
  const source = item.source;
  if (!source || typeof source.url !== 'string') throw new Error('An attributed passage needs an official source link.');
  let url;
  try { url = new URL(source.url); } catch { throw new Error('Invalid passage source URL.'); }
  const hosts = ['delhihighcourt.nic.in', 'www.delhihighcourt.nic.in'];
  if (item.practiceSource === 'previous-year-typing') hosts.push('ssc.gov.in', 'www.ssc.gov.in', 'ssc.nic.in', 'www.ssc.nic.in', 'doc.ssc.nic.in');
  if (url.protocol !== 'https:' || !hosts.includes(url.hostname) || url.username || url.password || url.port || !/\.pdf(?:\/|$)/i.test(url.pathname)) {
    throw new Error(item.practiceSource === 'previous-year-typing' ? 'Use an official HTTPS SSC or Delhi High Court PDF source URL.' : 'Use the HTTPS Delhi High Court PDF source URL.');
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
