import React from 'react';
import {act,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import TypingCertificateTest from '../TypingCertificateTest';
let mockEngine:any;
jest.mock('../../components/common/TypingEngine',()=>({__esModule:true,default:(props:any)=>{mockEngine=props;return <div data-testid="engine">{props.config.customPassage}</div>;}}));
jest.mock('react-helmet-async',()=>({Helmet:({children}:any)=><>{children}</>}));
jest.mock('../../components/common/AdSlot',()=>()=>null);
jest.mock('../../components/Certificate/OfficialCertificate',()=>({OfficialCertificate:()=>null}));
const originalFetch=global.fetch;
const id='a'.repeat(32);
const rules={version:2,minWpm:30,minAccuracy:95};
const response=(data:any,status=200)=>({ok:status<400,status,json:async()=>data});
beforeEach(()=>{localStorage.clear();sessionStorage.clear();window.scrollTo=jest.fn();mockEngine=null;global.fetch=jest.fn();});
afterEach(()=>{global.fetch=originalFetch;jest.useRealTimers();});
const show=()=>render(<MemoryRouter><TypingCertificateTest/></MemoryRouter>);
test('preparation locks Start; prepared text is used and only one start hook is installed',async()=>{
 let release:(data:any)=>void=()=>{};
 (global.fetch as jest.Mock).mockResolvedValueOnce(response({attemptId:id})).mockImplementationOnce(()=>new Promise(r=>{release=r;}))
 .mockResolvedValueOnce(response({success:true}));
 show();expect(mockEngine.config.startDisabled).toBe(true);
 await waitFor(()=>expect(global.fetch).toHaveBeenCalledTimes(2));
 await act(async()=>release(response({stage:1,content:'Exact frozen stage text',contentHash:'hash1',rules,completed:[]})));
 expect(mockEngine.config.customPassage).toBe('Exact frozen stage text');expect(mockEngine.config.initialPassageIndex).toBe(0);
 expect(mockEngine.config.startDisabled).toBe(false);expect(mockEngine.onStart).toBeUndefined();
 await act(async()=>expect(await mockEngine.config.beforeStart()).toBe(true));
 expect((global.fetch as jest.Mock).mock.calls.filter(c=>String(c[0]).endsWith('/start'))).toHaveLength(1);
 expect(JSON.parse((global.fetch as jest.Mock).mock.calls[2][1].body)).toEqual({contentHash:'hash1'});
});
test('server-restored stage and legacy rules override stale browser progress',async()=>{
 localStorage.setItem('certAttemptProgress',JSON.stringify({attemptId:id,createdAt:Date.now(),stages:[]}));
 (global.fetch as jest.Mock).mockImplementation(async(url:string)=>response({stage:2,content:'Restored stage two',contentHash:'h2',rules:{minWpm:20,minAccuracy:75},completed:[{stage:1,netSpeed:31,accuracy:98,mistakes:1}]}));
 show();await waitFor(()=>expect(mockEngine.config.customPassage).toBe('Restored stage two'));
 expect(mockEngine.config.testName).toContain('Stage 2');expect(mockEngine.config.qualificationCriteria).toEqual({minWpm:20,minAccuracy:75});
 expect((global.fetch as jest.Mock).mock.calls.some(c=>c[0]==='/api/certificates/attempts')).toBe(false);
});
test('prepare failure permits retry; completed server sitting reopens details without a new attempt',async()=>{
 localStorage.setItem('certAttemptProgress',JSON.stringify({attemptId:id,createdAt:Date.now(),stages:[]}));
 (global.fetch as jest.Mock).mockResolvedValueOnce(response({message:'Temporary preparation problem'},503))
 .mockResolvedValueOnce(response({complete:true,rules,completed:[1,2,3].map(stage=>({stage,netSpeed:40,accuracy:98,mistakes:0}))}));
 show();await screen.findByText(/Temporary preparation problem/);expect(mockEngine.config.startDisabled).toBe(true);
 fireEvent.click(screen.getByText('Retry preparation'));
 await screen.findByText('Congratulations! All 3 Tests Completed');
 expect(mockEngine.config.startDisabled).toBe(true);expect(global.fetch).toHaveBeenCalledTimes(2);
});
