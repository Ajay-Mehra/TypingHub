const Passage=require('../models/Passage');
const Publication=require('../models/NormalPracticePublication');
const cache=require('./cache');
const {normalPracticeProfiles,normalPracticeByCategory,normalPracticeBySlug,practiceLength}=require('../../react-frontend/src/data/normalPracticeProfiles');
const {decoratePassage,hashContent}=require('./passageMetadata');
const {normalizedHash}=require('./generalPractice');
const {passageSourceFields}=require('./passageSource');
const BANK='normal-practice-v1';
const isReservedPassage=p=>(p.testTypes||[]).some(c=>!!normalPracticeByCategory[c]);
function sourceFields(p){
 if(!['original-practice','original-fictional','licensed-excerpt'].includes(p.practiceSource))throw Error('Normal practice needs original text or correctly attributed licensed excerpts, never a PYQ claim.');
 return passageSourceFields(p);
}
function validateBank(profile,rows){
 const counts=Object.fromEntries(profile.languages.map(l=>[l,{easy:0,medium:0,hard:0}])),seen=new Set();
 for(const row of rows){
  if(row.testTypes?.length!==1||row.testTypes[0]!==profile.category)throw Error('Each passage needs this route as its only bank assignment.');
  const p=decoratePassage(row),h=normalizedHash(p.content),len=practiceLength(profile,p.language);
  const displayed=p.content.replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[\u200b-\u200d\u2060\ufeff\u00ad]/g,'').normalize('NFC').replace(/\s+/g,' ').trim();
  if(displayed!==p.content)throw Error('Practice text must use canonical display spacing and Unicode; preview its actual character length.');
  if(!counts[p.language])throw Error('Unsupported language for this practice page.');
  if(seen.has(h))throw Error('Duplicate practice content.');seen.add(h);
  if(p.content.length<len.min||p.content.length>len.max)throw Error(`${p.title}: needs ${len.min}–${len.max} characters including spaces.`);
  if(profile.numeric&&p.analysis.digitRatio<.12)throw Error('Numeric practice needs real digit-heavy exercises.');
  sourceFields(p);counts[p.language][p.difficulty]++;
 }
 for(const l of profile.languages){
  if(profile.numeric){if(Object.values(counts[l]).reduce((s,n)=>s+n,0)<12)throw Error('Number practice needs at least12 distinct drills.');}
  else if(Object.values(counts[l]).some(n=>n<profile.minimumPerLevel))throw Error(`${l}: needs at least${profile.minimumPerLevel} computed passages at each training level.`);
 }
 return counts;
}
async function loadBank(profile){
 const key=`passages:normal-practice:${profile.slug}`,hit=cache.get(key);if(hit)return hit;
 const publication=await Publication.findById(profile.slug).lean();
 if(!publication){
  // Safe code-first rollout: preserve the currently deployed legacy choices,
  // without reassigning them. Publishing this route permanently ends fallback.
  const {passageFilterForCategory,isCoursePassage}=require('../controllers/passageController');
  const legacy=profile.numeric?'Number Typing Test':profile.languages[0]==='hindi'?'Hindi Typing Test':'Typing Test';
  const rows=await Passage.find(passageFilterForCategory(legacy)).sort({_id:-1}).lean();
  return {published:false,passages:rows.filter(p=>!isCoursePassage(p)&&!isReservedPassage(p)).map(p=>({...decoratePassage(p),legacyNormalPractice:true}))};
 }
 const rows=await Passage.find({_id:{$in:publication.manifest.map(m=>m.passageId)}}).lean();
 if(rows.length!==publication.manifest.length||rows.some(p=>hashContent(p.content)!==publication.manifest.find(m=>String(m.passageId)===String(p._id))?.contentHash))throw Error('Published route bank changed; review its current export.');
 validateBank(profile,rows);
 const result={published:true,revision:publication.revision,passages:rows.map(p=>({...decoratePassage(p),practiceBank:BANK,practiceRoute:profile.slug}))};
 cache.set(key,result,600);return result;
}
const escape=value=>String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
async function withNormalPracticeHtml(html,pathname,res){
 const profile=normalPracticeBySlug[pathname.replace(/^\/|\/+$/g,'')];if(!profile)return html;
 const bank=await loadBank(profile);if(!bank.passages.length)return html;
 const ordered=bank.passages.slice().sort((a,b)=>({easy:0,medium:1,hard:2}[a.difficulty]-{easy:0,medium:1,hard:2}[b.difficulty])||a.title.localeCompare(b.title,undefined,{numeric:true}));
 const initial=profile.languages.flatMap(l=>ordered.filter(p=>p.language===l).slice(0,1));
 if(!initial.length)return html;
 const rows=initial.map(p=>({title:p.title,content:p.content,contentHash:p.contentHash,difficulty:p.difficulty,language:p.language,practiceSource:p.practiceSource,source:p.source,...(bank.published?{practiceBank:BANK,practiceRoute:profile.slug}:{legacyNormalPractice:true})}));
 const json=JSON.stringify({route:'/'+profile.slug,categories:[{category:profile.category,passages:rows}]}).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
 html=html.replace(/<script\b(?=[^>]*\bid="th-initial-passages")[^>]*>[\s\S]*?<\/script>/g,'');
 html=html.replace('</body>',()=>`<script id="th-initial-passages" type="application/json">${json}</script></body>`);
 html=html.replace(/(<p\b[^>]*class="sample-text[^"\n]*"[^>]*>)[\s\S]*?(<\/p>)/,(_,a,b)=>a+escape(initial[0].content)+b);
 if(profile.paragraphLibrary){
  const language=profile.defaultLanguage||'english',library=ordered.filter(p=>p.language===language),speeds=language==='hindi'?[20,25,30]:[25,30,35,40];
  // Non-home snapshots are client-rendered. Keep crawler/first-paint library
  // text and timing rows current after a reviewed import, without a rebuild.
  const timingRows=library.map(p=>`<tr><th scope="row">${escape(p.title)}</th><td>${p.content.length}</td>${speeds.map(speed=>`<td>${Math.round(p.content.length/5/speed*10)/10} min</td>`).join('')}</tr>`).join('');
  html=html.replace(/(<section\b[^>]*aria-labelledby="(?:hpara|para)-lengths"[^>]*>[\s\S]*?<tbody>)[\s\S]*?(<\/tbody>)/,(_,a,b)=>a+timingRows+b);
  const articles=library.map((p,i)=>{
   const credits=p.practiceSource==='licensed-excerpt'?`<details><summary>Reading excerpt sources · CC BY-SA 4.0</summary><p>Wikipedia contributors; adapted and normalised for keyboard practice. <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p><ul>${p.source.attributions.map(a=>`<li><a href="${escape(a.url)}">${escape(a.title)} · source revision</a></li>`).join('')}</ul></details>`:'';
   return `<article class="th-card kw-passage" lang="${language==='hindi'?'hi':'en'}"><h3>${i+1}. ${escape(p.title.replace(/^\d+\.\s*/,''))}</h3><p class="kw-passage-meta" lang="en">${p.wordCount} words · ${p.content.length.toLocaleString('en-IN')} characters · about ${Math.round(p.content.length/5/30*10)/10} min at 30 WPM</p><p class="kw-passage-text">${escape(p.content)}</p><button type="button" class="th-btn th-btn--secondary th-btn--sm" disabled>Type it in the test above</button>${credits}</article>`;
  }).join('');
  html=html.replace(/<div class="kw-passages">[\s\S]*?<\/div>/,()=>`<div class="kw-passages">${articles}</div>`);
 }
 if(res)res.setHeader('Cache-Control','public, max-age=60, must-revalidate');
 return html;
}
module.exports={BANK,normalPracticeProfiles,normalPracticeByCategory,normalPracticeBySlug,isReservedPassage,sourceFields,validateBank,loadBank,withNormalPracticeHtml};
