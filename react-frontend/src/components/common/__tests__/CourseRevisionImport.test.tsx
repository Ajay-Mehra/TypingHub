import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CourseRevisionImport from '../../../admin/components/Dashboard/CourseRevisionImport';

const revision = { format: 'typinghub-course-revision-v1', courseId: 'delhi-high-court', additions: [], unassign: [] };
const preview = { digest: 'preview-digest', courseId: 'delhi-high-court', counts: { add: 40, unassign: 40, skipped: 0 }, additions: ['New legal mock'], unassign: ['Old essay'], backup: { passages: ['original'] } };
const originalFetch = global.fetch;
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
