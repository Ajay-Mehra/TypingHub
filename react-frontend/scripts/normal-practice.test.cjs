// Production bundle, isolated loopback server, synthetic banks; no live DB/API.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),puppeteer=require('puppeteer');
const {normalPracticeProfiles,loadBank,withNormalPracticeHtml}=require('../../backend/utils/normalPractice');
const {normalFixtures}=require('../../backend/tests/normal_practice.test');
const {decoratePassage,hashContent}=require('../../backend/utils/passageMetadata');
const Passage=require('../../backend/models/Passage'),Publication=require('../../backend/models/NormalPracticePublication'),cache=require('../../backend/utils/cache');
const build=path.resolve(__dirname,'..',process.env.BUILD_PATH||'build');
const output=path.resolve(__dirname,'../../tmp/normal-browser');
const banks=new Map(normalPracticeProfiles.map((p,index)=>{
 const source=process.env.NORMAL_PRACTICE_PACKAGES?JSON.parse(fs.readFileSync(path.join(process.env.NORMAL_PRACTICE_PACKAGES,p.slug+'.json'),'utf8')).passages:normalFixtures(p);
 return [p.slug,source.map((row,i)=>({...row,testTypes:[p.category],_id:(index*100+i+1).toString(16).padStart(24,'0')}))];
}));
const rows=[...banks.values()].flat();
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp'};
const normalise=s=>s.replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[\u200b-\u200d\u2060\ufeff\u00ad]/g,'').normalize('NFC').replace(/\s+/g,' ').trim();
const passageReady=()=>{
 const input=document.querySelector('.typing-area');
 return input&&Object.keys(input).some(key=>key.startsWith('__reactProps'))&&document.querySelector('.sample-text .word');
};
(async()=>{
 const old={find:Passage.find,pub:Publication.findById};
 Passage.find=filter=>({lean:async()=>rows.filter(p=>filter._id.$in.map(String).includes(p._id))});
 Publication.findById=id=>({lean:async()=>({revision:'isolated-browser',manifest:banks.get(id).map(p=>({passageId:p._id,contentHash:hashContent(p.content)}))})});cache.clear();
 const server=http.createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,'http://localhost'),slug=url.pathname.slice(1);
   let file=path.resolve(build,'.'+url.pathname);if(!file.startsWith(build+path.sep)){res.writeHead(400);return res.end();}
   if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
   if(!fs.existsSync(file)&&process.env.NORMAL_PREVIEW_SHELL&&banks.has(slug))file=path.join(build,'index.html');
   if(!fs.existsSync(file)){res.writeHead(404);return res.end();}
   res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');
   if(banks.has(slug))return res.end(await withNormalPracticeHtml(fs.readFileSync(file,'utf8'),url.pathname,res));
   fs.createReadStream(file).pipe(res);
  }catch(e){res.writeHead(500);res.end(e.message);}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await puppeteer.launch({headless:true,args:['--no-sandbox'],...(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})});
 const errors=[],writes=[],states=[];let apiFailure=false,page;
 try{
  fs.mkdirSync(output,{recursive:true});page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.setRequestInterception(true);page.on('request',async req=>{
   try{const u=new URL(req.url());
    if(u.pathname.startsWith('/api/')){
     if(req.method()!=='GET'){writes.push(u.pathname);return req.abort();}
     let body=[],status=200;const category=decodeURIComponent(u.pathname.split('/').pop());
     const profile=normalPracticeProfiles.find(p=>p.category===category);
     if(profile){if(apiFailure){body={message:'Injected outage'};status=503;}else body=(await loadBank(profile)).passages;}
     else if(u.pathname.includes('/courses')){status=403;body={message:'Isolated paid gate'};}
     else if(u.pathname.includes('/blogs'))body={blogs:[],total:0,totalPages:1};
     return req.respond({status,headers:{'Access-Control-Allow-Origin':origin},contentType:'application/json',body:JSON.stringify(body)});
    }
    if(u.origin!==origin&&!u.protocol.startsWith('data'))return req.abort();return req.continue();
   }catch{if(!req.isInterceptResolutionHandled())req.abort();}
  });
  for(const width of [320,390,1365])for(const profile of normalPracticeProfiles){
   if(process.env.NORMAL_FOCUS_PARAGRAPH)continue;
   await page.setViewport({width,height:900});await page.goto(origin+'/'+profile.slug,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(passageReady);
   const expected=normalise(banks.get(profile.slug).find(p=>decoratePassage(p).language===(profile.defaultLanguage||'english')).content);
   await page.waitForFunction(text=>document.querySelector('.sample-text')?.textContent===text,{},expected);
   assert.equal(await page.$eval('html',e=>e.scrollWidth>innerWidth+1),false,profile.slug+' overflow '+width);
   await page.click('[aria-label="Open passage library"]');await page.waitForSelector('[role="dialog"] .th-passage-choice');
   // The HTML can supply the first reference before the full bank arrives.
   await page.waitForFunction(()=>document.querySelectorAll('[role="dialog"] .th-passage-choice').length===12);
   const count=await page.$$eval('.th-passage-choice',r=>r.length);assert.equal(count,12);
   await page.click('.th-passage-choice[data-passage-index="1"]');
   await page.waitForFunction(text=>document.querySelector('.sample-text')?.textContent!==text,{},expected);
   states.push({slug:profile.slug,width,passages:count,overflow:false});
  }
  const clickParagraph = async index => {
   const selector = `.kw-passage:nth-child(${index}) button`;
   // Reveal the control before pointer activation, with its focus/scroll
   // layout settled before Puppeteer asks for mouse coordinates.
   await page.focus(selector);
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   await page.click(selector);
  };
  // Exact paragraph selection, consume-once request, and repeat request after manual choice.
  await page.setViewport({width:390,height:844});await page.goto(origin+'/typing-test-paragraph',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelectorAll('.kw-passage').length===12 &&
    Array.from(document.querySelectorAll('.kw-passage > button')).every(button=>!button.disabled));
  const articles=await page.$$eval('.kw-passage',nodes=>nodes.map(n=>({text:n.querySelector('.kw-passage-text').textContent,meta:n.querySelector('.kw-passage-meta').textContent})));
  assert(articles[0].meta.includes((Math.round(articles[0].text.length/5/30*10)/10)+' min'));
  await clickParagraph(2);await page.waitForFunction(text=>document.querySelector('.sample-text')?.textContent===text,{},normalise(articles[1].text));
  await page.waitForFunction(()=>scrollY<1);
  await page.waitForFunction(()=>scrollY<1 && document.querySelector('.typing-test-container').getBoundingClientRect().top>=0);
  await page.click('[aria-label="Open passage library"]');await page.waitForSelector('.th-passage-choice[data-passage-index="2"]');await page.click('.th-passage-choice[data-passage-index="2"]');
  await page.waitForFunction(text=>document.querySelector('.sample-text')?.textContent===text,{},normalise(articles[2].text));
  await new Promise(r=>setTimeout(r,200));assert.equal(await page.$eval('.sample-text',e=>e.textContent),normalise(articles[2].text),'old request cannot force selection back');
  await clickParagraph(2);await page.waitForFunction(text=>document.querySelector('.sample-text')?.textContent===text,{},normalise(articles[1].text));
  const clickControl=async text=>{for(const button of await page.$$('.control-buttons button'))if((await button.evaluate(e=>e.textContent)).trim()===text){await button.click();return;}throw Error('Missing '+text);};
  await clickControl('Start');await page.waitForSelector('textarea:not([disabled])');await page.type('textarea',normalise(articles[1].text).slice(0,60),{delay:10});
  assert(await page.$$eval('.kw-passage > button',buttons=>buttons.every(b=>b.disabled)),'active paragraph buttons locked');
  await clickControl('Pause');assert(await page.$$eval('.kw-passage > button',buttons=>buttons.every(b=>b.disabled)),'paused paragraph buttons locked');
  await page.screenshot({path:path.join(output,'paragraph-mobile.png')});
  // Route navigation through React links resets source, selection and attempt state.
  const related=await page.$('a[href="/english-typing-test"]');assert(related,'related English page link');
  await related.focus();
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  await related.click();
  const englishExpected=normalise(banks.get('english-typing-test')[0].content);
  await page.waitForFunction(text=>location.pathname==='/english-typing-test'&&document.querySelector('.sample-text')?.textContent===text,{},englishExpected);
  assert.equal(await page.$eval('textarea',e=>e.value),'');
  // Hindi guides must select their own reference and leave the deferred
  // footer reachable by keyboard.
  await page.goto(origin+'/hindi-typing-paragraph',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelectorAll('.kw-passage > button:not(:disabled)').length===12);
  const hindiChoice=await page.$eval('.kw-passage:nth-child(2) .kw-passage-text',e=>e.textContent);
  await clickParagraph(2);
  await page.waitForFunction(text=>document.querySelector('.sample-text')?.textContent===text,{},normalise(hindiChoice));
  await page.waitForFunction(()=>scrollY<1);
  const keyboardChoice=await page.$eval('.kw-passage:nth-child(3) .kw-passage-text',e=>e.textContent);
  await page.focus('.kw-passage:nth-child(3) button');
  await page.keyboard.press('Enter');
  await page.waitForFunction(text=>document.querySelector('.sample-text')?.textContent===text,{},normalise(keyboardChoice));
  await page.waitForFunction(()=>document.activeElement===document.querySelector('.control-buttons .btn-primary'));
  assert.equal(await page.$eval('.control-buttons .btn-primary',element=>element.textContent.trim()),'Start','Selecting a paragraph must not start the timer');
  await page.waitForFunction(()=>scrollY<1);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  assert.equal(await page.evaluate(()=>scrollY),0,'Keyboard selection must retain the visible workspace after layout settles');
  await page.focus('footer a[href="/privacy-policy"]');
  await page.waitForFunction(()=>{const link=document.querySelector('footer a[href="/privacy-policy"]');const box=link?.getBoundingClientRect();return document.activeElement===link&&box.top>=0&&box.bottom<=innerHeight;});
  apiFailure=true;await page.goto(origin+'/hindi-typing-paragraph',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(passageReady);
  const own=await page.$eval('.sample-text',e=>e.textContent);assert(own.includes('hindi-typing-paragraph')||process.env.NORMAL_PRACTICE_PACKAGES);
  await new Promise(r=>setTimeout(r,400));assert.equal(await page.$eval('.sample-text',e=>e.textContent),own,'own HTML cache survives API outage');
  assert.equal(errors.length,0,errors.join('\n'));assert.deepEqual(writes,[]);
  fs.writeFileSync(path.join(output,'VERIFICATION.json'),JSON.stringify({states,errors,writes,paragraphSelection:true,consumeOnce:true,routeIsolation:true,ownOutageCache:true},null,2));
  console.log(`PASS normal practice: ${states.length} route/viewport states, English/Hindi paragraph selection/reselection, footer focus, active lock, SPA route isolation, bootstrap/outage and zero API writes.`);
 }catch(error){
  if(page){console.error('DIAGNOSTIC',await page.evaluate(()=>({url:location.href,scrollY,viewport:innerHeight,top:document.querySelector('.typing-test-container')?.getBoundingClientRect().top,bodyHeight:document.documentElement.scrollHeight,focused:document.activeElement?.getAttribute('href'),footerTop:document.querySelector('footer a[href="/privacy-policy"]')?.getBoundingClientRect().top,buttons:Array.from(document.querySelectorAll('.kw-passage button')).slice(0,3).map(e=>({disabled:e.disabled,text:e.textContent}))})));await page.screenshot({path:path.join(output,'failure.png')});}
  throw error;
 }finally{await browser.close();server.close();Passage.find=old.find;Publication.findById=old.pub;cache.clear();}
})().catch(e=>{console.error(e);process.exitCode=1;});
