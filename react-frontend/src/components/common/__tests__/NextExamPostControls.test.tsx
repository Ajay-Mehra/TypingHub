import React from 'react';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TypingEngine from '../TypingEngine';
import { upPolicePracticePreset, aiimsCrcPracticePreset, allahabadHighCourtPracticePreset } from '../../../data/nextExamPracticePresets';

jest.mock('../../../contexts/AuthContext',()=>({useAuth:()=>({user:null})}));
jest.mock('../AdSlot',()=>()=>null);
jest.mock('../TypingReportModal',()=>()=>null);
jest.mock('../../Auth/UserAuthModal',()=>()=>null);
const originalFetch=global.fetch;
beforeEach(()=>{global.fetch=jest.fn().mockResolvedValue({ok:true,status:200,json:async()=>[
 {title:'English controls fixture',content:'A clear fictional reference for local input verification. '.repeat(64),difficulty:'easy'},
 {title:'Hindi controls fixture',content:'यह केवल स्थानीय जाँच के लिए बनाया गया पाठ है। '.repeat(64),difficulty:'easy'},
]});});
afterEach(()=>{cleanup();global.fetch=originalFetch;});
const count=(container:HTMLElement)=>(container.querySelector('.sample-text')?.textContent||'').trim().split(/\s+/u).length;
const choose=(id:string)=>{fireEvent.click(screen.getByRole('button',{name:'Open passage library'}));fireEvent.change(screen.getByLabelText(/Practice post/),{target:{value:id}});};

test.each(['UP Police','UP Police Course'])('%s uses the correct given-word windows and Hindi-only Accounts reset',async passageCategory=>{
 const {container}=render(<MemoryRouter><TypingEngine config={{...upPolicePracticePreset,testName:'UP controls',passageCategory}} hideDurationSelector/></MemoryRouter>);
 await waitFor(()=>expect(count(container)).toBe(500));
 choose('accounts');
 await waitFor(()=>expect(count(container)).toBe(250));
 expect(container.querySelector('.sample-text')?.textContent).toContain('स्थानीय');
 expect(container.querySelector('#typing-language')).toBeNull();
 choose('clerk-confidential');
 await waitFor(()=>expect(count(container)).toBe(500));
 expect(container.querySelector('.sample-text')?.textContent).toContain('fictional');
});

test.each(['Allahabad High Court','Allahabad High Court Course'])('%s switches RO to the separate bilingual clerical timer and freezes after Start',async passageCategory=>{
 const {container}=render(<MemoryRouter><TypingEngine config={{...allahabadHighCourtPracticePreset,testName:'Allahabad controls',passageCategory}} hideDurationSelector/></MemoryRouter>);
 await waitFor(()=>expect(count(container)).toBe(500));
 expect(container.querySelector('.timer')?.textContent).toContain('20:00');
 choose('district-clerk-2024');
 await waitFor(()=>expect(count(container)).toBe(300));
 expect(container.querySelector('.timer')?.textContent).toContain('10:00');
 fireEvent.click(screen.getByRole('button',{name:'Open passage library'}));
 fireEvent.click(screen.getByRole('button',{name:'Close passage library'}));
 fireEvent.click(screen.getByRole('button',{name:/Start Test|^Start$/i}));
 await waitFor(()=>expect((screen.getByRole('button',{name:'Open passage library'}) as HTMLButtonElement).disabled).toBe(true));
});

test('AIIMS DEO uses fifteen minutes, English only and allowed locked Backspace',async()=>{
 const {container}=render(<MemoryRouter><TypingEngine config={{...aiimsCrcPracticePreset,testName:'AIIMS controls',passageCategory:'AIIMS CRC'}} hideDurationSelector/></MemoryRouter>);
 await waitFor(()=>expect(container.querySelector('.sample-text')?.textContent).toContain('fictional'));
 choose('deo-a');
 await waitFor(()=>expect(container.querySelector('.sample-text')?.textContent).toContain('fictional'));
 expect(container.querySelector('.timer')?.textContent).toContain('15:00');
 expect(container.querySelector('#backspace-setting')?.textContent).toContain('Allowed');
 expect((container.querySelector('#backspace-setting') as HTMLSelectElement).disabled).toBe(true);
 expect(container.querySelector('#typing-language')).toBeNull();
 expect(container.textContent).not.toContain('26.666666');
});
