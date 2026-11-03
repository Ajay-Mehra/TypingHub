require('./testConfigPlaceholders');
const assert=require('node:assert/strict'),mongoose=require('mongoose');
const Passage=require('../models/Passage'),Publication=require('../models/NormalPracticePublication'),cache=require('../utils/cache');
const normal=require('../utils/normalPractice'),{normalFixtures}=require('./normal_practice.test');
const {normalPracticeRevision,exportNormalPractice}=require('../controllers/normalPracticeRevisionController');
const mutations=require('../controllers/passageController');
const response=()=>({code:200,headers:{},status(v){this.code=v;return this;},set(k,v){this.headers[k]=v;return this;},setHeader(k,v){this.headers[k]=v;},json(v){this.body=v;return this;}});
async function main(){
 const uri=process.env.COURSE_AFFILIATE_TEST_MONGO_URI;
 if(!uri){console.log('SKIP normal practice Mongo flow: isolated test URI required.');return;}
 assert(/^mongodb:\/\/127\.0\.0\.1:/.test(uri));await mongoose.connect(uri,{monitorCommands:true});
 try{
  await Promise.all([Passage.init(),Publication.init()]);
  const legacy=await Passage.create({title:'Legacy shared fixture',content:'Legacy free text. '.repeat(80),testTypes:['Typing Test','An old keyword alias']});
  const paid=await Passage.create({title:'Paid fixture unchanged',content:'Private paid fixture. '.repeat(80),testTypes:['SSC CGL Course']});
  const protectedRows=[];const commands=[];let monitor=false;
  mongoose.connection.getClient().on('commandStarted',e=>{if(monitor)commands.push(e.commandName);});
  const snapshot=async()=>JSON.stringify({rows:await Passage.collection.find({}).sort({_id:1}).toArray(),pub:await Publication.collection.find({}).sort({_id:1}).toArray()});
  for(const profile of normal.normalPracticeProfiles){
   const revision={format:'typinghub-normal-practice-revision-v1',category:profile.category,originals:[],passages:normalFixtures(profile).map(({testTypes,...p})=>p)};
   const req=body=>({params:{slug:profile.slug},body});
   const before=await snapshot();let r=response();commands.length=0;monitor=true;
   await normalPracticeRevision(req({revision}),r);monitor=false;
   assert.equal(r.code,200,JSON.stringify(r.body));assert.equal(await snapshot(),before,'preview cannot write');
   assert(commands.every(c=>['find','getMore','killCursors'].includes(c)),commands.join(','));
   const digest=r.body.digest;
   r=response();await normalPracticeRevision(req({revision,dryRun:false,expectedDigest:'wrong'}),r);assert.equal(r.code,409);assert.equal(await snapshot(),before);
   // A copied text in a different existing bank must refuse the whole preview.
   const conflict=await Passage.create({title:`Conflict ${profile.slug}`,content:revision.passages[0].content.toUpperCase(),testTypes:['Other free test']});
   r=response();await normalPracticeRevision(req({revision}),r);assert.equal(r.code,409);await conflict.deleteOne();
   // Fail during insertion, then resume the same reviewed manifest.
   if(profile===normal.normalPracticeProfiles[0]){
    const create=Passage.create;let calls=0;
    Passage.create=async(...args)=>{if(++calls===4)throw Error('Injected insertion failure');return create.apply(Passage,args);};
    try{r=response();await normalPracticeRevision(req({revision,dryRun:false,expectedDigest:digest}),r);assert.equal(r.code,409);assert.equal(await Publication.countDocuments(),0);}finally{Passage.create=create;}
   }
   r=response();await normalPracticeRevision(req({revision,dryRun:false,expectedDigest:digest}),r);assert.equal(r.code,200,JSON.stringify(r.body));
   const after=await snapshot();r=response();await normalPracticeRevision(req({revision,dryRun:false,expectedDigest:digest}),r);assert.equal(r.code,200);assert.equal(await snapshot(),after,'retry idempotent');
   const bank=await normal.loadBank(profile);assert.equal(bank.published,true);assert.equal(bank.passages.length,revision.passages.length);assert(bank.passages.every(p=>p.testTypes.length===1&&p.practiceRoute===profile.slug));
   const html=await normal.withNormalPracticeHtml('<html><body><p class="sample-text">Old shared text</p><section aria-labelledby="para-lengths"><table><tbody>Old timings</tbody></table></section><div class="kw-passages">Old shared library</div></body></html>','/'+profile.slug,response());
   const boot=JSON.parse(/id="th-initial-passages" type="application\/json">([^<]+)/.exec(html)[1]);assert.equal(boot.categories[0].category,profile.category);assert.equal(boot.categories[0].passages.length,profile.languages.length);assert(!html.includes('Private paid fixture'));
   if(profile.paragraphLibrary){assert(!html.includes('Old shared library'));assert(!html.includes('Old timings'));assert.equal((html.match(/class="th-card kw-passage"/g)||[]).length,12);}
   r=response();await exportNormalPractice(req({}),r);assert.equal(r.body.originals.length,revision.passages.length);assert.equal(r.headers['Cache-Control'],'no-store');
   const row=await Passage.findOne({testTypes:profile.category});protectedRows.push(row);
   await Passage.collection.updateOne({_id:row._id},{$set:{content:row.content+' tampered'}});cache.clear();await assert.rejects(()=>normal.loadBank(profile),/changed/);
   await Passage.collection.updateOne({_id:row._id},{$set:{content:row.content}});cache.clear();
  }
  const first=protectedRows[0],before=await snapshot();
  for(const [method,req] of [
   ['assignPassage',{body:{passageId:first.id,categories:['SSC CGL Course']}}],
   ['unassignPassage',{body:{passageId:first.id,categories:['Typing Test']}}],
   ['deletePassage',{params:{id:first.id}}],
   ['updatePassage',{params:{id:first.id},body:{title:'Changed protected fixture',content:first.content,testTypes:[]}}],
   ['bulkDeletePassages',{body:{passageIds:[first.id]}}],
   ['bulkRenamePassages',{body:{renames:[{id:first.id,title:'Changed protected fixture'}]}}],
   ['bulkUnassignPassages',{body:{passageIds:[first.id],categories:['Typing Test']}}],
   ['bulkImportPassages',{body:{passages:[{title:'Forbidden import fixture',content:first.content,testTypes:[first.testTypes[0]]}]}}],
  ]){const r=response();await mutations[method](req,r);assert([400,409].includes(r.code),method+': '+JSON.stringify(r.body));assert.equal(await snapshot(),before,method+' must not write');}
  assert.deepEqual((await Passage.findById(legacy.id)).testTypes.toObject(),['Typing Test','An old keyword alias']);assert.deepEqual((await Passage.findById(paid.id)).testTypes.toObject(),['SSC CGL Course']);
  let r=response();await mutations.getPassagesByTestType({params:{testType:'SSC CGL'},coursePassageId:undefined},r);assert(!JSON.stringify(r.body).includes('Private paid fixture'));
  console.log('PASS: 16 real Mongo publication/import/export/bootstrap flows; previews write zero commands; global conflicts, partial retry, tamper fail-closed, mutation guards and legacy/paid preservation.');
 }finally{await mongoose.disconnect();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
