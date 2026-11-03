// Anonymous fixtures: long Latin names, Hindi names and course certificates.
// No live account, database, PDF issuance or external request is used.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),puppeteer=require('puppeteer');
const build=path.resolve(__dirname,'..',process.env.BUILD_PATH||'build'),out=path.resolve(__dirname,'../../tmp/certificate-layout-verified');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml'};
(async()=>{
 const server=http.createServer((req,res)=>{let file=path.resolve(build,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(build+path.sep)){res.writeHead(400);return res.end();}if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');if(!fs.existsSync(file)){res.writeHead(404);return res.end();}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await puppeteer.launch({headless:true,args:['--no-sandbox']});
 try{fs.mkdirSync(out,{recursive:true});const page=await browser.newPage(),errors=[];let current;
 page.on('pageerror',e=>errors.push(e.message));await page.setRequestInterception(true);
 page.on('request',req=>{const u=new URL(req.url());if(u.protocol==='data:'||u.protocol==='blob:')return req.continue();if(u.origin!==origin)return req.abort();if(u.pathname.startsWith('/api/'))return req.respond({status:200,contentType:'application/json',body:JSON.stringify(u.pathname.startsWith('/api/certificates/verify/')?{success:true,certificate:current}:[])});return req.continue();});
 const cases=[{name:'W'.repeat(80),parent:'W'.repeat(80),type:'typing_test'},{name:'आराध्या श्रीवास्तव',parent:'श्रीमती कमला श्रीवास्तव',type:'typing_test'},{name:'Sample Course Candidate',parent:'Sample Parent',type:'course_completion'}];
 for(let index=0;index<cases.length;index++){
  const c=cases[index];current={userName:c.name,fatherName:c.parent,relationType:'D/o',typingSpeed:43.52,accuracy:98.42,testDate:'2026-11-03T06:00:00Z',certificateId:c.type==='course_completion'?'COURSE-CERT-LAYOUT':'CERT-LAYOUT',verificationCode:'VC-LAYOUT',certificateType:c.type,courseName:'Complete Typing Course',totalModules:30,...(c.type==='typing_test'?{criteria:{version:2}}:{})};
  await page.setViewport({width:1365,height:1000});await page.goto(origin+`/certificate-verification?code=VC-LAYOUT&name=${encodeURIComponent(c.name)}`,{waitUntil:'networkidle0'});await page.waitForSelector('.official-certificate-root');await page.evaluate(()=>document.fonts.ready);
  await page.waitForFunction(name=>document.querySelector('.oc-name')?.textContent===name,{},c.name);
  await new Promise(r=>setTimeout(r,150));
  await page.addScriptTag({path:path.resolve(__dirname,'../node_modules/html-to-image/dist/html-to-image.js')});
  const debug=await page.evaluate(async()=>{
   const root=document.querySelector('.official-certificate-root');
   const css=await window.htmlToImage.getFontEmbedCSS(root);
   return {fonts:Array.from(document.fonts).map(f=>({family:f.family,status:f.status})),signatureStyle:getComputedStyle(root.querySelector('.oc-sign-hand')).cssText,signatureFont:getComputedStyle(root.querySelector('.oc-sign-hand')).font,css,svg:await window.htmlToImage.toSvg(root,{width:1000,height:707})};
  });
  fs.writeFileSync(path.join(out,`case-${index}-fonts.json`),JSON.stringify({...debug,css:debug.css.slice(-500),svg:undefined},null,2));
  assert(/font-family:\s*["']TH Certificate Signature["'][^}]*src:\s*url\(["']data:/s.test(debug.css),'signature font must be embedded, not just loaded on screen');
  fs.writeFileSync(path.join(out,`case-${index}.svg`),decodeURIComponent(debug.svg.split(',').slice(1).join(',')));
  const boxes=await page.evaluate(()=>{const root=document.querySelector('.official-certificate-root'),r=root.getBoundingClientRect();return Array.from(root.querySelectorAll('.oc-name,.oc-relation,.oc-stats,.oc-footer,.oc-disclaimer')).map(e=>({cls:e.className,top:e.getBoundingClientRect().top-r.top,bottom:e.getBoundingClientRect().bottom-r.top,right:e.getBoundingClientRect().right-r.left,scroll:e.scrollWidth,width:e.clientWidth,text:e.textContent}));});
  assert.equal(boxes[0].text,c.name);assert(boxes[1].text.includes(c.parent));for(const b of boxes){assert(b.bottom<=707&&b.right<=1000&&b.scroll<=b.width+1,JSON.stringify(b));}
  assert(boxes[1].top>=boxes[0].bottom,'parent must not overlap candidate name');assert(boxes[3].top>=boxes[2].bottom,'footer must not overlap result boxes');
  await page.$eval('.official-certificate-root',e=>{e.style.transform='none';});await (await page.$('.official-certificate-root')).screenshot({path:path.join(out,`case-${index}.png`)});
  await page.setViewport({width:320,height:844});await new Promise(r=>setTimeout(r,150));assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'mobile overflow');
  const downloads=path.join(out,`downloads-${index}`);fs.mkdirSync(downloads,{recursive:true});
  const cdp=await page.createCDPSession();await cdp.send('Page.setDownloadBehavior',{behavior:'allow',downloadPath:downloads});
  await page.evaluate(()=>Array.from(document.querySelectorAll('button')).find(b=>b.textContent.includes('Download Image (PNG)')).click());
  let downloaded;
  for(let i=0;i<150;i++){downloaded=fs.readdirSync(downloads).find(f=>f.endsWith('.png'));if(downloaded)break;await new Promise(r=>setTimeout(r,200));}
  assert(downloaded,'PNG export must finish');const png=fs.readFileSync(path.join(downloads,downloaded));assert.equal(png.readUInt32BE(16),2000);assert.equal(png.readUInt32BE(20),1414);
  await cdp.detach();
 }
 assert.deepEqual(errors,[]);console.log('PASS certificate layouts: 80-character names, parent lines, Hindi, course stats, footer separation and 320px fit.');
 }finally{await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
