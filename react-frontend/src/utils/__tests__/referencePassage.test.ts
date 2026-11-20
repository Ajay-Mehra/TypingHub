import { referencePassage } from '../referencePassage';
import { analysePassage } from '../../typing/passageAnalysis';

test('post windows preserve typography and attribution without mutating the stored record',()=>{
 const source={url:'https://example.com/reference',title:'Test reference',note:'Original credit'};
 const row={content:'One  two\n\nthree four. Five six.',contentHash:'stored-full-hash',source,difficulty:'hard' as const};
 const result=referencePassage(row,4);
 expect(result.content).toBe('One  two\n\nthree four.');
 expect(result.contentHash).toBeUndefined();
 expect(result.wordCount).toBe(4);
 expect(result.difficulty).toBe(analysePassage(result.content).difficulty);
 expect(result.source?.note).toContain('first 4 words');
 expect(result.source?.url).toBe(source.url);
 expect(row.contentHash).toBe('stored-full-hash');expect(row.source).toEqual(source);
 expect(referencePassage(row)).toBe(row);
 expect(referencePassage(row,20)).toBe(row);
});

test('the extracted classifier remains identical on server and frontend for both scripts and prose levels',()=>{
 const server=require('../../../../backend/utils/passageMetadata');
 for(const text of ['A clear sentence about a book. '.repeat(80),'Institutional accountability requires comprehensive consideration of administrative responsibilities; procedural safeguards support consistent implementation. '.repeat(45),'गाँव की नदी के पास एक बाग है। वहाँ लोग शाम को आते हैं। '.repeat(40),'सार्वजनिक स्वास्थ्य संस्थानों में प्रशासनिक व्यवस्थाओं का समन्वय आवश्यक है। '.repeat(40)]) {
  expect(analysePassage(text)).toEqual(server.analysePassage(text));
 }
});

test('a continuous practice reference removes paragraph breaks before applying the word cap', () => {
  const row = { content: 'One   two.\n\nThree four. Five.', contentHash: 'stored-full-hash' };
  const reference = referencePassage(row, 4, true);
  expect(reference.content).toBe('One two. Three four.');
  expect(reference.wordCount).toBe(4);
  expect(reference.contentHash).toBeUndefined();
  expect(row.content).toContain('\n\n');
});
