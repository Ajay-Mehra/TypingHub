import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import PassageLibrary from '../PassageLibrary';
import { PassageDetails } from '../../../utils/passagePresentation';

const passages = [
  { title: '1. Foundation', difficulty: 'easy' as const },
  { title: '2. Free Sample - Contract record', difficulty: 'hard' as const, contentCreatedAt: new Date().toISOString(), practiceSource: 'original-fictional' as const },
  { title: '3. Free Practice - Filing note', difficulty: 'medium' as const },
];

test('daily collections stay inside the existing picker and expose accessible active states', () => {
  const onScopeChange = jest.fn();
  render(<PassageLibrary passages={passages} selectedIndex={0} disabled={false} onChange={jest.fn()}
    dailyPractice={{scope:'today',day:'2026-11-03',total:51,onScopeChange}} />);
  fireEvent.click(screen.getByRole('button', { name: 'Open passage library' }));
  expect(screen.getByRole('button', { name: 'Today’s practice' }).getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(screen.getByRole('button', { name: 'All passages (51)' }));
  expect(onScopeChange).toHaveBeenCalledWith('all');
  expect(screen.getByText(/selections rotate through the bank/)).toBeTruthy();
});

test('original general practice has a clear source label and reference-character count', () => {
  render(<PassageLibrary passages={[{title:'1. A public-service report',content:'A'.repeat(2000),difficulty:'easy',practiceSource:'original-practice'}]} selectedIndex={0} disabled={false} onChange={jest.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: 'Open passage library' }));
  expect(screen.getByText(/2,000 characters including spaces/)).toBeTruthy();
  expect(screen.getByText(/not an authenticated previous-year/)).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Source'),{target:{value:'original-practice'}});
  expect(screen.getByRole('list', { name: 'Choose a passage' }).children).toHaveLength(1);
});

test('filters preserve the original selected index and disclose fictional practice', () => {
  const onChange = jest.fn();
  render(<PassageLibrary passages={passages} selectedIndex={1} disabled={false} onChange={onChange} />);
  const trigger = screen.getByRole('button', { name: 'Open passage library' });
  expect(trigger.textContent).toContain('3. Contract record');
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent.click(trigger);
  expect(document.activeElement).toBe(screen.getByLabelText('Find a passage'));
  expect(screen.getByText(/case numbers, parties and facts are fictional/)).toBeTruthy();
  expect(Array.from(screen.getByRole('list', { name: 'Choose a passage' }).children, item =>
    item.querySelector('.th-passage-title')?.textContent)).toEqual(['1. Foundation', '2. Filing note', '3. Contract record']);
  fireEvent.change(screen.getByLabelText('Difficulty'), { target: { value: 'hard' } });
  expect(screen.getByRole('list', { name: 'Choose a passage' }).children).toHaveLength(1);
  fireEvent.change(screen.getByLabelText('Find a passage'), { target: { value: 'absent title' } });
  expect(screen.queryByRole('list', { name: 'Choose a passage' })).toBeNull();
  expect(screen.getByText('No passages match these filters')).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Find a passage'), { target: { value: '' } });
  fireEvent.click(screen.getByRole('button', { name: /3\. Contract record/ })); expect(onChange).toHaveBeenCalledWith(1);
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(document.activeElement).toBe(trigger);
  fireEvent.click(trigger);
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(document.activeElement).toBe(trigger);
});

test('running attempts lock every library input', () => {
  const { rerender } = render(<PassageLibrary passages={passages} selectedIndex={0} disabled={false} onChange={jest.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: 'Open passage library' }));
  rerender(<PassageLibrary passages={passages} selectedIndex={0} disabled onChange={jest.fn()} />);
  expect((screen.getByRole('button', { name: 'Open passage library' }) as HTMLButtonElement).disabled).toBe(true);
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('official excerpts expose attribution and source filtering without calling judgments previous-year papers', () => {
  const source = {url:'https://delhihighcourt.nic.in/app/showFileJudgment/example.pdf',title:'Court record',pages:'2-3',note:'Not a previous-year typing paper.'};
  render(<PassageLibrary passages={[...passages,{title:'4. Source record',difficulty:'medium',practiceSource:'official-judgment',source}]} selectedIndex={3} disabled={false} onChange={jest.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: 'Open passage library' }));
  expect(screen.getByRole('link', {name:/Official source/,hidden:true}).getAttribute('href')).toBe(source.url);
  fireEvent.change(screen.getByLabelText('Source'),{target:{value:'official-judgment'}});
  expect(screen.getByRole('list', { name: 'Choose a passage' }).children).toHaveLength(1);
  expect(screen.getByText(/Not a previous-year typing paper/)).toBeTruthy();
});

test.each([
  {},
  { attributions: [] },
  { url: 'https://example.gov.in/paper.pdf' },
  { title: 'Court record' },
  { url: ' ', title: 'Court record' },
  { url: 'https://example.gov.in/paper.pdf', title: ' ' },
])('incomplete API source metadata does not create a false official-source line: %j', source => {
  render(<PassageLibrary passages={[{title:'Original training passage',practiceSource:'original-practice',source:source as PassageDetails['source']}]} selectedIndex={0} disabled={false} onChange={jest.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: 'Open passage library' }));
  expect(screen.getByText(/not an authenticated previous-year/)).toBeTruthy();
  expect(screen.queryByText(/Official source/)).toBeNull();
  expect(screen.getByRole('dialog').textContent).not.toContain('undefined');
});

test.each([undefined, '', ' '])('valid sources without a page range keep their attribution without an empty PDF-page label: %j', pages => {
  const source = {url:'https://example.gov.in/typing-instructions',title:'Typing instructions',pages,note:'Official instructions.'};
  render(<PassageLibrary passages={[{title:'Source record',practiceSource:'previous-year-typing',source}]} selectedIndex={0} disabled={false} onChange={jest.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: 'Open passage library' }));
  expect(screen.getByRole('link', { name: 'Official source', hidden:true }).getAttribute('href')).toBe(source.url);
  expect(screen.getByText(/Typing instructions.*Official instructions/)).toBeTruthy();
  expect(screen.queryByText(/PDF page/)).toBeNull();
  expect(screen.getByRole('dialog').textContent).not.toContain('undefined');
});

test('licensed reading excerpts retain their revision credits and separate licence notice', () => {
  const revisionUrl='https://en.wikipedia.org/w/index.php?title=Reading&oldid=12345';
  const source={url:revisionUrl,title:'Reading',license:'CC-BY-SA-4.0',attributions:[{url:revisionUrl,title:'Reading'}]};
  render(<PassageLibrary passages={[{title:'Reading practice',practiceSource:'licensed-excerpt',source}]} selectedIndex={0} disabled={false} onChange={jest.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: 'Open passage library' }));
  expect(screen.getByText('Reading excerpt sources · CC BY-SA 4.0')).toBeTruthy();
  expect(screen.getByRole('link', {name:'Reading · source revision',hidden:true}).getAttribute('href')).toBe(revisionUrl);
  expect(screen.getByRole('link', {name:'CC BY-SA 4.0',hidden:true}).getAttribute('href')).toBe('https://creativecommons.org/licenses/by-sa/4.0/');
  expect(screen.queryByText(/Official source/)).toBeNull();
});
