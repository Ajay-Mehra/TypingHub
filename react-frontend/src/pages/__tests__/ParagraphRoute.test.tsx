import React from 'react';
import {render,screen,fireEvent,waitFor} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import KeywordTestPage from '../KeywordTestPage';
import { preloadKeywordData } from '../../data/keywordPages/loadKeywordData';
beforeAll(async () => { await Promise.all(['typing-test-paragraph', 'english-typing-test'].map(preloadKeywordData)); });
let mockEngine:any;
const mockStart=jest.fn();
const mockRows=[{title:'1. Long words fixture',content:'Extraordinary '.repeat(50).trim(),contentHash:'a'.repeat(64)},
 {title:'2. Short words fixture',content:'We go on. '.repeat(60).trim(),contentHash:'b'.repeat(64)}];
jest.mock('../../components/common/TypingEngine',()=>({__esModule:true,default:(props:any)=>{
 mockEngine=props;
 require('react').useEffect(()=>props.onPassagesChange?.(mockRows,'english',false),[props.onPassagesChange]);
 return <div className="typing-test-container"><div className="control-buttons"><button className="btn-primary" onClick={mockStart}>Start</button></div></div>;
}}));
jest.mock('react-helmet-async',()=>({Helmet:()=>null}));
jest.mock('../../components/common/AdSlot',()=>()=>null);
beforeEach(()=>{window.scrollTo=jest.fn();mockStart.mockClear();});
test('paragraph cards and timing table use the engine bank; repeated clicks create explicit new selection requests',async()=>{
 const {rerender}=render(<MemoryRouter><KeywordTestPage slug="typing-test-paragraph"/></MemoryRouter>);
 await waitFor(()=>expect(document.querySelectorAll('.kw-passage')).toHaveLength(2));
 expect(document.querySelector('#para-lengths')?.textContent).toContain('How Long');
 const table=document.querySelector('[aria-labelledby="para-lengths"]')!;
 expect(table.textContent).toContain(String(mockRows[0].content.length));
 expect(table.textContent).toContain(`${Math.round(mockRows[0].content.length/5/30*10)/10} min`);
 const buttons=screen.getAllByRole('button',{name:'Type it in the test above'});fireEvent.click(buttons[1],{detail:1});
 expect(mockEngine.requestedPassageHash).toBe('b'.repeat(64));expect(mockEngine.requestedPassageRequestId).toBe(1);
 fireEvent.click(buttons[1],{detail:1});expect(mockEngine.requestedPassageRequestId).toBe(2);
 await waitFor(()=>expect(window.scrollTo).toHaveBeenCalledWith({top:0,behavior:'smooth'}));
 rerender(<MemoryRouter><KeywordTestPage slug="english-typing-test"/></MemoryRouter>);
 expect(mockEngine.config.normalPractice).toBe('english-typing-test');expect(mockEngine.requestedPassageHash).toBe('');
});

test('keyboard selection returns focus immediately without starting; pointer selection keeps smooth scrolling',async()=>{
 render(<MemoryRouter><KeywordTestPage slug="typing-test-paragraph"/></MemoryRouter>);
 await waitFor(()=>expect(document.querySelectorAll('.kw-passage')).toHaveLength(2));
 const choices=screen.getAllByRole('button',{name:'Type it in the test above'});
 choices[1].focus();fireEvent.click(choices[1],{detail:0});
 expect(mockEngine.requestedPassageHash).toBe(mockRows[1].contentHash);
 expect(document.activeElement).toBe(screen.getByRole('button',{name:'Start'}));
 expect(mockStart).not.toHaveBeenCalled();
 await waitFor(()=>expect(window.scrollTo).toHaveBeenCalledWith({top:0,behavior:'auto'}));
 choices[0].focus();fireEvent.click(choices[0],{detail:1});
 expect(document.activeElement).toBe(choices[0]);
 expect(mockEngine.requestedPassageHash).toBe(mockRows[0].contentHash);
 expect(mockStart).not.toHaveBeenCalled();
 await waitFor(()=>expect(window.scrollTo).toHaveBeenLastCalledWith({top:0,behavior:'smooth'}));
});
