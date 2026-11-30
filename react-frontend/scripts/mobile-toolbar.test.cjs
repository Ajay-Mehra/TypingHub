// Offline production-browser checks: no live backend, accounts, ads or payments.
// Run after build/prerender: BUILD_PATH=build-mobile-review node scripts/mobile-toolbar.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const puppeteer = require('puppeteer');
const frontend = path.resolve(__dirname, '..');
const build = path.resolve(frontend, process.env.BUILD_PATH || 'build');
const out = path.resolve(frontend, '../tmp/mobile-ui-verified');
const english = 'The quick brown fox jumps over the lazy dog. Careful practice builds a steady rhythm and accurate typing. '.repeat(20);
const hindi = 'नियमित अभ्यास से टाइपिंग की गति और शुद्धता दोनों बढ़ती हैं। प्रत्येक विद्यार्थी को सही शब्द और उचित विराम चिह्न लिखने चाहिए। '.repeat(15);
const passages = [
  {id:1,title:'1. Local English practice',content:english,difficulty:'easy',language:'english'},
  {id:2,title:'2. Another English practice',content:english.replace('The quick','A nimble'),difficulty:'hard',language:'english'},
  {id:3,title:'3. स्थानीय हिंदी अभ्यास',content:hindi,difficulty:'medium',language:'hindi'},
];
const courses = ['ssc-cgl','ssc-chsl','wbpsc-clerkship'].map((courseId,i)=>({_id:`fixture-${i}`,courseId,title:`${courseId} Typing Course`,description:'Local course fixture',category:'SSC',originalPrice:199,discountedPrice:99,validityMonths:6,isActive:true,features:[]}));
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
(async()=>{
  assert.ok(fs.existsSync(path.join(build,'spa-shell.html')), 'Build and prerender first');
  fs.mkdirSync(out,{recursive:true});
  const server=http.createServer((req,res)=>{
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    let file=path.resolve(build,`.${pathname}`);
    if(file!==build&&!file.startsWith(build+path.sep)){res.writeHead(400);return res.end();}
    if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
    if(!fs.existsSync(file))file=path.join(build,'spa-shell.html');
    res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');
    if(pathname==='/typing-test'){
      // This suite checks the pre-publication toolbar. The separate daily-bank
      // suite exercises the published picker, bilingual bank and HTML handoff.
      const initial={route:'/typing-test',categories:[{category:'General Daily Practice',passages:passages.map(p=>({...p,legacyGeneralPractice:true}))}]};
      const html=fs.readFileSync(file,'utf8').replace(/<script\b(?=[^>]*\bid="th-initial-passages")[^>]*>[\s\S]*?<\/script>/g,'');
      return res.end(html.replace('</body>',`<script id="th-initial-passages" type="application/json">${JSON.stringify(initial)}</script></body>`));
    }
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin=`http://127.0.0.1:${server.address().port}`;
  const browser=await puppeteer.launch({headless:true,args:['--no-sandbox']});
  const errors=[],writes=[],checks=[];
  try{
    const page=await browser.newPage();
    let signedIn=false, purchased=false;
    const fixtureUser={id:'local-mobile-student',_id:'local-mobile-student',name:'Local Student',email:'student@example.invalid',role:'user'};
    page.on('pageerror',e=>errors.push(e.message));
    await page.setRequestInterception(true);
    page.on('request',req=>{
      const url=new URL(req.url());
      if(url.pathname.startsWith('/api/')){
        const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Credentials':'true','Access-Control-Allow-Headers':'authorization,content-type'};
        if(req.method()==='OPTIONS')return req.respond({status:204,headers});
        if(req.method()!=='GET'){writes.push(url.pathname);return req.abort();}
        let body=[];
        if(url.pathname.includes('/passages/'))body=decodeURIComponent(url.pathname).endsWith('/General Daily Practice')?passages.map(p=>({...p,legacyGeneralPractice:true})):passages;
        else if(url.pathname==='/api/courses')body=courses;
        else if(url.pathname.endsWith('/auth/check-auth'))body={success:true,user:signedIn?fixtureUser:null};
        else if(url.pathname.endsWith('/purchased-courses'))body=purchased?[{courseId:'wbpsc-clerkship',purchasedAt:'2026-11-01',expiresAt:'2099-01-01'}]:[];
        else if(url.pathname.includes('/blogs'))body={blogs:[],total:0,totalPages:1};
        else if(url.pathname==='/api/live-exams')body={serverNow:'2026-11-02T04:00:00Z',exams:[]};
        return req.respond({status:200,headers,contentType:'application/json',body:JSON.stringify(body)});
      }
      return url.origin===origin||['data:','blob:'].includes(url.protocol)?req.continue():req.abort();
    });
    const go=async(route,width)=>{
      await page.setViewport({width,height:844,isMobile:width<=900,hasTouch:width<=900});
      await page.goto(origin+route,{waitUntil:'networkidle0'});
      await page.waitForFunction(()=>{const root=document.getElementById('root');return root&&Object.keys(root).some(k=>k.startsWith('__reactContainer'));});
      await page.evaluate(()=>document.fonts.ready);
    };
    const state=()=>page.evaluate(()=>{
      const visible=e=>Boolean(e&&e.getBoundingClientRect().width&&e.getBoundingClientRect().height);
      const select=[...document.querySelectorAll('.test-header select')].filter(visible).map(e=>({id:e.id,height:e.getBoundingClientRect().height,font:parseFloat(getComputedStyle(e).fontSize)}));
      const header=document.querySelector('.test-header');
      return {overflow:document.documentElement.scrollWidth-innerWidth,headerHeight:header?.getBoundingClientRect().height,expanded:document.querySelector('.test-mobile-settings-toggle')?.getAttribute('aria-expanded'),toggle:visible(document.querySelector('.test-mobile-settings-toggle')),select,languageVisible:visible(document.querySelector('#typing-language'))};
    });
    for(const width of [320,360,390,430,600,601,767,768,769,900,901,1365]){
      await go('/typing-test',width);let s=await state();assert.equal(s.overflow,0,`page overflow ${width}`);
      if(width<=900){
        assert.equal(s.toggle,true);assert.equal(s.languageVisible,false);assert.equal(s.expanded,'false');
        assert.ok(s.headerHeight<170,`Toolbar too tall ${width}: ${s.headerHeight}`);
        assert.ok(s.select.every(e=>e.height>=43&&e.font>=16),`Small primary control ${width}: ${JSON.stringify(s.select)}`);
        await page.click('.test-mobile-settings-toggle');s=await state();assert.equal(s.languageVisible,true);
        assert.ok(s.select.every(e=>e.height>=43&&e.font>=16),`Small expanded control ${width}: ${JSON.stringify(s.select)}`);
        await page.focus('#exam-mode');await page.keyboard.press('Escape');
        assert.equal((await state()).expanded,'false');
        assert.equal(await page.$eval('.test-mobile-settings-toggle',e=>e===document.activeElement),true,'Escape returns focus');
        s=await state();
      }else{assert.equal(s.toggle,false);assert.equal(s.languageVisible,true);}
      checks.push({width,...s});console.log(`PASS toolbar ${width}px`);
    }
    await go('/typing-test',390);
    await page.select('#timer-duration','60');await page.select('#passage-selector','1');
    const selected=await page.$eval('.sample-text',e=>e.textContent);
    await page.click('.test-mobile-settings-toggle');await page.select('#backspace-setting','disabled');
    await page.click('.test-mobile-settings-toggle');
    assert.equal(await page.$eval('.sample-text',e=>e.textContent),selected,'Toggling settings keeps passage');
    assert.equal(await page.$eval('#timer-duration',e=>e.value),'60','Toggling keeps duration');
    await page.click('textarea.typing-area');await page.keyboard.type('A nimble',{delay:30});
    await page.keyboard.press('Backspace');
    assert.equal(await page.$eval('textarea.typing-area',e=>e.value),'A nimble','Backspace rule remains enforced');
    await page.click('.test-mobile-settings-toggle');
    assert.ok(await page.$$eval('.test-header select',els=>els.every(e=>e.disabled)),'Settings locked during attempt');
    await page.click('.test-mobile-settings-toggle');
    assert.equal(await page.$eval('textarea.typing-area',e=>e.value),'A nimble','Inspecting settings never resets attempt');
    await page.evaluate(()=>{const button=[...document.querySelectorAll('.control-buttons button')].find(e=>e.textContent.includes('Submit'));button?.click();});
    await page.waitForSelector('[role="dialog"]');await page.keyboard.press('Escape');
    assert.equal(await page.$('[role="dialog"]'),null,'Report closes with Escape');
    console.log('PASS attempt state, Backspace, running locks and report');
    await go('/typing-test',390);await page.click('.test-mobile-settings-toggle');await page.select('#typing-language','hindi');
    await page.waitForSelector('.sample-text.is-hindi');
    assert.equal(await page.$eval('#hindi-layout',e=>e.value),'system','Phone retains system Hindi keyboard');
    await page.select('#hindi-layout','inscript');await page.click('.test-mobile-settings-toggle');await page.click('.test-mobile-settings-toggle');
    assert.equal(await page.$eval('#hindi-layout',e=>e.value),'inscript','Settings preserves chosen Hindi layout');
    console.log('PASS Hindi language/layout');
    await go('/ssc-cgl-test',390);await page.waitForSelector('.th-passage-picker-button');
    await page.click('.th-passage-picker-button');await page.waitForSelector('.th-passage-library');await page.keyboard.press('Escape');
    assert.equal(await page.$('.th-passage-library'),null);assert.equal((await state()).expanded,'false','Picker Escape is separate from toolbar settings');
    console.log('PASS compact passage library');
    await go('/mp-high-court-test',390);await page.waitForSelector('.sample-text.is-hindi');
    assert.equal(await page.$('#timer-duration'),null,'Fixed exam duration remains fixed');
    await page.click('.test-mobile-settings-toggle');
    assert.equal(await page.$('#typing-language'),null,'Hindi-only route has no language switch');
    assert.deepEqual(await page.$eval('#hindi-layout',e=>({value:e.value,disabled:e.disabled})),{value:'remington',disabled:true},'Hindi layout is fixed to Remington GAIL');
    assert.deepEqual(await page.$eval('#exam-mode',e=>({value:e.value,disabled:e.disabled})),{value:'Screen Typing',disabled:true},'Exam uses fixed screen typing');
    assert.deepEqual(await page.$eval('#backspace-setting',e=>({label:e.selectedOptions[0].textContent,disabled:e.disabled})),{label:'Allowed',disabled:true},'Backspace stays available for corrections');
    console.log('PASS fixed-duration Hindi exam and its locked mobile controls');
    await go('/courses/wbpsc-clerkship',390);
    assert.equal(await page.$('.typing-test-container'),null,'Signed-out course gate stays closed');
    signedIn=true;
    await page.evaluate(user=>{localStorage.setItem('user',JSON.stringify(user));localStorage.setItem('accessToken','local-mobile-fixture');},fixtureUser);
    await page.reload({waitUntil:'networkidle0'});
    assert.equal(await page.$('.typing-test-container'),null,'Unpurchased student course gate stays closed');
    purchased=true;await page.reload({waitUntil:'networkidle0'});await page.waitForSelector('.typing-test-container');
    await page.waitForSelector('.th-passage-picker-button');await page.click('.th-passage-picker-button');
    await page.waitForSelector('.th-passage-library');
    assert.ok(await page.$eval('.th-passage-library',e=>e.getBoundingClientRect().width<=innerWidth),'Paid picker fits phone');
    await page.keyboard.press('Escape');
    signedIn=false;await page.evaluate(()=>localStorage.clear());
    console.log('PASS signed-out/unpurchased gates and purchased course picker (local fixtures)');
    await go('/typing-course',320);
    const nav=await page.$eval('.csh-categories',e=>({direction:getComputedStyle(e).flexDirection,height:e.getBoundingClientRect().height,scrollWidth:e.scrollWidth,width:e.clientWidth}));
    assert.equal(nav.direction,'row');assert.ok(nav.height>=43&&nav.height<70);assert.ok(nav.scrollWidth>nav.width);
    const last=await page.$('.csh-category-pill:last-child');await last.evaluate(e=>e.scrollIntoView({block:'nearest',inline:'nearest'}));await last.click();
    assert.equal(await last.evaluate(e=>e.getAttribute('aria-pressed')),'true','Last category reachable and selectable');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
    console.log('PASS course categories swipe/select');
    for(const route of ['/typing-test','/wbpsc-clerkship-test','/typing-course','/exam-wise-test','/']){
      await go(route,390);await page.screenshot({path:path.join(out,`${route==='/'?'home':route.slice(1)}-390.png`)});
    }
    assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
    fs.writeFileSync(path.join(out,'RESULTS.json'),JSON.stringify({checks,errors,writes},null,2));
    console.log('PASS mobile interactions without outgoing API writes');
  }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
