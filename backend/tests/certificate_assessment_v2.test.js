// Synthetic fixtures only. These are never part of the real passage bank.
const assert = require('node:assert/strict');
const Passage = require('../models/Passage');
const Attempt = require('../models/CertificateAttempt');
const Publication = require('../models/CertificatePassagePublication');
const cache = require('../utils/cache');
const {hashContent,decoratePassage} = require('../utils/passageMetadata');
const bank = require('../utils/certificateBank');
const assessment = require('../utils/certificateAttempts');

function certificateFixtures() {
  const text='The group discussed a practical plan for sharing information with local people. Members agreed to review the results after a reasonable period of time. ';
  return Array.from({length:30},(_,i)=>({title:`Certificate fixture ${String.fromCharCode(65+Math.floor(i/26))}${String.fromCharCode(65+i%26)}`,
    content:text.repeat(29).trim()+` Fixture ${String.fromCharCode(65+Math.floor(i/26))}${String.fromCharCode(65+i%26)}.`,practiceSource:'original-practice',testTypes:[bank.CATEGORY]}));
}
async function runCertificateAssessmentV2Tests() {
  const boundaryPassage='word '.repeat(1000).trim();
  assert.equal(assessment.scoreStage(boundaryPassage,boundaryPassage.slice(0,1499),{rules:assessment.RULES_V2}).passed,false,'29.98 WPM must not round up to a pass');
  const inaccurate=boundaryPassage.slice(0,2020).split('');for(let i=0;i<102;i++)inaccurate[i*5]='x';
  const boundaryScore=assessment.scoreStage(boundaryPassage,inaccurate.join(''),{rules:assessment.RULES_V2});
  assert(boundaryScore.netSpeed>=30&&boundaryScore.accuracy<95&&!boundaryScore.passed,'94.94% must not round up to 95%');
  const saved={find:Passage.find,findById:Passage.findById,pubFind:Publication.findById,create:Attempt.create,findOne:Attempt.findOne};
  let rows=certificateFixtures().map((p,i)=>({...p,_id:(i+1).toString(16).padStart(24,'0')}));
  let publication={revision:'fixture-v1',manifest:rows.map(p=>({passageId:p._id,contentHash:hashContent(p.content)}))};
  const legacy=rows.slice(0,3).map((p,i)=>({...p,_id:`legacy-${i}`,title:`${i+1}. Legacy certificate text`,testTypes:['Certificate Test']}));
  const store=new Map();
  Passage.find=filter=>{const result=filter._id?rows:legacy;return {sort(){return this;},select(){return this;},lean:async()=>result.map(p=>({...p,testTypes:[...p.testTypes]}))};};
  Passage.findById=id=>({select(){return this;},lean:async()=>legacy.find(p=>p._id===id)||null});
  Publication.findById=()=>({lean:async()=>publication});
  Attempt.create=async value=>{const doc={stages:[],certificateId:null,...value,save:async()=>doc,markModified(){}};store.set(doc.attemptId,doc);return doc;};
  Attempt.findOne=async q=>store.get(q.attemptId)||null;
  const t=new Date('2026-11-03T00:00:00Z'),at=s=>new Date(t.getTime()+s*1000);
  try{
    assert.equal(bank.validateBank(rows).english,30);
    const created=await assessment.createAttempt({protocolVersion:2});assert.equal(created.status,201);
    const id=created.body.attemptId,doc=store.get(id);
    assert.deepEqual(doc.ruleProfile,assessment.RULES_V2);
    assert.equal(doc.selectedPassages.length,3);
    assert(doc.selectedPassages.every(p=>p.content.length>=8000));
    assert.equal(new Set(doc.selectedPassages.flatMap(p=>p.sourceIds)).size,6,'six distinct source records per sitting');
    let prepared=await assessment.prepareStage({attemptId:id,stage:1});assert.equal(prepared.body.stage,1);assert.equal(prepared.body.rules.minWpm,30);
    assert.equal((await assessment.startStage({attemptId:id,stage:1,expectedContentHash:'wrong',now:t})).status,409);
    assert.equal(doc.stages.length,0);
    const first=prepared.body.content,hash=prepared.body.contentHash;
    await assessment.startStage({attemptId:id,stage:1,expectedContentHash:hash,now:t});
    assert.equal((await assessment.finishStage({attemptId:id,stage:1,typedText:first.slice(0,1800),now:at(599)})).status,400,'v2 cannot submit early');
    rows=rows.map(p=>({...p,content:'A later bank edit.'}));cache.clear();
    let result=await assessment.finishStage({attemptId:id,stage:1,typedText:first.slice(0,1800),now:at(600)});
    assert.equal(result.status,200);assert.equal(result.body.passed,true,'old sitting scores immutable content, not edited source');
    assert.equal((await assessment.finishStage({attemptId:id,stage:1,typedText:first.slice(0,1800),now:at(601)})).status,409);
    prepared=await assessment.prepareStage({attemptId:id,stage:1});assert.equal(prepared.body.stage,2,'lost stage response resumes next unpassed stage');assert.equal(prepared.body.completed.length,1);
    const second=prepared.body.content;
    await assessment.startStage({attemptId:id,stage:2,expectedContentHash:prepared.body.contentHash,now:at(700)});
    result=await assessment.finishStage({attemptId:id,stage:2,typedText:second.slice(0,1499),now:at(1300)});
    assert.equal(result.body.passed,false);assert(result.body.netSpeed<30,'rounding cannot manufacture 30 WPM');
    await assessment.startStage({attemptId:id,stage:2,expectedContentHash:prepared.body.contentHash,now:at(1400)});
    result=await assessment.finishStage({attemptId:id,stage:2,typedText:second.slice(0,1900),now:at(2000)});assert.equal(result.body.passed,true);
    prepared=await assessment.prepareStage({attemptId:id,stage:3});
    await assessment.startStage({attemptId:id,stage:3,expectedContentHash:prepared.body.contentHash,now:at(2100)});
    result=await assessment.finishStage({attemptId:id,stage:3,typedText:prepared.body.content.slice(0,2000),now:at(2700)});assert.equal(result.body.passed,true);
    result=await assessment.certificateResults(id);assert.equal(result.criteria.version,2);assert(result.typingSpeed>=30);assert(result.accuracy>=95&&result.accuracy<=100);
    assert.equal((await assessment.prepareStage({attemptId:id,stage:3})).body.complete,true);
    doc.selectedPassages[0].content+=' unreviewed edit';doc.stages[0].finishedAt=null;
    assert.equal((await assessment.finishStage({attemptId:id,stage:1,typedText:first.slice(0,1800),now:at(600)})).status,409);
    const transportOne=await assessment.createAttempt({protocolVersion:1});
    assert.equal(store.get(transportOne.body.attemptId).ruleProfile.minAccuracy,95,'new legacy-transport requests cannot opt into old 75% standard');
    await assessment.startStage({attemptId:transportOne.body.attemptId,stage:1,now:t});
    assert.equal((await assessment.finishStage({attemptId:transportOne.body.attemptId,stage:1,typedText:legacy[0].content.slice(0,1800),now:at(590)})).status,400,'new sittings require 600 seconds even with legacy transport');
    assert.equal((await assessment.finishStage({attemptId:transportOne.body.attemptId,stage:1,typedText:legacy[0].content.slice(0,1800),now:at(600)})).status,200);
    const preUpgrade=await assessment.createAttempt({protocolVersion:1});
    store.get(preUpgrade.body.attemptId).ruleProfile=undefined;
    await assessment.startStage({attemptId:preUpgrade.body.attemptId,stage:1,now:t});
    assert.equal((await assessment.finishStage({attemptId:preUpgrade.body.attemptId,stage:1,typedText:legacy[0].content.slice(0,1800),now:at(590)})).status,200,'pre-upgrade sittings retain their legacy submission tolerance');
    cache.clear();await assert.rejects(bank.loadCertificateBank,/text changed/);
    publication=null;
    const unpublished=await assessment.createAttempt({protocolVersion:2});assert.equal(unpublished.status,201,'code rollout remains usable before bank upload');
    assert(store.get(unpublished.body.attemptId).selectedPassages.every(p=>p.bankRevision==='legacy-reference'));
    const source=require('node:fs').readFileSync(require.resolve('../routes/passages'),'utf8');
    assert.match(source,/router\.post\('\/certificate-revision',requireDepartment\(passagesDept\),certificatePassageRevision\)/);
    assert.match(source,/router\.get\('\/certificate-revision',requireDepartment\(passagesDept\),exportCertificateBank\)/);
    console.log('Certificate v2: immutable long passages, unique selection, exact timing, thresholds, resume, retry and legacy transport checks passed offline.');
  }finally{Passage.find=saved.find;Passage.findById=saved.findById;Publication.findById=saved.pubFind;Attempt.create=saved.create;Attempt.findOne=saved.findOne;cache.clear();}
}
if(require.main===module)runCertificateAssessmentV2Tests().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={runCertificateAssessmentV2Tests,certificateFixtures};
