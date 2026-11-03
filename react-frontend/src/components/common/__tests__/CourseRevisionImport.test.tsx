import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CourseRevisionImport from '../../../admin/components/Dashboard/CourseRevisionImport';

const revision = { format: 'typinghub-course-revision-v1', courseId: 'delhi-high-court', additions: [], unassign: [] };
const preview = { digest: 'preview-digest', courseId: 'delhi-high-court', counts: { add: 40, unassign: 40, skipped: 0 }, additions: ['New legal mock'], unassign: ['Old essay'], backup: { passages: ['original'] } };
const originalFetch = global.fetch;

test('normal revision binds the selected route; switching invalidates preview and in-flight file reads', async () => {
 const rev={format:'typinghub-normal-practice-revision-v1',category:'Practice Bank: english-typing-test',originals:[],passages:[]};
 (global.fetch as jest.Mock).mockResolvedValue({ok:true,json:async()=>({...preview,courseId:'english-typing-test'})});
 render(<CourseRevisionImport mode="normal" onApplied={jest.fn()}/>);fireEvent.click(screen.getByText('Normal test revision'));
 const file=screen.getByLabelText('Revision JSON');fireEvent.change(file,{target:{files:[{text:async()=>JSON.stringify(rev)}]}});
 await waitFor(()=>expect((screen.getByText('Preview revision') as HTMLButtonElement).disabled).toBe(false));
 fireEvent.click(screen.getByText('Preview revision'));await screen.findByText(/40 additions/);
 expect((global.fetch as jest.Mock).mock.calls[0][0]).toMatch(/normal-practice-revision\/english-typing-test$/);
 fireEvent.click(screen.getByText('Download originals backup'));expect((screen.getByText('Apply reviewed revision') as HTMLButtonElement).disabled).toBe(false);
 fireEvent.change(screen.getByLabelText('Normal test page'),{target:{value:'hindi-typing-test'}});
 expect((screen.getByText('Apply reviewed revision') as HTMLButtonElement).disabled).toBe(true);
 fireEvent.change(file,{target:{files:[{text:async()=>JSON.stringify(rev)}]}});await screen.findByText(/different normal test/);
 expect((screen.getByText('Preview revision') as HTMLButtonElement).disabled).toBe(true);
});
test('certificate revisions use their own endpoint and require a backup', async () => {
 const rev={format:'typinghub-certificate-revision-v1',category:'Certificate Assessment Bank',originals:[],passages:[]};
 (global.fetch as jest.Mock).mockResolvedValueOnce({ok:true,json:async()=>({...preview,courseId:'certificate-assessment',counts:{add:30,unassign:0,skipped:0}})});
 render(<CourseRevisionImport mode="certificate" onApplied={jest.fn()} />);
 fireEvent.click(screen.getByText('Certificate passage revision'));
 fireEvent.change(screen.getByLabelText('Revision JSON'),{target:{files:[{text:async()=>JSON.stringify(rev)}]}});
 await waitFor(()=>expect((screen.getByText('Preview revision') as HTMLButtonElement).disabled).toBe(false));
 fireEvent.click(screen.getByText('Preview revision'));await screen.findByText(/30 additions/);
 expect(new URL((global.fetch as jest.Mock).mock.calls[0][0], 'http://localhost').pathname).toBe('/api/passages/certificate-revision');
 expect((screen.getByText('Apply reviewed revision') as HTMLButtonElement).disabled).toBe(true);
});
let click: jest.SpyInstance;
beforeEach(() => {
  global.fetch = jest.fn();
  URL.createObjectURL = jest.fn(() => 'blob:offline-backup');
  URL.revokeObjectURL = jest.fn();
  click = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
});
afterEach(() => { global.fetch = originalFetch; click.mockRestore(); });

test('course revision requires preview and a backup download before apply', async () => {
  const onApplied = jest.fn();
  (global.fetch as jest.Mock).mockResolvedValueOnce({ ok: true, json: async () => preview })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ data: { added: 40, unassigned: 40, skipped: 0 } }) });
  render(<CourseRevisionImport onApplied={onApplied} />);
  fireEvent.click(screen.getByText('Course revision'));
  fireEvent.change(screen.getByLabelText('Revision JSON'), { target: { files: [{ text: async () => JSON.stringify(revision) }] } });
  const previewButton = screen.getByText('Preview revision') as HTMLButtonElement;
  await waitFor(() => expect(previewButton.disabled).toBe(false));
  fireEvent.click(previewButton);
  await screen.findByText(/40 additions/);
  const apply = screen.getByText('Apply reviewed revision') as HTMLButtonElement;
  expect(apply.disabled).toBe(true);
  expect(JSON.parse((global.fetch as jest.Mock).mock.calls[0][1].body).dryRun).toBe(true);
  fireEvent.click(screen.getByText('Download originals backup'));
  expect(click).toHaveBeenCalledTimes(1);
  expect(apply.disabled).toBe(false);
  fireEvent.click(apply);
  await waitFor(() => expect(onApplied).toHaveBeenCalledTimes(1));
  const body = JSON.parse((global.fetch as jest.Mock).mock.calls[1][1].body);
  expect(body.dryRun).toBe(false); expect(body.expectedDigest).toBe('preview-digest');
  expect(screen.getByRole('status').textContent).toContain('No passages deleted');
});

test('normal exports are rejected and Escape returns focus to the trigger', async () => {
  render(<CourseRevisionImport onApplied={jest.fn()} />);
  const trigger = screen.getByText('Course revision'); trigger.focus(); fireEvent.click(trigger);
  fireEvent.change(screen.getByLabelText('Revision JSON'), { target: { files: [{ text: async () => '[]' }] } });
  await screen.findByText(/not a regular passage export/);
  expect((screen.getByText('Preview revision') as HTMLButtonElement).disabled).toBe(true);
  expect(global.fetch).not.toHaveBeenCalled();
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).toBeNull(); expect(document.activeElement).toBe(trigger);
});

test('general revisions use their own guarded endpoint and preserve the backup step', async () => {
  const generalRevision = { format: 'typinghub-general-practice-revision-v1', category: 'General Daily Practice', passages: [], originals: [] };
  (global.fetch as jest.Mock).mockResolvedValue({ ok: true, json: async () => ({ ...preview, courseId: 'general-practice', counts: {add:102,unassign:0,skipped:0} }) });
  render(<CourseRevisionImport mode="general" onApplied={jest.fn()} />);
  fireEvent.click(screen.getByText('General practice revision'));
  fireEvent.change(screen.getByLabelText('Revision JSON'), { target: { files: [{text: async () => JSON.stringify(generalRevision)}] } });
  await waitFor(() => expect((screen.getByText('Preview revision') as HTMLButtonElement).disabled).toBe(false));
  fireEvent.click(screen.getByText('Preview revision'));
  await screen.findByText(/102 additions/);
  expect((global.fetch as jest.Mock).mock.calls[0][0]).toMatch(/\/passages\/general-practice-revision$/);
  expect((screen.getByText('Apply reviewed revision') as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByText('Download originals backup'));
  expect((screen.getByText('Apply reviewed revision') as HTMLButtonElement).disabled).toBe(false);
});
