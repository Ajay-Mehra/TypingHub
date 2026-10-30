import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import AssignedPassagesPage from '../AssignedPassagesPage';
import { getAccessToken } from '../../../../utils/authToken';

jest.mock('../../../../utils/authToken', () => ({ getAccessToken: jest.fn() }));

const originalFetch = global.fetch;
let request: jest.Mock;

beforeEach(() => {
  (getAccessToken as jest.Mock).mockReturnValue('offline-admin-test');
  request = jest.fn();
  global.fetch = request;
  jest.spyOn(window, 'confirm').mockReturnValue(true);
});

afterEach(() => {
  global.fetch = originalFetch;
  jest.restoreAllMocks();
});

test.each([
  {
    menu: 'Select Test', label: 'Delhi High Court Typing Test', id: 'delhi-high-court',
    assigned: ['delhi-high-court', 'Delhi High Court', 'SSC CGL'],
    removed: ['delhi-high-court', 'Delhi High Court'],
  },
  {
    menu: 'Select Course', label: 'Delhi High Court Typing Course', id: 'delhi-high-court-course',
    assigned: ['Delhi High Court Typing Course', 'delhi-high-court-course', 'delhi-high-court', 'SSC CGL Course'],
    removed: ['Delhi High Court Typing Course', 'delhi-high-court-course'],
  },
])('$label removes its stored aliases without rewriting content or other assignments', async ({ menu, label, id, assigned, removed }) => {
  const row = { _id: 'old-passage', title: 'Court records', content: 'Original text stays intact.', testTypes: assigned };
  let unassigned = false;
  request.mockImplementation(async (_url, options) => {
    if (options?.method === 'POST') {
      unassigned = true;
      return { ok: true, json: async () => ({ passage: { ...row, testTypes: assigned.filter(category => !removed.includes(category)) } }) };
    }
    return { ok: true, json: async () => unassigned ? [] : [row] };
  });

  render(<AssignedPassagesPage />);
  fireEvent.click(screen.getByText(menu));
  fireEvent.click(screen.getByText(label));
  await screen.findByRole('heading', { name: row.title });
  expect(request.mock.calls[0][0]).toMatch(new RegExp(`/passages/test/${id}$`));
  fireEvent.click(screen.getByRole('button', { name: 'Unassign' }));

  await waitFor(() => expect(screen.queryByRole('heading', { name: row.title })).toBeNull());
  const writes = request.mock.calls.filter(([, options]) => options?.method !== undefined);
  expect(writes).toHaveLength(1);
  expect(writes[0][0]).toMatch(/\/passages\/unassign$/);
  expect(writes[0][1].method).toBe('POST');
  expect(JSON.parse(writes[0][1].body)).toEqual({ passageId: row._id, categories: removed });
  expect(window.confirm).toHaveBeenCalledWith(expect.stringContaining(label));
});

test('a failed unassignment keeps the passage visible and lets the owner retry', async () => {
  request.mockImplementation(async (_url, options) => options?.method === 'POST'
    ? { ok: false }
    : { ok: true, json: async () => [{ _id: 'old', title: 'Old free sample', testTypes: ['delhi-high-court'] }] });
  render(<AssignedPassagesPage />);
  fireEvent.click(screen.getByText('Select Test'));
  fireEvent.click(screen.getByText('Delhi High Court Typing Test'));
  fireEvent.click(await screen.findByRole('button', { name: 'Unassign' }));
  await screen.findByText(/Failed to unassign passage/);
  expect(screen.getByRole('heading', { name: 'Old free sample' })).toBeTruthy();
  await waitFor(() => expect(screen.getByRole('button', { name: 'Unassign' }).hasAttribute('disabled')).toBe(false));
});

test('cancelling confirmation sends no write request', async () => {
  (window.confirm as jest.Mock).mockReturnValue(false);
  request.mockResolvedValue({ ok: true, json: async () => [{ _id: 'old', title: 'Old free sample', testTypes: ['delhi-high-court'] }] });
  render(<AssignedPassagesPage />);
  fireEvent.click(screen.getByText('Select Test'));
  fireEvent.click(screen.getByText('Delhi High Court Typing Test'));
  fireEvent.click(await screen.findByRole('button', { name: 'Unassign' }));
  expect(request).toHaveBeenCalledTimes(1);
});
