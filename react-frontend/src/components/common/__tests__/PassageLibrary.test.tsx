import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import PassageLibrary from '../PassageLibrary';

const passages = [
  { title: '1. Foundation', difficulty: 'easy' as const },
  { title: '2. Contract record', difficulty: 'hard' as const, contentCreatedAt: new Date().toISOString(), practiceSource: 'original-fictional' as const },
  { title: '3. Filing note', difficulty: 'medium' as const },
];

test('filters preserve the original selected index and disclose fictional practice', () => {
  const onChange = jest.fn();
  render(<PassageLibrary passages={passages} selectedIndex={1} disabled={false} onChange={onChange} />);
  fireEvent.click(screen.getByText('Passage library'));
  fireEvent.change(screen.getByLabelText('Difficulty'), { target: { value: 'hard' } });
  const select = screen.getByLabelText(/Choose passage/) as HTMLSelectElement;
  expect(select.options).toHaveLength(2);
  expect(select.options[1].value).toBe('1');
  fireEvent.change(select, { target: { value: '1' } }); expect(onChange).toHaveBeenCalledTimes(1);
  expect(screen.getByText(/case numbers, parties and facts are fictional/)).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Find a passage'), { target: { value: 'absent title' } });
  expect(select.disabled).toBe(true);
  expect(screen.getByText('No passages match these filters')).toBeTruthy();
});

test('running attempts lock every library input', () => {
  render(<PassageLibrary passages={passages} selectedIndex={0} disabled onChange={jest.fn()} />);
  screen.getAllByRole('combobox', { hidden: true }).forEach(element => expect((element as HTMLSelectElement).disabled).toBe(true));
  expect((screen.getByLabelText('Find a passage') as HTMLInputElement).disabled).toBe(true);
});

test('official excerpts expose attribution and source filtering without calling judgments previous-year papers', () => {
  const source = {url:'https://delhihighcourt.nic.in/app/showFileJudgment/example.pdf',title:'Court record',pages:'2-3',note:'Not a previous-year typing paper.'};
  render(<PassageLibrary passages={[...passages,{title:'4. Source record',difficulty:'medium',practiceSource:'official-judgment',source}]} selectedIndex={3} disabled={false} onChange={jest.fn()} />);
  expect(screen.getByRole('link', {name:/Official source/,hidden:true}).getAttribute('href')).toBe(source.url);
  fireEvent.change(screen.getByLabelText('Source'),{target:{value:'official-judgment'}});
  expect((screen.getByLabelText(/Choose passage/) as HTMLSelectElement).options).toHaveLength(2);
  expect(screen.getByText(/Not a previous-year typing paper/)).toBeTruthy();
});
