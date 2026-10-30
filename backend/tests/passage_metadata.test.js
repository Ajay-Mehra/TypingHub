const assert = require('assert');
const { analysePassage, decoratePassage, hashContent } = require('../utils/passageMetadata');
const Passage = require('../models/Passage');
const { passageSourceFields } = require('../utils/passageSource');

async function runPassageMetadataTests() {
  const attributed = {practiceSource:'official-judgment',source:{url:'https://delhihighcourt.nic.in/app/showFileJudgment/test.pdf',title:'Court record',pages:'2-4'}};
  assert.equal(passageSourceFields(attributed).source.pages,'2-4');
  assert.throws(()=>passageSourceFields({...attributed,source:{...attributed.source,url:'https://evil.example/test.pdf'}}),/Delhi High Court/);
  assert.throws(()=>passageSourceFields({...attributed,source:{...attributed.source,url:'javascript:alert(1)'}}),/Delhi High Court/);
  assert.throws(()=>passageSourceFields({...attributed,practiceSource:'previous-year-typing'}),/exam and actual test date/);
  assert.throws(()=>passageSourceFields({...attributed,source:{...attributed.source,title:'<script>test</script>'}}),/Invalid source title/);
  const easy = analysePassage('We read a short note and type it with care. '.repeat(12));
  const legal = analysePassage('In CS(COMM) No. 472/2025, I.A. No. 918/2025 under Section 9, the respondent disputed Rs. 4,85,000 on 24.03.2025; Annexure P-4 (pp. 18-23) identified contractual indemnification. '.repeat(12));
  assert.equal(easy.difficulty, 'easy');
  assert(legal.score > easy.score + 25, 'dense references and numbers materially increase typing-effort estimate');
  assert.equal(analysePassage('किसी व्यक्ति को न्याय मिलने में अनावश्यक देरी नहीं होनी चाहिए।').language, 'hindi');
  const old = decoratePassage({ title: 'Old passage', content: 'A plain sample.', createdAt: '2026-10-29', updatedAt: '2026-10-30' });
  assert.equal(old.contentCreatedAt, undefined, 'reading old rows never stamps creation dates');
  assert.equal(old.contentUpdatedAt, undefined, 'an assignment timestamp is not a content update');
  assert.equal(old.contentHash, hashContent('A plain sample.'));

  const fresh = new Passage({ title: 'Offline metadata test', content: 'A clear practice text with a date 24.03.2025 and reference No. 412/25.' });
  await fresh.validate();
  assert(fresh.contentCreatedAt instanceof Date);
  assert.equal(fresh.contentUpdatedAt, undefined);
  assert.equal(fresh.contentHash, hashContent(fresh.content));
  const firstStamp = fresh.contentCreatedAt.getTime();
  fresh.$isNew = false;
  fresh.unmarkModified('content');
  fresh.title = 'Renamed offline metadata test';
  fresh.testTypes = ['Delhi High Court Course'];
  await fresh.validate();
  assert.equal(fresh.contentUpdatedAt, undefined, 'renaming and assignment do not create UPDATED badges');
  fresh.content += ' The amount was Rs. 12,500.';
  await fresh.validate();
  assert(fresh.contentUpdatedAt instanceof Date);
  assert.equal(fresh.contentCreatedAt.getTime(), firstStamp);
  assert.equal(fresh.contentHash, hashContent(fresh.content));
  console.log('Passage metadata tests passed (offline; no DB connection).');
}
if (require.main === module) runPassageMetadataTests().catch(error => { console.error(error); process.exitCode = 1; });
module.exports = { runPassageMetadataTests };
