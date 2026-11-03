// Opt-in, isolated Mongo only. Never imports server.js or a configured live DB.
require('./testConfigPlaceholders');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const mongoose=require('mongoose');
const Passage=require('../models/Passage');
const Attempt=require('../models/CertificateAttempt');
const Certificate=require('../models/Certificate');
const Publication=require('../models/CertificatePassagePublication');
const {certificateFixtures}=require('./certificate_assessment_v2.test');
const {certificatePassageRevision,exportCertificateBank}=require('../controllers/certificatePassageRevisionController');
const {CATEGORY}=require('../utils/certificateBank');
const assessment=require('../utils/certificateAttempts');
const controller=require('../controllers/certificateController');
const passageController=require('../controllers/passageController');
const response=()=>({code:200,headers:{},status(v){this.code=v;return this;},set(k,v){this.headers[k]=v;return this;},setHeader(k,v){this.headers[k]=v;},json(v){this.body=v;return this;}});
async function main(){
 const uri=process.env.COURSE_AFFILIATE_TEST_MONGO_URI;
 if(!uri){console.log('SKIP certificate DB flow: supply an isolated local test Mongo URI.');return;}
 assert(/^mongodb:\/\/127\.0\.0\.1:/.test(uri),'local disposable DB only');
 await mongoose.connect(uri);
 try{
  await Promise.all([Passage.init(),Attempt.init(),Certificate.init(),Publication.init()]);
  const fixtures=certificateFixtures();
  const legacy=await Passage.insertMany(fixtures.slice(0,3).map((p,i)=>({...p,title:`${i+1}. Legacy fixture`,content:p.content.replace('The group discussed','A legacy group discussed'),testTypes:['Certificate Test']})));
  const paid=await Passage.create({title:'Unrelated paid fixture',content:'Other course content. '.repeat(50),testTypes:['SSC CGL Course']});
  const revision={format:'typinghub-certificate-revision-v1',category:CATEGORY,originals:[],passages:fixtures.map(({testTypes,...p})=>p)};
  let r=response();await certificatePassageRevision({body:{revision}},r);assert.equal(r.code,200,JSON.stringify(r.body));assert.deepEqual(r.body.counts,{add:30,unassign:0,skipped:0});assert.equal(await Passage.countDocuments(),4,'preview cannot write');
  const digest=r.body.digest;
  r=response();await certificatePassageRevision({body:{revision,dryRun:false,expectedDigest:digest}},r);assert.equal(r.code,200,JSON.stringify(r.body));assert.equal(await Passage.countDocuments(),34);
  assert.deepEqual((await Passage.findById(paid.id)).testTypes.toObject(),['SSC CGL Course']);
  assert.equal(await Passage.countDocuments({testTypes:'Certificate Test'}),3,'old clients retain the old three reference texts');
  r=response();await certificatePassageRevision({body:{revision,dryRun:false,expectedDigest:digest}},r);assert.equal(r.body.data.added,0);
  r=response();await exportCertificateBank({},r);assert.equal(r.body.passages.length,30);assert.equal(r.body.originals.length,30);
  const idOfBank=r.body.originals[0].passageId;
  r=response();await passageController.assignPassage({body:{passageId:idOfBank,categories:['SSC CGL Course']}},r);assert.equal(r.code,409);
  r=response();await passageController.getPassagesByTestType({params:{testType:CATEGORY}},r);assert.deepEqual(r.body,[],'the full certificate bank is not a public category response');
  const created=await assessment.createAttempt({protocolVersion:2});assert.equal(created.status,201);const id=created.body.attemptId;
  const sitting=await Attempt.findOne({attemptId:id});assert.equal(new Set(sitting.selectedPassages.flatMap(p=>p.sourceIds.map(String))).size,6);
  const t=Date.parse('2026-11-03T00:00:00Z');
  for(let stage=1;stage<=3;stage++){
   const prepared=await assessment.prepareStage({attemptId:id,stage});assert.equal(prepared.body.stage,stage);
   const start=new Date(t+(stage-1)*700000);
   const started=await assessment.startStage({attemptId:id,stage,expectedContentHash:prepared.body.contentHash,now:start});assert.equal(started.status,200);
   const finished=await assessment.finishStage({attemptId:id,stage,typedText:prepared.body.content.slice(0,2000),now:new Date(start.getTime()+600000)});assert.equal(finished.body.passed,true,JSON.stringify(finished));
  }
  const body={attemptId:id,userName:'Sample Candidate',fatherName:'Sample Parent',relationType:'D/o',email:'candidate@example.invalid',typingSpeed:999,accuracy:0,testResults:[{wpm:999}]};
  const update=Attempt.updateOne;let injected=false;
  Attempt.updateOne=function(filter,value,...args){if(!injected&&value.$set?.certificateId&&value.$set.certificateId!=='pending'){injected=true;return Promise.reject(Error('Injected cross-reference failure'));}return update.call(this,filter,value,...args);};
  r=response();try{await controller.generateCertificate({body:{...body}},r);}finally{Attempt.updateOne=update;}
  assert.equal(r.code,201,JSON.stringify(r.body));const cert=r.body.certificate;
  assert(cert.typingSpeed>=30&&cert.typingSpeed<50,'browser-supplied 999 WPM is ignored');assert.equal(cert.criteria.minAccuracy,95);
  r=response();await controller.generateCertificate({body:{...body}},r);assert.equal(r.code,200);assert.equal(r.body.certificate.id,cert.id,'lost response recovers the same durable credential');
  assert.equal(await Certificate.countDocuments({sourceAttemptId:id}),1);
  r=response();await controller.generateCertificate({body:{...body,userName:'Different Candidate'}},r);assert.equal(r.code,409);
  r=response();await controller.verifyCertificate({params:{verificationCode:cert.verificationCode},query:{name:'  Sample   Candidate '}},r);assert.equal(r.code,200);assert.equal(r.headers['Cache-Control'],'no-store');assert(!JSON.stringify(r.body).includes('candidate@example.invalid'));
  const files=[];
  const downloadResponse=()=>{const res=response();res.sendFile=(file,done)=>{files.push(file);assert.equal(fs.readFileSync(file).subarray(0,5).toString(),'%PDF-');done(null);};return res;};
  const d1=downloadResponse(),d2=downloadResponse();
  await Promise.all([controller.downloadCertificate({params:{certificateId:cert.id}},d1),controller.downloadCertificate({params:{certificateId:cert.id}},d2)]);
  assert.equal(files.length,2);assert.notEqual(files[0],files[1],'parallel downloads use different private files');assert.equal(d1.headers['Cache-Control'],'private, no-store');
  await new Promise(resolve=>setTimeout(resolve,100));assert(files.every(f=>!fs.existsSync(f)),'download temp files cleaned');
  const originalUpdate=Certificate.updateOne;
  Certificate.updateOne=()=>Promise.reject(Error('Injected statistics failure'));
  try{const d=downloadResponse();await controller.downloadCertificate({params:{certificateId:cert.id}},d);assert.equal(d.headers['Content-Type'],'application/pdf');}finally{Certificate.updateOne=originalUpdate;}
  await Certificate.updateOne({certificateId:cert.id},{$set:{isActive:false}});
  r=response();await controller.downloadCertificate({params:{certificateId:cert.id}},r);assert.equal(r.code,410);
  r=response();await controller.generateCertificate({body:{...body}},r);assert.equal(r.code,410);
  const incomplete=await assessment.createAttempt({protocolVersion:2});
  r=response();await controller.generateCertificate({body:{...body,attemptId:incomplete.body.attemptId}},r);assert.equal(r.code,400,'unpassed stages cannot issue a certificate');
  // Concurrent taps still have one certificate after a completed second sitting.
  const second=await Attempt.findOne({attemptId:incomplete.body.attemptId});
  second.stages=[1,2,3].map((stage)=>({stage,passageId:legacy[0]._id,startedAt:new Date(t),finishedAt:new Date(t+600000),netSpeed:36,accuracy:97,mistakes:1,totalWords:320,passed:true}));await second.save();
  const a=response(),b=response();await Promise.all([controller.generateCertificate({body:{...body,attemptId:second.attemptId}},a),controller.generateCertificate({body:{...body,attemptId:second.attemptId}},b)]);
  assert([a.code,b.code].includes(201));assert.equal(await Certificate.countDocuments({sourceAttemptId:second.attemptId}),1);
  console.log('PASS isolated certificate flow: reviewed bank, frozen stages, strict criteria, issuance recovery/concurrency, QR lookup, PDF transport/revocation and temp cleanup.');
 }finally{require('../utils/cache').clear();await mongoose.disconnect();}
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={main};
