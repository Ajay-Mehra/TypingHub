// One content bank per public practice route. Layout names are keyboard
// mappings, not licences to redistribute proprietary font binaries.
// Keep this shared CommonJS module free of Babel-injected ESM spread helpers.
const make=(slug,title,languages,minutes=10,options={})=>Object.assign({slug,title,languages,minutes,category:`Practice Bank: ${slug}`,minimumPerLevel:4},options);
const normalPracticeProfiles=[
 make('english-typing-test','English Typing Test',['english']),
 make('hindi-typing-test','Hindi Typing Test',['hindi'],10,{defaultLanguage:'hindi'}),
 ...[1,2,5,10,15].map(n=>make(`${n}-minute-typing-test`,`${n} Minute Typing Test`,['english','hindi'],n,{fixedDuration:true})),
 make('10-minute-hindi-typing-test','10 Minute Hindi Typing Test',['hindi'],10,{defaultLanguage:'hindi',fixedDuration:true}),
 make('kruti-dev-typing-test','Kruti Dev Typing Test',['hindi'],10,{defaultLanguage:'hindi',hindiLayout:'krutidev'}),
 make('mangal-typing-test','Mangal Typing Test',['hindi'],10,{defaultLanguage:'hindi',hindiLayout:'inscript'}),
 make('remington-gail-typing-test','Remington GAIL Typing Test',['hindi'],10,{defaultLanguage:'hindi',hindiLayout:'remington'}),
 make('typing-test-paragraph','English Typing Paragraph Practice',['english'],10,{paragraphLibrary:true}),
 make('hindi-typing-paragraph','Hindi Typing Paragraph Practice',['hindi'],10,{defaultLanguage:'hindi',paragraphLibrary:true}),
 make('number-typing-test','Number Typing Test',['english'],5,{fixedDuration:true,numeric:true}),
 make('35-wpm-typing-test','35 WPM Practice Test',['english','hindi'],10,{fixedDuration:true,minWpm:35}),
 make('2000-key-depressions-typing-test','2000 Character Practice Test',['english'],15,{fixedDuration:true,exactCharacters:2000,minWpm:27}),
];
const normalPracticeBySlug=Object.fromEntries(normalPracticeProfiles.map(p=>[p.slug,p]));
const normalPracticeByCategory=Object.fromEntries(normalPracticeProfiles.map(p=>[p.category,p]));
// Design capacity (60 English / 40 Hindi five-character WPM), not an official exam requirement or a speed cap. A very
// fast typist can finish the finite text; report the actual elapsed time.
function practiceLength(profile,language){
 if(profile.exactCharacters)return {min:2000,max:2000};
 const minutes=profile.fixedDuration?profile.minutes:15;
 const cpm=profile.numeric?450:language==='hindi'?200:300;
 const min=Math.max(750,minutes*cpm);
 return {min,max:min+Math.max(600,Math.round(min*.18))};
}
exports.normalPracticeProfiles = normalPracticeProfiles;
exports.normalPracticeBySlug = normalPracticeBySlug;
exports.normalPracticeByCategory = normalPracticeByCategory;
exports.practiceLength = practiceLength;
