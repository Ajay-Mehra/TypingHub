const Publication=require('../models/NormalPracticePublication');
const {normalPracticeBySlug,validateBank,sourceFields}=require('../utils/normalPractice');
const {createBankRevisionController}=require('./generalPracticeRevisionController');
const controllers=new Map();
function select(req,res){
 const p=normalPracticeBySlug[req.params.slug];if(!p){res.status(404).json({message:'Unknown normal-practice page.'});return null;}
 if(!controllers.has(p.slug))controllers.set(p.slug,createBankRevisionController({Publication,CATEGORY:p.category,
  isReservedPassage:r=>(r.testTypes||[]).includes(p.category),validateBank:r=>validateBank(p,r),format:'typinghub-normal-practice-revision-v1',
  minPassages:12*p.languages.length,publicationId:p.slug,bankId:p.slug,mapSource:sourceFields,maxContentLength:18000}));
 return controllers.get(p.slug);
}
module.exports={normalPracticeRevision:(req,res)=>select(req,res)?.applyRevision(req,res),exportNormalPractice:(req,res)=>select(req,res)?.exportRevision(req,res)};
