/// <reference types="jest" />
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import axios from 'axios';
import { AuthProvider, useAuth } from '../AuthContext';
import { clearAccessToken, clearAdminSession, setAccessToken, setStoredUser } from '../../utils/authToken';

jest.mock('axios');
const http = axios as jest.Mocked<typeof axios>;
const Probe = () => {
  const { isLoading, isAuthenticated, isAdmin, user } = useAuth();
  return <output data-testid="session">{JSON.stringify({ isLoading, isAuthenticated, isAdmin, role: user?.role || null })}</output>;
};
const state = () => JSON.parse(screen.getByTestId('session').textContent || '{}');
beforeEach(() => {
  window.history.replaceState({}, '', '/');
  clearAccessToken(); clearAdminSession(); localStorage.clear(); jest.clearAllMocks();
  (http.isAxiosError as unknown as jest.Mock).mockImplementation((e: any) => e?.isAxiosError === true);
});
const finish = () => waitFor(() => expect(state().isLoading).toBe(false));

test('anonymous bootstrap finishes without an authentication or refresh request', async () => {
  render(<AuthProvider><Probe /></AuthProvider>); await finish();
  expect(state()).toEqual({ isLoading: false, isAuthenticated: false, isAdmin: false, role: null });
  expect(http.get).not.toHaveBeenCalled(); expect(http.post).not.toHaveBeenCalled();
});

test('server-confirmed identity replaces the cached role before loading finishes', async () => {
  setAccessToken('local-fixture'); setStoredUser(JSON.stringify({ id: 'fixture', role: 'super_admin' }));
  http.get.mockResolvedValue({ data: { success: true, user: { id: 'fixture', role: 'user' } } });
  render(<AuthProvider><Probe /></AuthProvider>); await finish();
  expect(state()).toEqual({ isLoading: false, isAuthenticated: true, isAdmin: false, role: 'user' });
  expect(JSON.parse(localStorage.getItem('user') || '{}').role).toBe('user');
});

test('HTTP rejection drops a student session and never refreshes it', async () => {
  setAccessToken('local-fixture'); setStoredUser(JSON.stringify({ id: 'fixture', role: 'user' }));
  http.get.mockRejectedValue({ isAxiosError: true, response: { status: 403 } });
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  try {
    render(<AuthProvider><Probe /></AuthProvider>); await finish();
    expect(state().isAuthenticated).toBe(false); expect(localStorage.getItem('accessToken')).toBeNull();
    expect(http.post).not.toHaveBeenCalled();
  } finally { warn.mockRestore(); }
});

test('rejected panel identity is hidden on public pages without deleting the panel session', async () => {
  localStorage.setItem('admin_accessToken', 'local-panel-fixture');
  localStorage.setItem('admin_user', JSON.stringify({ id: 'fixture', role: 'super_admin' }));
  http.get.mockResolvedValue({ data: { success: false } });
  render(<AuthProvider><Probe /></AuthProvider>); await finish();
  expect(state().isAuthenticated).toBe(false); expect(state().isAdmin).toBe(false);
  expect(localStorage.getItem('admin_accessToken')).toBe('local-panel-fixture');
  expect(http.post).not.toHaveBeenCalled();
});
