// Isolated full browser/DB assessment. Never imports server.js, reads live
// credentials, or contacts production. Virtual time is ONLY in this fixture.
require('../../backend/tests/testConfigPlaceholders');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const express=require('../../backend/node_modules/express');
const mongoose=require('../../backend/node_modules/mongoose');
const puppeteer=require('puppeteer');
const Passage=require('../../backend/models/Passage'),Attempt=require('../../backend/models/CertificateAttempt');
const Certificate=require('../../backend/models/Certificate'),Publication=require('../../backend/models/CertificatePassagePublication');
const {certificateFixtures}=require('../../backend/tests/certificate_assessment_v2.test');
const {hashContent}=require('../../backend/utils/passageMetadata');
const assessment=require('../../backend/utils/certificateAttempts');
const controller=require('../../backend/controllers/certificateController');
const {CATEGORY}=require('../../backend/utils/certificateBank');
const build=path.resolve(__dirname,'..',process.env.BUILD_PATH||'build');
const out=path.resolve(__dirname,'../../tmp/certificate-browser-verified');
async function main(){
 const uri=process.env.COURSE_AFFILIATE_TEST_MONGO_URI;
 if(!uri){console.log('SKIP certificate browser: provide an isolated local Mongo URI.');return;}
 assert(/^mongodb:\/\/127\.0\.0\.1:/.test(uri),'Disposable localhost DB required');
 await mongoose.connect(uri);let browser,server;
 try{
  await Promise.all([Passage.init(),Attempt.init(),Certificate.init(),Publication.init()]);
  const data=process.env.CERTIFICATE_PREVIEW_JSON?JSON.parse(fs.readFileSync(process.env.CERTIFICATE_PREVIEW_JSON,'utf8')).passages:certificateFixtures();
  const rows=await Passage.insertMany(data.map(p=>({...p,testTypes:[CATEGORY]})));
  await Publication.create({_id:'certificate',revision:'isolated-browser',manifest:rows.map(p=>({passageId:p._id,contentHash:hashContent(p.content)})),publishedAt:new Date()});
  const app=express();app.use(express.json());let startRequests=0;let stallStart=false,releaseStart;
  const send=res=>result=>res.status(result.status).json(result.body);
  app.post('/api/certificates/attempts',(req,res,next)=>assessment.createAttempt({protocolVersion:req.body.protocolVersion}).then(send(res)).catch(next));
  app.post('/api/certificates/attempts/:id/stages/:s/prepare',(req,res,next)=>assessment.prepareStage({attemptId:req.params.id,stage:Number(req.params.s)}).then(send(res)).catch(next));
  app.post('/api/certificates/attempts/:id/stages/:s/start',async(req,res,next)=>{try{startRequests++;if(stallStart)await new Promise(r=>{releaseStart=r;});send(res)(await assessment.startStage({attemptId:req.params.id,stage:Number(req.params.s),expectedContentHash:req.body.contentHash}));}catch(e){next(e);}});
  app.post('/api/certificates/attempts/:id/stages/:s/finish',async(req,res,next)=>{try{
   const attempt=await Attempt.findOne({attemptId:req.params.id}),stage=Number(req.params.s),row=attempt.stages.find(s=>s.stage===stage);
   send(res)(await assessment.finishStage({attemptId:req.params.id,stage,typedText:req.body.typedText,now:new Date(new Date(row.startedAt).getTime()+600000)}));
  }catch(e){next(e);}});
  app.post('/api/certificates/generate',controller.generateCertificate);
  app.get('/api/certificates/verify/:verificationCode',controller.verifyCertificate);
  app.get('/api/certificates/download/:certificateId',controller.downloadCertificate);
  app.use(express.static(build));app.get('*',(req,res)=>res.sendFile(path.join(build,'spa-shell.html')));
  server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));const origin='http://127.0.0.1:'+server.address().port;
  fs.mkdirSync(out,{recursive:true});browser=await puppeteer.launch({headless:true,args:['--no-sandbox']});
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewport({width:390,height:844,deviceScaleFactor:1});
  await page.evaluateOnNewDocument(()=>{window.__fixtureOffset=0;const realNow=Date.now;Date.now=()=>realNow()+window.__fixtureOffset;});
  await page.setRequestInterception(true);
  page.on('request',req=>{const url=new URL(req.url());
   if(url.protocol==='data:'||url.protocol==='blob:')return req.continue();
   if(url.origin!==origin)return req.abort();
   if(url.pathname.startsWith('/api/')&&!url.pathname.startsWith('/api/certificates/')){
    const body=url.pathname.startsWith('/api/passages/test/')?rows.slice(0,3):[];
    return req.respond({status:200,contentType:'application/json',body:JSON.stringify(body)});
   }return req.continue();
  });
  await page.goto(origin+'/typing-certificate-test',{waitUntil:'networkidle0'});console.log('Loaded local assessment');
  const start=async()=>{await page.waitForFunction(()=>Array.from(document.querySelectorAll('button')).some(b=>b.textContent.trim()==='Start'&&!b.disabled));
   await page.evaluate(()=>Array.from(document.querySelectorAll('button')).find(b=>b.textContent.trim()==='Start').click());};
  for(let stage=1;stage<=3;stage++){
   console.log('Starting fixture stage',stage);
   if(stage===1){stallStart=true;await start();await page.waitForFunction(()=>document.body.textContent.includes('Starting…'));
    // The input may accept focus, but the hook cannot begin recording or
    // decrementing the clock until the server approves.
    await new Promise(r=>setTimeout(r,650));assert.equal(startRequests,1);stallStart=false;releaseStart();
   }else await start();
   await page.waitForFunction(()=>{const e=document.querySelector('textarea');return e&&!e.disabled&&!e.readOnly;});
   const id=await page.evaluate(()=>localStorage.getItem('certAttemptId'));
   const attempt=await Attempt.findOne({attemptId:id});const snapshot=attempt.selectedPassages.find(s=>s.stage===stage);
   const typed=snapshot.content.split(' ').slice(0,330).join(' ');
   // Actual single-key input path (bulk insertion remains blocked).
   await page.focus('textarea');
   // A physical-key opening, then normal word-sized input commits (also used
   // by software keyboards). Each commit stays below the bulk-insert guard.
   const pieces=typed.match(/.{1,20}/g)||[];
   await page.keyboard.type(pieces.shift()||'',{delay:0});
   for(const piece of pieces)await page.keyboard.sendCharacter(piece);
   console.log('Typed fixture stage',stage,typed.length);
   assert.equal(await page.$eval('textarea',e=>e.value),typed);
   await page.evaluate(()=>{window.__fixtureOffset+=600500;});
   await page.waitForFunction(s=>document.body.textContent.includes(s===3?'All 3 Tests Completed':`Stage ${s} Passed!`),{timeout:20000},stage);
   if(stage<3)await page.waitForFunction(s=>document.body.textContent.includes(`Stage ${s+1} of 3`),{timeout:10000},stage);
  }
  assert.equal(startRequests,3,'exactly one start per stage');
  await page.type('#cert-full-name','Sample Browser Candidate');await page.type('#cert-father-name','Sample Parent');await page.type('#cert-contact','candidate@example.test');
  await page.click('button[type="submit"].cert-modal-submit');await page.waitForSelector('.official-certificate-root');
  const certId=await page.$eval('.official-certificate-root',e=>e.dataset.certificateId);assert.match(certId,/^CERT-/);
  const cert=await Certificate.findOne({certificateId:certId});assert.equal(cert.criteria.minAccuracy,95);assert.equal(cert.testResults.length,3);
  const cdp=await page.createCDPSession();await cdp.send('Page.setDownloadBehavior',{behavior:'allow',downloadPath:out});
  const clickText=async text=>page.evaluate(text=>Array.from(document.querySelectorAll('button')).find(b=>b.textContent.includes(text)).click(),text);
  const waitFile=async ext=>{for(let i=0;i<150;i++){const name=fs.readdirSync(out).find(f=>f.includes(certId)&&f.endsWith(ext));if(name)return path.join(out,name);await new Promise(r=>setTimeout(r,200));}throw Error('Download missing '+ext);};
  await clickText('Download PDF Certificate');const pdf=await waitFile('.pdf');assert.equal(fs.readFileSync(pdf).subarray(0,5).toString(),'%PDF-');
  await page.waitForFunction(()=>!Array.from(document.querySelectorAll('button')).find(b=>b.textContent.includes('Download PNG')).disabled);
  await clickText('Download PNG');const png=await waitFile('.png');
  const {PNG}=require('../../tmp/certificate-qa/node_modules/pngjs');const bitmap=PNG.sync.read(fs.readFileSync(png));assert.equal(bitmap.width,2000);assert.equal(bitmap.height,1414);
  const jsqr=require('../../tmp/certificate-qa/node_modules/jsqr');const qr=jsqr(new Uint8ClampedArray(bitmap.data),bitmap.width,bitmap.height);assert(qr,'downloaded PNG QR must decode');
  const decoded=new URL(qr.data);assert.equal(decoded.searchParams.get('code'),cert.verificationCode);assert.equal(decoded.searchParams.get('name'),cert.userName);
  await page.screenshot({path:path.join(out,'mobile-issued.png'),fullPage:false});
  for(const width of [320,390,768,1365]){await page.setViewport({width,height:900});await new Promise(r=>setTimeout(r,100));
   const layout=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,root:document.querySelector('.official-certificate-root').getBoundingClientRect().toJSON(),frame:document.querySelector('.oc-frame').getBoundingClientRect().toJSON()}));
   assert(layout.scroll<=layout.width+1,`overflow at ${width}: ${JSON.stringify(layout)}`);assert(layout.root.right<=layout.frame.right+1);assert(layout.root.bottom<=layout.frame.bottom+1);
  }
  await page.screenshot({path:path.join(out,'desktop-issued.png'),fullPage:false});
  await page.goto(origin+`/certificate-verification?code=${cert.verificationCode}&name=${encodeURIComponent(cert.userName)}`,{waitUntil:'networkidle0'});
  await page.waitForSelector('.official-certificate-root');assert((await page.content()).includes('95%'));
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'result.json'),JSON.stringify({passed:true,startRequests,pdf,png,qr:qr.data,criteria:cert.criteria},null,2));
  console.log('PASS production certificate browser: three real typed stages, delayed start, server issuance, responsive preview, PDF, 2000x1414 PNG with decoded QR and public verification.');
 }finally{if(browser)await browser.close();if(server){server.closeAllConnections();await new Promise(r=>server.close(r));}await mongoose.disconnect();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
