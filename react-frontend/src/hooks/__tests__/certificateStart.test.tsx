import React from 'react';
import {renderHook,act} from '@testing-library/react';
import {useTypingTest} from '../useTypingTest';
const base={testName:'Certificate assessment',timeLimit:600,passageCategory:'Certificate Test',customPassage:'A prepared assessment passage. '.repeat(50),qualificationCriteria:{minWpm:30,minAccuracy:95}};
beforeEach(()=>{jest.useFakeTimers();jest.setSystemTime(new Date('2026-11-03T00:00:00Z'));});
afterEach(()=>jest.useRealTimers());
test('disabled preparation never calls the server or starts a clock',()=>{
 const beforeStart=jest.fn().mockResolvedValue(true);const {result}=renderHook(()=>useTypingTest({...base,startDisabled:true,beforeStart}));
 act(()=>result.current.startTest());expect(beforeStart).not.toHaveBeenCalled();expect(result.current.isRunning).toBe(false);
});
test('clock begins after server approval; duplicate taps cannot create another start',async()=>{
 let release:(value:boolean)=>void=()=>{};const beforeStart=jest.fn(()=>new Promise<boolean>(r=>{release=r;}));
 const {result}=renderHook(()=>useTypingTest({...base,beforeStart}));
 act(()=>{result.current.startTest();result.current.startTest();jest.advanceTimersByTime(3000);});
 expect(beforeStart).toHaveBeenCalledTimes(1);expect(result.current.isStarting).toBe(true);expect(result.current.isRunning).toBe(false);expect(result.current.timeLeft).toBe(600);
 await act(async()=>{release(true);await Promise.resolve();});
 expect(result.current.isRunning).toBe(true);expect(result.current.isStarting).toBe(false);expect(result.current.startTime).toBe(Date.now());
});
test('failed approval retains a usable prepared passage and permits a retry',async()=>{
 const beforeStart=jest.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);const {result}=renderHook(()=>useTypingTest({...base,beforeStart}));
 const initial=result.current.currentPassage;await act(async()=>{result.current.startTest();await Promise.resolve();});
 expect(result.current.isRunning).toBe(false);expect(result.current.currentPassage).toBe(initial);
 await act(async()=>{result.current.startTest();await Promise.resolve();});expect(result.current.isRunning).toBe(true);
});
test('focusing the input during begin cannot re-enter the asynchronous start',async()=>{
 const beforeStart=jest.fn().mockResolvedValue(true);
 const {result}=renderHook(()=>useTypingTest({...base,beforeStart}));
 const area=document.createElement('textarea');
 jest.spyOn(area,'focus').mockImplementation(()=>result.current.startTest());
 (result.current.typingAreaRef as React.MutableRefObject<HTMLTextAreaElement|null>).current=area;
 await act(async()=>{result.current.startTest();await Promise.resolve();});
 expect(beforeStart).toHaveBeenCalledTimes(1);expect(result.current.isRunning).toBe(true);
});
test('a reset while authorisation is pending cannot start the cancelled run',async()=>{
 let release:(value:boolean)=>void=()=>{};const {result}=renderHook(()=>useTypingTest({...base,beforeStart:()=>new Promise<boolean>(r=>{release=r;})}));
 act(()=>result.current.startTest());act(()=>result.current.restartTest());
 await act(async()=>{release(true);await Promise.resolve();});expect(result.current.isRunning).toBe(false);
});
