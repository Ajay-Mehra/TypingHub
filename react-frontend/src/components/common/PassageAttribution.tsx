import React from 'react';
import {PassageDetails} from '../../utils/passagePresentation';
export default function PassageAttribution({passage}:{passage?:PassageDetails}){
 if(passage?.practiceSource!=='licensed-excerpt'||passage.source?.license!=='CC-BY-SA-4.0'||!passage.source.attributions?.length)return null;
 const credits=passage.source.attributions.filter(a=>{
  try{const u=new URL(a.url);return u.protocol==='https:'&&['en.wikipedia.org','simple.wikipedia.org','hi.wikipedia.org'].includes(u.hostname)&&u.pathname==='/w/index.php'&&/^\d+$/.test(u.searchParams.get('oldid')||'');}catch{return false;}
 });
 if(!credits.length)return null;
 return <details style={{margin:'8px 0',fontSize:'12px',lineHeight:1.5}}>
  <summary>Reading excerpt sources · CC BY-SA 4.0</summary>
  <p>Wikipedia contributors; reading excerpts adapted and normalised for keyboard practice. Source revisions contain the original wording. Text is available under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>.</p>
  <ul>{credits.map(a=><li key={a.url}><a href={a.url} target="_blank" rel="noopener noreferrer">{a.title} · source revision</a></li>)}</ul>
  {passage.content && <button type="button" onClick={()=>{
   const text=`${passage.title || 'Reading practice'}\n\n${passage.content}\n\nWikipedia contributors. Reading excerpts adapted and normalised for keyboard practice. Original wording is available at the source revisions. CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/\n${credits.map(a=>`${a.title}: ${a.url}`).join('\n')}`;
   const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
   const link=document.createElement('a');link.href=url;link.download='typinghub-reading-excerpt.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }}>Download reading text and credits</button>}
 </details>;
}
