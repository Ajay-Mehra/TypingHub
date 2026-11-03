import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { useTypingTest } from '../useTypingTest';
import { normalPracticeConfig } from '../../utils/normalPracticeConfig';
import { normalPracticeProfiles } from '../../data/normalPracticeProfiles';
const originalFetch=global.fetch;
const base={testName:'Normal fixture',timeLimit:600,passageCategory:'legacy',qualificationCriteria:{minWpm:30,minAccuracy:85}};
const reply=(rows:unknown)=>({ok:true,json:async()=>rows});
const bank=(slug:string)=>['english','hindi'].flatMap(language=>[0,1].map(i=>({title:`${i+1}. ${slug} ${language}`,language,
 content:language==='hindi'?`यह ${slug} का अपना अभ्यास पाठ ${i} है।`:`This is the ${slug} own English passage ${i}.`,
 contentHash:(language==='hindi'?'b':'a')+String(i).repeat(63),practiceBank:'normal-practice-v1',practiceRoute:slug})));
const flush=async()=>{await act(async()=>{await Promise.resolve();await Promise.resolve();});};
beforeEach(()=>{document.body.innerHTML='';global.fetch=jest.fn();});
afterEach(()=>{global.fetch=originalFetch;document.body.innerHTML='';});
test.each(normalPracticeProfiles.map(p=>[p.slug]))('%s loads only its own category and permitted language',async slug=>{
 window.history.replaceState(null,'','/'+slug);(global.fetch as jest.Mock).mockResolvedValue(reply(bank(slug)));
 const config=normalPracticeConfig(slug,base);const {result}=renderHook(()=>useTypingTest(config));await flush();
 expect(decodeURIComponent((global.fetch as jest.Mock).mock.calls[0][0])).toContain(config.passageCategory);
 expect(result.current.currentPassage).toContain(slug);
 if(config.practiceLanguages?.length===1){const before=result.current.currentPassage;act(()=>result.current.handleLanguageChange({target:{value:config.defaultLanguage==='hindi'?'english':'hindi'}} as React.ChangeEvent<HTMLSelectElement>));expect(result.current.currentPassage).toBe(before);}
 expect(global.fetch).toHaveBeenCalledTimes(1);
});
test('published own cache rejects another route, malformed/legacy replacement and shared Hindi fallback',async()=>{
 const slug='1-minute-typing-test';(global.fetch as jest.Mock).mockResolvedValue(reply(bank(slug)));
 const {result}=renderHook(()=>useTypingTest(normalPracticeConfig(slug,base)));await flush();const before=result.current.currentPassage;
 for(const invalid of [bank('2-minute-typing-test'),[null],[{title:'Legacy',content:'Old shared text.',legacyNormalPractice:true}]]){
  (global.fetch as jest.Mock).mockResolvedValue(reply(invalid));await act(async()=>{await result.current.reloadPassages();});expect(result.current.currentPassage).toBe(before);
 }
 act(()=>result.current.handleLanguageChange({target:{value:'hindi'}} as React.ChangeEvent<HTMLSelectElement>));expect(result.current.currentPassage).toContain(slug);expect(result.current.currentPassage).toContain('अपना');
 expect(global.fetch).toHaveBeenCalledTimes(4);
});
test('running, paused and submitted reference stays fixed; failed load without own cache is empty',async()=>{
 const slug='english-typing-test';(global.fetch as jest.Mock).mockResolvedValue(reply(bank(slug)));
 const {result,unmount}=renderHook(()=>useTypingTest(normalPracticeConfig(slug,base)));await flush();const before=result.current.currentPassage;
 act(()=>result.current.startTest());act(()=>result.current.handlePassageChange(1));expect(result.current.currentPassage).toBe(before);
 act(()=>result.current.pauseTest());act(()=>result.current.handlePassageChange(1));expect(result.current.currentPassage).toBe(before);
 act(()=>result.current.submitTest());await act(async()=>{await new Promise(r=>setTimeout(r,30));});act(()=>result.current.handlePassageChange(1));expect(result.current.currentPassage).toBe(before);unmount();
 (global.fetch as jest.Mock).mockRejectedValue(Error('offline'));const empty=renderHook(()=>useTypingTest(normalPracticeConfig(slug,base)));await flush();expect(empty.result.current.passageAccess).toBe('unavailable');expect(empty.result.current.currentPassage).toBe('');
});
