import {formatRelation,formatIssueDate,verificationUrl,criteriaLabel} from '../certificatePresentation';
test('relations preserve explicit legacy prefixes without guessing from honorifics',()=>{
 expect(formatRelation('Smt. Asha Verma','D/o')).toBe('D/o Smt. Asha Verma');
 expect(formatRelation('W/o: Ravi Verma','S/o')).toBe('W/o Ravi Verma');
 expect(formatRelation('','C/o')).toBe('');
});
test('issue dates stay in India across the UTC day boundary',()=>{
 expect(formatIssueDate('2026-11-03T18:45:00Z')).toBe('4 November 2026');
 expect(formatIssueDate('not-a-date')).toBe('');
});
test('QR query retains punctuation and Unicode; legacy records are not labelled with new rules',()=>{
 const name='आराध्या D’Souza & Mehra';const url=new URL(verificationUrl('VC-ABC',name));
 expect(url.searchParams.get('name')).toBe(name);expect(url.origin).toBe('https://typinghub.in');
 expect(criteriaLabel()).toBe('');expect(criteriaLabel({version:1})).toBe('');expect(criteriaLabel({version:2})).toContain('95%');
});
