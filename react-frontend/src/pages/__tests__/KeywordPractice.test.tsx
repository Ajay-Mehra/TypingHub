import React from 'react';
import {render,screen,fireEvent} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import KeywordTestPage from '../KeywordTestPage';
import { preloadKeywordData } from '../../data/keywordPages/loadKeywordData';
beforeAll(async () => { await Promise.all(['kdph-to-wpm-calculator', 'wpm-calculator', 'kruti-dev-to-unicode-converter', 'unicode-to-kruti-dev-converter'].map(preloadKeywordData)); });
jest.mock('react-helmet-async',()=>({Helmet:()=>null}));
jest.mock('../../components/common/AdSlot',()=>()=>null);
jest.mock('../../components/common/TypingEngine',()=>()=>null);
const show=(slug:string)=>render(<MemoryRouter><KeywordTestPage slug={slug}/></MemoryRouter>);
test('KDPH calculator rejects negative/nonfinite input and handles zero time without Infinity',()=>{
 show('kdph-to-wpm-calculator');
 fireEvent.change(screen.getByLabelText('Key depressions per hour'),{target:{value:'10500'}});expect(screen.getAllByText('35 WPM').length).toBeGreaterThan(0);
 fireEvent.change(screen.getByLabelText('Key depressions per hour'),{target:{value:'-300'}});
 fireEvent.change(screen.getByLabelText('Words per minute'),{target:{value:'-35'}});
 fireEvent.change(screen.getByLabelText('in minutes'),{target:{value:'0'}});
 const results=Array.from(document.querySelectorAll('.kw-calc-result')).map(e=>e.textContent).join(' ');
 expect(results).not.toMatch(/Infinity|NaN|-35|-1 WPM/);expect(results).toContain('0 WPM');expect(results).toContain('0 KDPH');
});
test('10,000 KDPH matches 2,500 key depressions in 15 minutes', () => {
  show('kdph-to-wpm-calculator');
  fireEvent.change(screen.getByLabelText('Key depressions per hour'), { target: { value: '10000' } });
  fireEvent.change(screen.getByLabelText('Key depressions typed'), { target: { value: '2500' } });
  fireEvent.change(screen.getByLabelText('in minutes'), { target: { value: '15' } });
  expect(screen.getAllByText('33.33 WPM', { selector: '.kw-calc-result strong' })).toHaveLength(2);
  const row = screen.getByRole('row', { name: /10,000 33.33 1,667 2,500/ });
  expect(row.textContent).toContain('Practice example');
});

test('one full mistake can leave rounded gross and net WPM equal over five minutes', () => {
  show('wpm-calculator');
  fireEvent.change(screen.getByLabelText('Words typed'), { target: { value: '175' } });
  fireEvent.change(screen.getByLabelText('Minutes'), { target: { value: '5' } });
  fireEvent.change(screen.getByLabelText('Full mistakes'), { target: { value: '1' } });
  fireEvent.change(screen.getByLabelText('Half mistakes'), { target: { value: '0' } });
  expect(screen.getByText('35 gross WPM')).toBeTruthy();
  expect(screen.getByText('35 net WPM')).toBeTruthy();
  expect(screen.getByText('0.57% mistakes')).toBeTruthy();
});

test('net calculator uses weighted mistakes and zero or invalid time stays finite',()=>{
 show('wpm-calculator');
 expect(screen.getByText(/35 gross WPM/)).toBeTruthy();expect(screen.getByText(/34 net WPM/)).toBeTruthy();
 fireEvent.change(screen.getByLabelText('Minutes'),{target:{value:'0'}});
 fireEvent.change(screen.getByLabelText('Words typed'),{target:{value:'-350'}});
 expect(screen.getByText(/0 gross WPM/)).toBeTruthy();expect(screen.getByText(/0 net WPM/)).toBeTruthy();
 expect(document.querySelector('.kw-net')?.textContent).not.toMatch(/Infinity|NaN/);
});

test('converters handle both directions and route switching resets direction and pasted text',()=>{
 const {rerender}=show('kruti-dev-to-unicode-converter');
 const boxes=document.querySelectorAll('textarea');
 fireEvent.change(boxes[0],{target:{value:'fdlku'}});
 fireEvent.click(screen.getByRole('button',{name:'Convert to Unicode'}));
 expect((boxes[1] as HTMLTextAreaElement).value).toBe('किसान');
 fireEvent.click(screen.getByRole('button',{name:'Convert to Kruti Dev'}));
 expect((boxes[0] as HTMLTextAreaElement).value).toBe('fdlku');
 rerender(<MemoryRouter><KeywordTestPage slug="unicode-to-kruti-dev-converter"/></MemoryRouter>);
 expect(screen.getByRole('button',{name:'Unicode → Kruti Dev'}).getAttribute('aria-pressed')).toBe('true');
 expect(Array.from(document.querySelectorAll('textarea')).every(e=>e.value==='')).toBe(true);
});
