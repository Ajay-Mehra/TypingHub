// Synthetic fixtures only: repeated clauses deliberately test boundaries, never upload content.
const assert=require('node:assert/strict');
const {normalPracticeProfiles,validateBank}=require('../utils/normalPractice');
const {practiceLength}=require('../../react-frontend/src/data/normalPracticeProfiles');
const {analysePassage}=require('../utils/passageMetadata');
const {passageSourceFields}=require('../utils/passageSource');
const samples={english:{
 easy:'We read a short note and type it with care. ',
 medium:'The group discussed a practical plan for sharing information with local people. Members agreed to review the results after a reasonable period of time. ',
 hard:'Institutional accountability requires transparent communication, comprehensive documentation and independent verification; administrative responsibilities cannot be discharged through superficial assurances when implementation deficiencies remain unresolved. ',
},hindi:{
 easy:'हम घर के पास रोज सैर करते हैं। ठंडी हवा से मन को आराम मिलता है। ',
 medium:'कार्यालय की व्यवस्था में परिवर्तन के बाद लोगों ने अपने काम की सूची बनाई। सभी को समय पर जानकारी दी गई। प्रशिक्षक ने आवश्यक प्रक्रिया समझाई और बाकी लोगों ने अपनी बात रखी। ',
 hard:'प्रशासनिक उत्तरदायित्व सुनिश्चित करने के लिए प्रत्येक प्रशिक्षण कार्यक्रम का स्वतंत्र मूल्यांकन आवश्यक है। संस्थागत प्रतिबद्धता, व्यापक विश्लेषण तथा स्पष्ट कार्यप्रणाली विश्वसनीय निष्कर्ष प्रस्तुत करते हैं। ',
}};
function normalFixtures(profile){
 return profile.languages.flatMap(language=>(profile.numeric?['easy']:['easy','medium','hard']).flatMap(level=>Array.from({length:profile.numeric?12:4},(_,i)=>{
  const len=practiceLength(profile,language),prefix=`${profile.slug} ${language} ${level} ${String.fromCharCode(65+i)}. `;
  const text=profile.numeric?'12.50 45.75 90.25 23.125 87.50 46.375 ':samples[language][level];
  const content=(prefix+text.repeat(Math.ceil(len.min/text.length)+2)).slice(0,len.min).trimEnd();
  // Keep exact-character fixtures at their exact length without trailing space.
  const padded=content.length<len.min?content+'a'.repeat(len.min-content.length):content;
  return {title:`${i+1}. ${profile.slug} ${language} ${level} fixture`,content:padded,practiceSource:'original-practice',testTypes:[profile.category]};
 })));
}
async function runNormalPracticeTests(){
 assert.equal(normalPracticeProfiles.length,16);assert.equal(new Set(normalPracticeProfiles.map(p=>p.category)).size,16);
 for(const profile of normalPracticeProfiles){
  const rows=normalFixtures(profile),counts=validateBank(profile,rows);
  for(const language of profile.languages){assert(counts[language]);if(!profile.numeric)assert.deepEqual(counts[language],{easy:4,medium:4,hard:4});}
  assert.throws(()=>validateBank(profile,[...rows,rows[0]]),/Duplicate/);
  assert.throws(()=>validateBank(profile,rows.map((p,i)=>i===0?{...p,testTypes:[profile.category,'SSC CGL Course']}:p)),/only bank/);
  assert.throws(()=>validateBank(profile,rows.map((p,i)=>i===0?{...p,content:analysePassage(p.content).language==='hindi'?'छोटा पाठ।':'Too short.'}:p)),/characters/);
  if(profile.exactCharacters)assert(rows.every(p=>p.content.length===2000));
 }
 const licensed={practiceSource:'licensed-excerpt',source:{license:'CC-BY-SA-4.0',attributions:[{title:'Reading',url:'https://en.wikipedia.org/w/index.php?oldid=12345'}]}};
 const clean=passageSourceFields(licensed);assert.equal(clean.source.attributions[0].attribution,'Wikipedia contributors');
 for(const url of ['javascript:alert(1)','https://evil.example/w/index.php?oldid=12345','https://en.wikipedia.org/wiki/Reading','https://en.wikipedia.org/w/index.php?oldid=12345&token=secret'])assert.throws(()=>passageSourceFields({...licensed,source:{...licensed.source,attributions:[{title:'Reading',url}]}}));
 console.log('Normal practice: 16 profiles, 22 language banks, computed balance, exact length, exclusivity and licensed-source validation passed.');
}
if(require.main===module)runNormalPracticeTests().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={normalFixtures,runNormalPracticeTests};
